
'use client';
import { signInAnonymously } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await signInAnonymously(auth);
      router.push('/today');
    } catch (e: any) {
      console.error(e);
      // For production, we still allow a demo/bypass if needed, or handle error properly
      if (confirm("Firebase 连接失败 (可能缺少 API Key)。\n是否进入预览模式 (Preview Mode)?")) {
          router.push('/today');
      } else {
          setLoading(false);
      }
    }
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center p-6 bg-white">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">产后恢复打卡</h1>
        <p className="text-gray-500 mb-10">科学补铁，轻松记录，找回好状态</p>
        
        <button 
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg active:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
        >
          {loading ? <Loader2 className="animate-spin mr-2" /> : "开始使用"}
        </button>
        <p className="mt-4 text-xs text-gray-400">无需注册，数据存储在本地设备ID关联的云端</p>
      </div>
    </div>
  );
}
