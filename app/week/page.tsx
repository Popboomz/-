
'use client';
import BottomNav from '@/components/BottomNav';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import React from 'react';

export default function WeekPage() {
  const [data, setData] = useState<any[]>([]);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    // Simplified logic for week view - handling demo mode would require more state lifting
    // For now we just check auth.
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
          // If in demo mode (no user), just show empty or random data
          const demoStats = [];
          for (let i = 6; i >= 0; i--) {
            const d = subDays(new Date(), i);
            demoStats.push({
                date: format(d, 'MM.dd'),
                completed: Math.floor(Math.random() * 5),
                iron: Math.random() > 0.5
            });
          }
          setData(demoStats);
          setStreak(3);
          return;
      }

      const stats = [];
      let currentStreak = 0;
      const today = new Date();

      // Fetch last 7 days
      for (let i = 6; i >= 0; i--) {
        const d = subDays(today, i);
        const dateKey = format(d, 'yyyy-MM-dd');
        const dayStr = format(d, 'MM.dd');
        
        try {
            const q = collection(db, `daily/${user.uid}/${dateKey}/entries`);
            const snap = await getDocs(q);
            const entries = snap.docs.map(doc => doc.data());
            
            const totalDone = entries.filter(e => e.type === 'task_checkin').length;
            const ironDone = entries.some(e => e.relatedTaskId === 'iron');

            if (totalDone > 0) currentStreak++;
            else if (i !== 0) currentStreak = 0; // Reset streak if missed a day (except today)

            stats.push({
            date: dayStr,
            completed: totalDone,
            iron: ironDone
            });
        } catch (e) {
            // Fallback for missing permissions
            stats.push({ date: dayStr, completed: 0, iron: false });
        }
      }
      
      setData(stats);
      setStreak(currentStreak);
    });
    return () => unsub();
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen pb-24">
      <header className="bg-white p-6 border-b">
        <h1 className="text-2xl font-bold">本周概览</h1>
      </header>

      <main className="p-4 space-y-4">
        {/* Streak Card */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
           <div className="text-blue-100 text-sm font-medium mb-1">连续打卡</div>
           <div className="text-4xl font-bold">{streak} <span className="text-lg font-normal opacity-80">天</span></div>
        </div>

        {/* Chart */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
           <h3 className="text-sm font-bold text-gray-700 mb-4">任务完成趋势</h3>
           <div className="h-48 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={data}>
                 <XAxis dataKey="date" fontSize={10} tickLine={false} axisLine={false} />
                 <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px'}} />
                 <Bar dataKey="completed" radius={[4, 4, 0, 0]}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.iron ? '#3b82f6' : '#93c5fd'} />
                    ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
           </div>
           <p className="text-xs text-gray-400 text-center mt-2">深色柱代表当天已补铁</p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
    