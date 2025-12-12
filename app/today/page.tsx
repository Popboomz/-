
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, onSnapshot, addDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Plan, DailyEntry, Task } from '@/lib/types';
import { DEFAULT_TASKS } from '@/lib/defaultPlan';
import { checkConflicts, getSafeIronTime } from '@/lib/logic';
import { format } from 'date-fns';
import TaskCard from '@/components/TaskCard';
import BottomNav from '@/components/BottomNav';
import { Coffee, Milk, Moon, AlertTriangle, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import React from 'react';

export default function TodayPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [adviceMsg, setAdviceMsg] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);

  // 1. Auth & Plan Init
  useEffect(() => {
    // Timeout to fallback to demo mode if auth hangs (missing keys)
    const timer = setTimeout(() => {
      if (loading && !user) {
        console.log("Auth timeout, switching to demo mode");
        setIsDemo(true);
        setLoading(false);
        setPlan({
          uid: 'demo-user',
          name: 'Demo Plan',
          isActive: true,
          tasks: DEFAULT_TASKS,
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
        setEntries([]); 
      }
    }, 2000);

    const unsub = onAuthStateChanged(auth, async (currUser) => {
      clearTimeout(timer);
      if (!currUser) {
        return;
      }
      setUser(currUser);
      
      try {
        const dateKey = format(new Date(), 'yyyy-MM-dd');
        const planRef = collection(db, 'plans');
        const q = query(planRef, where('uid', '==', currUser.uid), where('isActive', '==', true));
        
        const planSnapshot = await import('firebase/firestore').then(mod => mod.getDocs(q));
        
        if (planSnapshot.empty) {
          const newPlan: Plan = {
            uid: currUser.uid,
            name: '默认恢复计划',
            isActive: true,
            tasks: DEFAULT_TASKS,
            createdAt: Date.now(),
            updatedAt: Date.now()
          };
          await addDoc(collection(db, 'plans'), newPlan);
          setPlan(newPlan);
        } else {
          setPlan(planSnapshot.docs[0].data() as Plan);
        }

        const todayRef = collection(db, `daily/${currUser.uid}/${dateKey}/entries`);
        const unsubEntries = onSnapshot(todayRef, (snap) => {
          const loadedEntries = snap.docs.map(d => ({ id: d.id, ...d.data() } as DailyEntry));
          setEntries(loadedEntries);
          setLoading(false);
        });
        return () => unsubEntries();

      } catch (err) {
        console.error("Firestore error (likely missing permission/keys):", err);
        setIsDemo(true);
        setPlan({
            uid: 'demo',
            name: 'Demo',
            isActive: true,
            tasks: DEFAULT_TASKS,
            createdAt: Date.now(),
            updatedAt: Date.now()
        });
        setLoading(false);
      }
    });

    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, [router]);

  // Check login redirect separate from auth listener to avoid flicker
  useEffect(() => {
      // If not loading, not user, and not demo -> go to login
      if (!loading && !user && !isDemo) {
          router.push('/login');
      }
  }, [loading, user, isDemo, router]);


  // 3. Logic: Check Advice
  useEffect(() => {
    if (!plan || !entries) return;
    const ironTask = plan.tasks.find(t => t.id === 'iron');
    if (ironTask) {
      const safeTime = getSafeIronTime(entries, ironTask);
      if (safeTime === 'WARNING_TOO_LATE') {
        setAdviceMsg('今日补铁窗口可能来不及了，建议明天按窗口执行，保持吸收效果。');
      } else if (safeTime) {
        setAdviceMsg(`检测到咖啡/奶摄入，建议最早补铁时间：${safeTime}`);
      } else {
        setAdviceMsg(null);
      }
    }
  }, [entries, plan]);

  // Actions
  const handleCheckIn = async (task: Task) => {
    // Conflict Check
    const conflict = checkConflicts(task, entries);
    if (conflict.hasConflict) {
       const proceed = window.confirm(`${conflict.message}\n${conflict.details.join('\n')}\n\n强行打卡可能影响吸收，确定要继续吗？`);
       if (!proceed) return;
    }
    
    const newEntry: DailyEntry = {
        id: 'temp-' + Date.now(),
        type: 'task_checkin',
        relatedTaskId: task.id,
        timestamp: Date.now()
    };

    if (isDemo) {
        setEntries(prev => [...prev, newEntry]);
        return;
    }

    if (!user) return;
    const dateKey = format(new Date(), 'yyyy-MM-dd');
    await addDoc(collection(db, `daily/${user.uid}/${dateKey}/entries`), {
      type: 'task_checkin',
      relatedTaskId: task.id,
      timestamp: Date.now()
    });
  };

  const handleQuickLog = async (type: 'coffee' | 'milk') => {
    const newEntry: DailyEntry = {
        id: 'temp-' + Date.now(),
        type: type,
        relatedTaskId: null,
        timestamp: Date.now()
    };

    if (isDemo) {
        setEntries(prev => [...prev, newEntry]);
        return;
    }

    if (!user) return;
    const dateKey = format(new Date(), 'yyyy-MM-dd');
    await addDoc(collection(db, `daily/${user.uid}/${dateKey}/entries`), {
      type: type,
      relatedTaskId: null,
      timestamp: Date.now()
    });
  };

  const handleNap = async () => {
    // Check if there is an ongoing nap (start without end)
    const ongoingNap = entries.find(e => e.type === 'nap' && e.startTime && !e.endTime);
    
    if (ongoingNap) {
      const endTime = Date.now();
      const duration = (endTime - (ongoingNap.startTime || 0)) / 1000 / 60;
      let note = '';
      if (duration > 40) note = "午睡有些太长了，可能影响晚间睡眠";
      
      alert(`午睡结束，共 ${Math.round(duration)} 分钟。${note}`);

      if (isDemo) {
          setEntries(prev => prev.map(e => e.id === ongoingNap.id ? { ...e, endTime, note } : e));
          return;
      }

      if (!user) return;
      const dateKey = format(new Date(), 'yyyy-MM-dd');
      const napRef = doc(db, `daily/${user.uid}/${dateKey}/entries`, ongoingNap.id);
      await updateDoc(napRef, { endTime, note });
    } else {
        const newEntry: DailyEntry = {
            id: 'temp-' + Date.now(),
            type: 'nap',
            startTime: Date.now(),
            endTime: null,
            timestamp: Date.now(),
            relatedTaskId: null
        };

        if (isDemo) {
            setEntries(prev => [...prev, newEntry]);
            return;
        }

        if (!user) return;
        const dateKey = format(new Date(), 'yyyy-MM-dd');
        await addDoc(collection(db, `daily/${user.uid}/${dateKey}/entries`), {
            type: 'nap',
            startTime: Date.now(),
            endTime: null,
            timestamp: Date.now()
        });
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;

  const completedCount = entries.filter(e => e.type === 'task_checkin').length;
  const totalTasks = plan?.tasks.filter(t => t.enabled).length || 0;
  const ironDone = entries.some(e => e.relatedTaskId === 'iron');
  const ongoingNap = entries.find(e => e.type === 'nap' && !e.endTime);

  return (
    <div className="pb-24">
      {isDemo && (
          <div className="bg-blue-600 text-white text-xs px-4 py-1 text-center">
              预览模式 (数据仅保存在本地内存)
          </div>
      )}
      {/* Header */}
      <header className="bg-white p-6 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-900">今日恢复</h1>
        <div className="flex justify-between items-end mt-2">
           <div className="text-sm text-gray-500">
             完成度 <span className="text-xl font-bold text-blue-600">{completedCount}</span>/{totalTasks}
           </div>
           <div className={clsx("px-3 py-1 rounded-full text-xs font-bold", ironDone ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700")}>
             {ironDone ? "今日补铁：已完成" : "今日补铁：待完成"}
           </div>
        </div>
        
        {adviceMsg && (
          <div className="mt-3 bg-amber-50 border border-amber-200 p-3 rounded-lg flex gap-2 items-start animate-in fade-in slide-in-from-top-2">
            <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
            <p className="text-xs text-amber-800 font-medium">{adviceMsg}</p>
          </div>
        )}
      </header>

      {/* Timeline */}
      <main className="p-4 space-y-2">
        {plan?.tasks.filter(t => t.enabled).map(task => (
          <TaskCard 
            key={task.id} 
            task={task} 
            entries={entries} 
            onCheckIn={handleCheckIn} 
          />
        ))}
      </main>

      {/* Quick Actions */}
      <section className="px-4 mt-4">
        <h3 className="text-sm font-bold text-gray-400 mb-3 uppercase tracking-wider">快捷记录</h3>
        <div className="grid grid-cols-3 gap-3">
          <button onClick={() => handleQuickLog('coffee')} className="flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-gray-200 active:scale-95 transition-transform">
            <Coffee className="text-amber-700 mb-1" />
            <span className="text-xs font-medium text-gray-700">咖啡/茶</span>
          </button>
          
          <button onClick={() => handleQuickLog('milk')} className="flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-gray-200 active:scale-95 transition-transform">
            <Milk className="text-blue-400 mb-1" />
            <span className="text-xs font-medium text-gray-700">牛奶</span>
          </button>

          <button onClick={handleNap} className={clsx("flex flex-col items-center justify-center p-3 rounded-xl border active:scale-95 transition-transform", ongoingNap ? "bg-indigo-50 border-indigo-200" : "bg-white border-gray-200")}>
            <Moon className={clsx("mb-1", ongoingNap ? "text-indigo-600 fill-indigo-600" : "text-indigo-400")} />
            <span className="text-xs font-medium text-gray-700">
              {ongoingNap ? "结束午睡" : "开始午睡"}
            </span>
          </button>
        </div>
      </section>

      <BottomNav />
    </div>
  );
}
