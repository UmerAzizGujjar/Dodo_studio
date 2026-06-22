'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { authService } from '@/lib/supabase';
import { UserProfile } from '@/lib/mockData';
import { Video, Sparkles, LayoutDashboard, ChevronRight, BarChart3, Users, DollarSign, BrainCircuit, Shield } from 'lucide-react';

export default function LandingPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService.getCurrentUser().then((profile) => {
      setUser(profile);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#0B1220] text-slate-100 flex flex-col justify-between overflow-x-hidden relative">
      {/* Background glowing decorations */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] rounded-full bg-accent/5 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <Video className="h-6 w-6 text-accent" />
          <span className="font-extrabold text-xl tracking-wider text-gradient">DOdo</span>
        </div>
        <div className="flex items-center gap-4">
          {loading ? (
            <div className="h-6 w-16 bg-slate-800 rounded animate-pulse" />
          ) : user ? (
            <Link 
              href="/dashboard" 
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-accent text-white font-bold rounded-lg hover:shadow-lg hover:shadow-primary/20 transition-all text-sm"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Go to Dashboard</span>
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-slate-400 hover:text-white font-semibold text-sm transition-colors">
                Sign In
              </Link>
              <Link 
                href="/register" 
                className="px-4 py-2 border border-[#6C5CE7] hover:bg-[#6C5CE7]/15 rounded-lg text-sm text-[#00D2FF] font-semibold transition-all"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="w-full max-w-7xl mx-auto px-6 py-16 md:py-24 z-10 flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-accent mb-6 animate-pulse">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI-Powered Video Business Management</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight text-white mb-6">
            The Ultimate Hub for <br />
            <span className="text-gradient">Video Editors & Agencies</span>
          </h1>

          <p className="text-base md:text-xl text-slate-400 max-w-2xl mb-10 leading-relaxed">
            Manage clients, track editing project statuses with interactive Kanbans, monitor revenues, and leverage Google Gemini AI to optimize your workflow and pricing.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {user ? (
              <Link 
                href="/dashboard"
                className="w-full sm:w-auto px-8 py-4 bg-gradient-accent text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group cursor-pointer"
              >
                <span>Access Dashboard</span>
                <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <>
                <Link 
                  href="/register"
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-accent text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <span>Start Free Trial</span>
                  <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  href="/login"
                  className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white font-semibold transition-all flex items-center justify-center"
                >
                  Schedule Demo
                </Link>
              </>
            )}
          </div>
        </motion.div>

        {/* Feature Highlights Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full">
          <div className="glass-card rounded-2xl p-8 text-left border border-white/5 hover:border-[#6C5CE7]/30">
            <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center text-primary mb-6">
              <Users className="h-6 w-6 text-[#6C5CE7]" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Client Management</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Store client directory details, track total order counts, monitor revenue earned, and drill down into individual client histories.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-8 text-left border border-white/5 hover:border-[#6C5CE7]/30">
            <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center text-accent mb-6">
              <BarChart3 className="h-6 w-6 text-[#00D2FF]" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Kanban Projects & Payments</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Organize video editing projects in a drag-and-drop Kanban interface. Track invoice payments, pending income, and completed revenues.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-8 text-left border border-white/5 hover:border-[#6C5CE7]/30">
            <div className="w-12 h-12 bg-success/20 rounded-xl flex items-center justify-center text-success mb-6">
              <BrainCircuit className="h-6 w-6 text-[#00C896]" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Gemini Business AI</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Integrate Google Gemini to automatically analyze metrics, predict revenue, summarize client performance, and chat with a virtual agency advisor.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 z-10 gap-4">
        <div>
          <span>&copy; {new Date().getFullYear()} DOdo Studio Inc. All rights reserved.</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
          <span className="flex items-center gap-1 text-slate-400">
            <Shield className="h-3.5 w-3.5" /> Secure Supabase Auth
          </span>
        </div>
      </footer>
    </div>
  );
}
