
'use client';
import BottomNav from '@/components/BottomNav';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import React from 'react';

export default function SettingsPage() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
        await signOut(auth);
    } catch (e) {
        console.error("Logout failed", e);
    }
    router.push('/login');
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <header className="bg-white p-6 border-b">
        <h1 className="text-2xl font-bold">设置</h1>
      </header>
      
      <main className="p-4">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center">
             <span>任务时间调整</span>
             <span className="text-xs text-gray-400">开发中...</span>
          </div>
          <div className="p-4 border-b border-gray-100 flex justify-between items-center">
             <span>开启补铁强提醒</span>
             <input type="checkbox" className="toggle toggle-sm" defaultChecked />
          </div>
          <button onClick={handleLogout} className="w-full p-4 text-left text-red-600 font-medium active:bg-gray-50">
            退出登录
          </button>
        </div>
        <p className="text-xs text-gray-400 text-center mt-6">Version 1.0.0 (MVP)</p>
      </main>
      <BottomNav />
    </div>
  );
}
