'use client';

import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { authService, hasSupabase, supabase, initDemoDb } from '@/lib/supabase';
import { 
  Settings, Key, User, Database, Sparkles, Check, 
  AlertCircle, Eye, EyeOff, ShieldCheck, RefreshCw 
} from 'lucide-react';

export default function SettingsPage() {
  const { user, geminiKey, setGeminiKey, refreshData, addNotification } = useDashboard();
  
  // Profile settings
  const [profileName, setProfileName] = useState(user?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [profileLoading, setProfileLoading] = useState(false);

  // Gemini key settings
  const [inputKey, setInputKey] = useState(geminiKey);
  const [showKey, setShowKey] = useState(false);

  // Handle Profile Update
  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName) return;
    setProfileLoading(true);
    try {
      if (hasSupabase && supabase) {
        // Update user profile in Supabase table public.users
        const usr = await authService.getCurrentUser();
        if (!usr) throw new Error('No user session');
        
        const { error } = await supabase
          .from('users')
          .update({ name: profileName, avatar_url: avatarUrl || null })
          .eq('id', usr.id);
          
        if (error) throw error;
      } else {
        // Demo Mode: Update profile in LocalStorage
        const localUser = JSON.parse(localStorage.getItem('dodo_user') || '{}');
        const updated = { ...localUser, name: profileName, avatar_url: avatarUrl || null };
        localStorage.setItem('dodo_user', JSON.stringify(updated));
      }
      
      addNotification('Profile Updated', 'Your profile settings have been updated.', 'success');
      refreshData();
    } catch (err: any) {
      console.error(err);
      addNotification('Save Failed', 'Could not update user details', 'danger');
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle Gemini Key Save
  const handleSaveGeminiKey = (e: React.FormEvent) => {
    e.preventDefault();
    setGeminiKey(inputKey);
    addNotification('API Key Configured', 'Gemini AI Key saved in secure local storage.', 'success');
  };

  const handleResetData = () => {
    if (confirm('Reset workspace database? This will restore mock clients and projects data.')) {
      if (!hasSupabase) {
        initDemoDb(true);
        refreshData();
        addNotification('Database Reset', 'Workspace database was reset to original seed data.', 'info');
      } else {
        alert('Database reset is only supported in local Demo Mode. Supabase production databases require manual migration triggers.');
      }
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-300">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white tracking-wide">Workspace Settings</h2>
        <p className="text-slate-400 text-xs mt-1">Configure profile settings, database connections, and AI credentials</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Pane: Config forms (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Profile form */}
          <div className="glass-card rounded-2xl p-6 border border-white/5 text-left space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <User className="h-4 w-4 text-primary" /> Profile Settings
            </h3>
            
            <form onSubmit={handleProfileSave} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Profile Name</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-lg"
                    placeholder="Alex Mercer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Email Address (Read-only)</label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full bg-[#111A2E]/50 border border-white/5 text-slate-500 px-3 py-2 rounded-lg cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Avatar Image URL</label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full glass-input px-3 py-2 rounded-lg"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="px-4 py-2 bg-gradient-accent text-white font-bold rounded-lg hover:shadow-lg transition-all cursor-pointer text-xs flex items-center gap-1.5"
                >
                  {profileLoading ? 'Saving...' : <><Check className="h-3.5 w-3.5" /> Save Profile</>}
                </button>
              </div>
            </form>
          </div>

          {/* Gemini API form */}
          <div className="glass-card rounded-2xl p-6 border border-white/5 text-left space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Key className="h-4 w-4 text-accent" /> Google Gemini API Credentials
            </h3>
            
            <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
              The AI Insights module requires a Google Gemini API Key. Keys are stored safely in your browser LocalStorage and never transmitted outside your Next.js server.
            </p>

            <form onSubmit={handleSaveGeminiKey} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Gemini API Key</label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    className="w-full glass-input pl-3 pr-10 py-2 rounded-lg font-mono"
                    placeholder="Enter your AI Studio API key..."
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-white cursor-pointer"
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-accent text-white font-bold rounded-lg hover:shadow-lg transition-all cursor-pointer text-xs flex items-center gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" /> Configure Key
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* Right Pane: Connection Status (1/3 width) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Supabase status info */}
          <div className="glass-card rounded-2xl p-5 border border-white/5 text-left space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Database className="h-4 w-4 text-success" /> Server Integration
            </h3>

            <div className="space-y-4 text-xs font-semibold">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <span className="text-slate-500">Database Connection</span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                  hasSupabase ? 'bg-success/15 text-success' : 'bg-primary/15 text-[#00D2FF]'
                }`}>
                  {hasSupabase ? 'Supabase DB' : 'LocalStorage Demo'}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <span className="text-slate-500">Auth Controller</span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                  hasSupabase ? 'bg-success/15 text-success' : 'bg-primary/15 text-[#00D2FF]'
                }`}>
                  {hasSupabase ? 'Supabase Auth' : 'Mock Local Session'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Gemini AI Engine</span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                  geminiKey ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                }`}>
                  {geminiKey ? 'API Key Active' : 'API Key Missing'}
                </span>
              </div>
            </div>

            {/* Warn banner if in demo */}
            {!hasSupabase && (
              <div className="p-3 bg-[#6C5CE7]/10 border border-[#6C5CE7]/20 rounded-lg flex items-start gap-2 text-[10px] text-slate-300 leading-relaxed font-semibold">
                <Sparkles className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-accent">Notice: </span>
                  You are currently operating in local-only demo mode. Add Supabase secrets to `.env.local` to connect a Postgres production backend.
                </div>
              </div>
            )}

            {/* Clear database mock logs */}
            {!hasSupabase && (
              <button
                onClick={handleResetData}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-[10px] font-bold border border-danger/10 hover:bg-danger/10 text-danger hover:border-danger/25 transition-all cursor-pointer mt-4"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Reset Demo Database</span>
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
