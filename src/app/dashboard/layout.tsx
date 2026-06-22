'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardProvider, useDashboard } from '@/context/DashboardContext';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import { Video } from 'lucide-react';

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useDashboard();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router, mounted]);

  if (!mounted || loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#0B1220] text-slate-100 flex-col gap-4">
        {/* Sleek loading state */}
        <div className="relative flex items-center justify-center">
          <div className="h-12 w-12 border-2 border-primary border-t-accent rounded-full animate-spin" />
          <Video className="absolute h-5 w-5 text-accent animate-pulse" />
        </div>
        <span className="text-xs font-bold tracking-widest text-slate-400 uppercase animate-pulse">
          Loading DOdo Workspace...
        </span>
      </div>
    );
  }

  // If user is logged in, show workspace, otherwise render null while redirecting
  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#0B1220]">
      {/* Responsive Left Sidebar */}
      <Sidebar />

      {/* Main Workspace content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top Navbar */}
        <Navbar />

        {/* Dynamic page viewport */}
        <main className="flex-1 overflow-y-auto px-6 py-6 pb-24 md:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </DashboardProvider>
  );
}
