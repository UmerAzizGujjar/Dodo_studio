'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { UserProfile, Client, Project, Payment, ActivityLog } from '@/lib/mockData';
import { 
  authService, clientService, projectService, paymentService, activityService
} from '@/lib/supabase';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  timestamp: Date;
  read: boolean;
}

interface DashboardContextType {
  user: UserProfile | null;
  clients: Client[];
  projects: Project[];
  payments: Payment[];
  activities: ActivityLog[];
  notifications: NotificationItem[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  loading: boolean;
  geminiKey: string;
  setGeminiKey: (key: string) => void;
  refreshData: () => Promise<void>;
  addNotification: (title: string, message: string, type?: NotificationItem['type']) => void;
  markNotificationsAsRead: () => void;
  logout: () => Promise<void>;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [geminiKey, setGeminiKeyState] = useState('');

  // Read Gemini Key from LocalStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedKey = localStorage.getItem('dodo_gemini_key') || '';
      setGeminiKeyState(savedKey);
    }
  }, []);

  const setGeminiKey = (key: string) => {
    setGeminiKeyState(key);
    if (typeof window !== 'undefined') {
      localStorage.setItem('dodo_gemini_key', key);
    }
  };

  const addNotification = useCallback((
    title: string, 
    message: string, 
    type: NotificationItem['type'] = 'info'
  ) => {
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random()}`,
      title,
      message,
      type,
      timestamp: new Date(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, []);

  const markNotificationsAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      if (!currentUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(currentUser);

      const [loadedClients, loadedProjects, loadedPayments, loadedActivities] = await Promise.all([
        clientService.getAll(),
        projectService.getAll(),
        paymentService.getAll(),
        activityService.getRecent()
      ]);

      setClients(loadedClients);
      setProjects(loadedProjects);
      setPayments(loadedPayments);
      setActivities(loadedActivities);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      addNotification('Connection Error', 'Failed to fetch the latest dashboard data', 'danger');
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  // Initial data loading
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
      router.push('/login');
    } catch (e) {
      console.error('Logout failed:', e);
      addNotification('Logout Failed', 'Could not sign out properly', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContext.Provider
      value={{
        user,
        clients,
        projects,
        payments,
        activities,
        notifications,
        searchQuery,
        setSearchQuery,
        loading,
        geminiKey,
        setGeminiKey,
        refreshData,
        addNotification,
        markNotificationsAsRead,
        logout
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}
