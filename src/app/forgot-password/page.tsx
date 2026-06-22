'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { authService, hasSupabase } from '@/lib/supabase';
import { Video, Mail, AlertCircle, ArrowRight, CheckCircle, Sparkles } from 'lucide-react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Check if user is already logged in
    authService.getCurrentUser().then((user) => {
      if (user) {
        router.push('/dashboard');
      }
    });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { error: resetError } = await authService.resetPassword(email);
      if (resetError) {
        if (resetError.message.includes('demo')) {
          setError('Password reset is available only with Supabase configured');
        } else {
          setError(resetError.message);
        }
      } else {
        setSubmitted(true);
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1220] px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-accent/10 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 mb-2 bg-card-light/40 border border-white/5 px-4 py-2 rounded-full backdrop-blur-md">
            <Video className="h-6 w-6 text-[#00D2FF]" />
            <span className="font-extrabold text-2xl tracking-wider text-gradient">DOdo</span>
            <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          </div>
          <p className="text-gray-400 text-sm text-center">
            Video Editing Business Management & Analytics
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-8 border border-white/10 relative overflow-hidden">
          {mounted && !hasSupabase && (
            <div className="mb-6 p-3 bg-primary/10 border border-primary/20 rounded-lg flex items-start gap-2.5 text-xs text-slate-300">
              <Sparkles className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-accent">Demo Mode: </span>
                Password reset requires Supabase configuration. Check your environment variables.
              </div>
            </div>
          )}

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="bg-success/10 border border-success/25 rounded-full p-3">
                    <CheckCircle className="h-8 w-8 text-success" />
                  </div>
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
                <p className="text-gray-400 text-sm mb-6">
                  We&apos;ve sent a password reset link to <span className="font-semibold text-white">{email}</span>. Check your inbox and follow the link to reset your password.
                </p>
                <p className="text-gray-500 text-xs mb-6">
                  If you don&apos;t see the email, check your spam folder.
                </p>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-accent hover:opacity-90 text-white font-bold rounded-lg transition-all"
                >
                  Back to Login
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          ) : (
            <>
              <h2 className="text-xl font-bold text-white mb-2">Reset your password</h2>
              <p className="text-gray-400 text-sm mb-6">
                Enter your email and we&apos;ll send you a link to reset your password.
              </p>

              {error && (
                <div className="mb-6 p-4 bg-danger/10 border border-danger/25 rounded-lg flex items-center gap-3 text-sm text-danger animate-fade-in">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                      <Mail className="h-5 w-5" />
                    </span>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="glass-input block w-full pl-10 pr-4 py-3 rounded-lg text-sm"
                      placeholder="name@company.com"
                      disabled={loading}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg font-bold text-white bg-gradient-accent bg-gradient-hover shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-all cursor-pointer text-sm"
                >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Send Reset Link</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}

          <div className="mt-6 pt-6 border-t border-white/5">
            <p className="text-center text-sm text-gray-500">
              Remember your password?{' '}
              <Link href="/login" className="font-semibold text-accent hover:text-accent/80 transition-colors">
                Back to login
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
