'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { usePathname } from 'next/navigation';
import { Search, Bell, Settings, LogOut, Video, Sparkles, CheckCircle2, User } from 'lucide-react';
import Link from 'next/link';

export default function Navbar() {
  const pathname = usePathname();
  const { 
    user, 
    searchQuery, 
    setSearchQuery, 
    notifications, 
    markNotificationsAsRead, 
    logout 
  } = useDashboard();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Retrieve page title dynamically
  const getPageTitle = () => {
    if (pathname.includes('/dashboard/clients')) return 'Client Directory';
    if (pathname.includes('/dashboard/projects')) return 'Editing Projects';
    if (pathname.includes('/dashboard/payments')) return 'Financial Transactions';
    if (pathname.includes('/dashboard/analytics')) return 'Business Analytics';
    if (pathname.includes('/dashboard/ai-insights')) return 'Gemini AI Advisor';
    if (pathname.includes('/dashboard/calendar')) return 'Project Calendar';
    if (pathname.includes('/dashboard/settings')) return 'System Settings';
    return 'Dashboard';
  };

  return (
    <header className="h-16 border-b border-white/5 bg-[#0B1220]/75 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between text-slate-300">
      
      {/* Mobile Branding + Title */}
      <div className="flex items-center gap-3">
        <div className="flex md:hidden items-center gap-1.5 mr-2">
          <Video className="h-5 w-5 text-accent" />
          <span className="font-extrabold text-base tracking-wider text-gradient">DOdo</span>
        </div>
        <h1 className="hidden sm:block text-lg font-bold text-white tracking-wide">
          {getPageTitle()}
        </h1>
      </div>

      {/* Center Search Input */}
      <div className="flex-1 max-w-md mx-6">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full glass-input pl-9 pr-4 py-1.5 rounded-lg text-xs"
            placeholder="Search projects, clients, due dates..."
          />
        </div>
      </div>

      {/* Right Icons menu */}
      <div className="flex items-center gap-4">
        
        {/* Notification Bell Icon */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (!showNotifications) markNotificationsAsRead();
            }}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors relative cursor-pointer"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-danger text-[9px] font-bold text-white flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Menu Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 glass-panel rounded-xl shadow-2xl overflow-hidden border border-white/10 z-50">
              <div className="p-3 border-b border-white/5 flex items-center justify-between bg-slate-900/40">
                <span className="text-xs font-bold text-white">System Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markNotificationsAsRead}
                    className="text-[10px] text-accent hover:underline font-semibold"
                  >
                    Mark read
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No new notifications.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`p-3 text-xs transition-colors hover:bg-white/5 flex gap-2.5 ${!notif.read ? 'bg-[#6C5CE7]/5' : ''}`}
                    >
                      <div className={`mt-0.5 shrink-0 rounded-full h-2 w-2 ${
                        notif.type === 'success' ? 'bg-success' :
                        notif.type === 'warning' ? 'bg-warning' :
                        notif.type === 'danger' ? 'bg-danger' : 'bg-primary'
                      }`} />
                      <div>
                        <p className="font-bold text-white leading-tight">{notif.title}</p>
                        <p className="text-slate-400 mt-0.5 leading-normal">{notif.message}</p>
                        <p className="text-[10px] text-slate-600 mt-1">
                          {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile/Menu Dropdown for mobile or convenience */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-1.5 focus:outline-none cursor-pointer"
          >
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.name}
                className="h-8 w-8 rounded-full border border-white/15 object-cover"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-gradient-accent flex items-center justify-center font-bold text-white text-xs">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 glass-panel rounded-xl shadow-2xl overflow-hidden border border-white/10 z-50 py-1 text-slate-300">
              <div className="px-4 py-2 border-b border-white/5">
                <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                <p className="text-[10px] text-slate-500 truncate mt-0.5">{user?.email}</p>
              </div>

              <Link 
                href="/dashboard/settings" 
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold hover:bg-white/5 hover:text-white transition-colors"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Account Settings</span>
              </Link>
              
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold hover:bg-danger/10 text-slate-300 hover:text-danger border-t border-white/5 transition-colors cursor-pointer text-left"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
