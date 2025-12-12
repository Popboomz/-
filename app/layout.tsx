import type { Metadata } from 'next';
import './globals.css';
import React from 'react';

export const metadata: Metadata = {
  title: '产后恢复打卡',
  description: 'Postpartum recovery tracker',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0', 
};

export default function RootLayout({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="bg-gray-50 min-h-screen pb-20 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}