'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDashboard } from '@/context/DashboardContext';
import { 
  LayoutDashboard, Users, Video, Calendar, DollarSign, 
  BarChart3, BrainCircuit, Settings, LogOut, Sparkles
} from 'lucide-react';

const MENU_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Clients', path: '/dashboard/clients', icon: Users },
  { name: 'Projects', path: '/dashboard/projects', icon: Video },
  { name: 'Calendar', path: '/dashboard/calendar', icon: Calendar },
  { name: 'Payments', path: '/dashboard/payments', icon: DollarSign },
  { name: 'Analytics', path: '/dashboard/analytics', icon: BarChart3 },
  { name: 'AI Insights', path: '/dashboard/ai-insights', icon: BrainCircuit },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useDashboard();

  return (
    <>
      {/* Desktop Sidebar (hidden on mobile) */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 glass-panel border-y-0 border-l-0 border-r border-white/5 h-screen sticky top-0 text-slate-300">
        {/* Branding header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-accent" />
            <span className="font-extrabold text-lg tracking-wider text-gradient">DOdo</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#6C5CE7]/20 border border-[#6C5CE7]/35 text-[10px] font-bold text-accent">
            <Sparkles className="h-3 w-3 shrink-0" />
            <span>AI</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path || (item.path !== '/dashboard' && pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group ${
                  isActive 
                    ? 'bg-gradient-accent text-white shadow-lg shadow-primary/25' 
                    : 'hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-accent'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User profile section */}
        {user && (
          <div className="p-4 border-t border-white/5 bg-slate-950/20 backdrop-blur-md">
            <div className="flex items-center gap-3 mb-3">
              {user.avatar_url ? (
                <img 
                  src={user.avatar_url} 
                  alt={user.name} 
                  className="h-10 w-10 rounded-full border border-white/10 shrink-0 object-cover"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-gradient-accent flex items-center justify-center font-bold text-white shrink-0 text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate leading-tight">{user.name}</p>
                <p className="text-xs text-slate-500 truncate mt-0.5">{user.email}</p>
              </div>
            </div>
            
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold text-slate-400 hover:text-danger hover:bg-danger/10 border border-white/5 hover:border-danger/20 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Navigation (hidden on desktop) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#111A2E]/90 backdrop-blur-lg border-t border-white/10 flex items-center justify-around px-2 z-50 shadow-2xl">
        {MENU_ITEMS.slice(0, 7).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path || (item.path !== '/dashboard' && pathname.startsWith(item.path));
          
          // Shorter names for mobile compatibility
          let displayName = item.name;
          if (item.name === 'AI Insights') displayName = 'AI';
          
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-bold transition-all ${
                isActive 
                  ? 'text-accent' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className={`h-5 w-5 mb-0.5 ${isActive ? 'text-accent' : 'text-slate-400'}`} />
              <span className="truncate">{displayName}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
