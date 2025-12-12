
'use client';
import { CalendarCheck, BarChart2, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import React from 'react';

export default function BottomNav() {
  const pathname = usePathname();

  const NavItem = ({ href, icon: Icon, label }: any) => {
    // Check if the current path starts with the href (for active state)
    // simplistic check: strict equality for tabs usually
    const isActive = pathname === href;
    return (
      <Link href={href} className={clsx(
        "flex flex-col items-center justify-center w-full h-full space-y-1",
        isActive ? "text-blue-600" : "text-gray-400"
      )}>
        <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
        <span className="text-xs font-medium">{label}</span>
      </Link>
    );
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 flex justify-between items-center px-6 pb-safe z-50">
      <NavItem href="/today" icon={CalendarCheck} label="今日" />
      <NavItem href="/week" icon={BarChart2} label="周报" />
      <NavItem href="/settings" icon={Settings} label="设置" />
    </div>
  );
}
