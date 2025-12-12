
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace('/today');
  }, [router]);

  // Return a simple loading state or empty while redirecting
  return null;
}
