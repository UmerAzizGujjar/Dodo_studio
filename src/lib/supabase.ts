import { createClient } from '@supabase/supabase-js';
import { 
  MOCK_USER, 
  MOCK_CLIENTS, 
  MOCK_PROJECTS, 
  MOCK_PAYMENTS, 
  MOCK_ACTIVITIES,
  Client, 
  Project, 
  Payment, 
  UserProfile,
  ActivityLog
} from './mockData';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Use Supabase if environment variables are present and valid
export const hasSupabase = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your-supabase-project-url' && supabaseUrl !== 'your-supabase-url');

export const supabase = hasSupabase 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// LocalStorage Keys
const KEYS = {
  USER: 'dodo_user',
  CLIENTS: 'dodo_clients',
  PROJECTS: 'dodo_projects',
  PAYMENTS: 'dodo_payments',
  ACTIVITIES: 'dodo_activities'
};

// State Helper functions for Demo Mode
const getLocalData = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (e) {
    console.error('Error reading from localStorage', e);
    return defaultValue;
  }
};

const setLocalData = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error writing to localStorage', e);
  }
};

// Initialize Mock database in LocalStorage if not exists
export const initDemoDb = (force = false) => {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem(KEYS.USER) || force) {
    setLocalData(KEYS.USER, MOCK_USER);
  }
  if (!localStorage.getItem(KEYS.CLIENTS) || force) {
    setLocalData(KEYS.CLIENTS, MOCK_CLIENTS);
  }
  if (!localStorage.getItem(KEYS.PROJECTS) || force) {
    setLocalData(KEYS.PROJECTS, MOCK_PROJECTS);
  }
  if (!localStorage.getItem(KEYS.PAYMENTS) || force) {
    setLocalData(KEYS.PAYMENTS, MOCK_PAYMENTS);
  }
  if (!localStorage.getItem(KEYS.ACTIVITIES) || force) {
    setLocalData(KEYS.ACTIVITIES, MOCK_ACTIVITIES);
  }
};

// Log activity in LocalStorage
const addLocalActivity = (type: ActivityLog['type'], title: string, description: string) => {
  const activities = getLocalData<ActivityLog[]>(KEYS.ACTIVITIES, []);
  const newActivity: ActivityLog = {
    id: `act-${Date.now()}`,
    user_id: 'dodo-user-123',
    type,
    title,
    description,
    timestamp: new Date().toISOString()
  };
  setLocalData(KEYS.ACTIVITIES, [newActivity, ...activities].slice(0, 50));
};

// ============================================================================
// AUTHENTICATION SERVICES
// ============================================================================

export const authService = {
  async getCurrentUser(): Promise<UserProfile | null> {
    if (hasSupabase && supabase) {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) return null;
      
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();
        
      if (profile) return profile as UserProfile;
      return {
        id: user.id,
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        email: user.email || '',
        avatar_url: user.user_metadata?.avatar_url || null,
        created_at: user.created_at
      };
    } else {
      initDemoDb();
      return getLocalData<UserProfile | null>(KEYS.USER, null);
    }
  },

  async login(email: string, password?: string): Promise<{ user: UserProfile | null; error: Error | null }> {
    if (hasSupabase && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: password || '' });
      if (error) return { user: null, error };
      if (!data.user) return { user: null, error: new Error('User not found') };
      
      const profile = await this.getCurrentUser();
      return { user: profile, error: null };
    } else {
      initDemoDb();
      // Demo log-in sets the mock user session
      setLocalData(KEYS.USER, MOCK_USER);
      return { user: MOCK_USER, error: null };
    }
  },

  async loginWithGoogle(): Promise<{ error: Error | null }> {
    if (hasSupabase && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      });
      return { error };
    } else {
      initDemoDb();
      setLocalData(KEYS.USER, MOCK_USER);
      return { error: null };
    }
  },

  async register(name: string, email: string, password?: string): Promise<{ user: UserProfile | null; error: Error | null }> {
    if (hasSupabase && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: password || '',
        options: {
          data: { name }
        }
      });
      if (error) return { user: null, error };
      if (!data.user) return { user: null, error: new Error('Registration failed') };
      
      // Real database profile is handled by DB triggers, but we can verify it
      const profile: UserProfile = {
        id: data.user.id,
        name,
        email,
        avatar_url: null,
        created_at: new Date().toISOString()
      };
      return { user: profile, error: null };
    } else {
      initDemoDb();
      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        name,
        email,
        avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
        created_at: new Date().toISOString()
      };
      setLocalData(KEYS.USER, newUser);
      return { user: newUser, error: null };
    }
  },

  async logout(): Promise<{ error: Error | null }> {
    if (hasSupabase && supabase) {
      const { error } = await supabase.auth.signOut();
      return { error };
    } else {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(KEYS.USER);
      }
      return { error: null };
    }
  },

  async resetPassword(email: string): Promise<{ error: Error | null }> {
    if (hasSupabase && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'https://dodo-studio-ten.vercel.app/reset-password'
      });
      return { error };
    } else {
      return { error: new Error('Password reset not available in demo mode') };
    }
  },

  async updatePassword(newPassword: string): Promise<{ error: Error | null }> {
    if (hasSupabase && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      return { error };
    } else {
      return { error: new Error('Password update not available in demo mode') };
    }
  }
};

// ============================================================================
// CLIENT SERVICES
// ============================================================================

export const clientService = {
  async getAll(): Promise<Client[]> {
    if (hasSupabase && supabase) {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      return data as Client[];
    } else {
      initDemoDb();
      return getLocalData<Client[]>(KEYS.CLIENTS, []);
    }
  },

  async create(client: Omit<Client, 'id' | 'user_id' | 'created_at'>): Promise<Client> {
    if (hasSupabase && supabase) {
      const user = await authService.getCurrentUser();
      if (!user) throw new Error('Unauthorized');
      
      const { data, error } = await supabase
        .from('clients')
        .insert({
          ...client,
          user_id: user.id
        })
        .select()
        .single();
        
      if (error) throw error;
      return data as Client;
    } else {
      initDemoDb();
      const clients = getLocalData<Client[]>(KEYS.CLIENTS, []);
      const newClient: Client = {
        ...client,
        id: `client-${Date.now()}`,
        user_id: 'dodo-user-123',
        created_at: new Date().toISOString()
      };
      setLocalData(KEYS.CLIENTS, [...clients, newClient]);
      addLocalActivity('status_updated', 'Client Added', `Client "${client.name}" has been registered.`);
      return newClient;
    }
  },

  async update(id: string, updates: Partial<Omit<Client, 'id' | 'user_id' | 'created_at'>>): Promise<Client> {
    if (hasSupabase && supabase) {
      const { data, error } = await supabase
        .from('clients')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Client;
    } else {
      initDemoDb();
      const clients = getLocalData<Client[]>(KEYS.CLIENTS, []);
      const index = clients.findIndex(c => c.id === id);
      if (index === -1) throw new Error('Client not found');
      
      const updatedClient = { ...clients[index], ...updates };
      clients[index] = updatedClient;
      setLocalData(KEYS.CLIENTS, clients);
      return updatedClient;
    }
  },

  async delete(id: string): Promise<void> {
    if (hasSupabase && supabase) {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } else {
      initDemoDb();
      let clients = getLocalData<Client[]>(KEYS.CLIENTS, []);
      clients = clients.filter(c => c.id !== id);
      setLocalData(KEYS.CLIENTS, clients);
      
      // Cascade delete projects and payments locally
      let projects = getLocalData<Project[]>(KEYS.PROJECTS, []);
      const projectsToDelete = projects.filter(p => p.client_id === id);
      const projectIds = projectsToDelete.map(p => p.id);
      
      projects = projects.filter(p => p.client_id !== id);
      setLocalData(KEYS.PROJECTS, projects);
      
      let payments = getLocalData<Payment[]>(KEYS.PAYMENTS, []);
      payments = payments.filter(pay => !projectIds.includes(pay.project_id));
      setLocalData(KEYS.PAYMENTS, payments);
    }
  }
};

// ============================================================================
// PROJECT SERVICES
// ============================================================================

export const projectService = {
  async getAll(): Promise<Project[]> {
    if (hasSupabase && supabase) {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('due_date', { ascending: true });
      if (error) throw error;
      return data as Project[];
    } else {
      initDemoDb();
      return getLocalData<Project[]>(KEYS.PROJECTS, []);
    }
  },

  async create(project: Omit<Project, 'id' | 'user_id' | 'created_at'>): Promise<Project> {
    if (hasSupabase && supabase) {
      const user = await authService.getCurrentUser();
      if (!user) throw new Error('Unauthorized');
      
      const { data: newProj, error: projErr } = await supabase
        .from('projects')
        .insert({
          ...project,
          user_id: user.id
        })
        .select()
        .single();
        
      if (projErr) throw projErr;
      
      // Auto-create a payment record
      const { error: payErr } = await supabase
        .from('payments')
        .insert({
          project_id: newProj.id,
          user_id: user.id,
          amount: newProj.price,
          status: 'unpaid'
        });
        
      if (payErr) console.error('Error creating payment:', payErr);
      
      return newProj as Project;
    } else {
      initDemoDb();
      const projects = getLocalData<Project[]>(KEYS.PROJECTS, []);
      const newProj: Project = {
        ...project,
        id: `project-${Date.now()}`,
        user_id: 'dodo-user-123',
        created_at: new Date().toISOString()
      };
      
      setLocalData(KEYS.PROJECTS, [...projects, newProj]);
      
      // Also create payment
      const payments = getLocalData<Payment[]>(KEYS.PAYMENTS, []);
      const newPayment: Payment = {
        id: `pay-${Date.now()}`,
        project_id: newProj.id,
        user_id: 'dodo-user-123',
        amount: newProj.price,
        status: 'unpaid',
        payment_date: newProj.due_date
      };
      setLocalData(KEYS.PAYMENTS, [...payments, newPayment]);
      
      addLocalActivity('project_created', 'New Project Created', `Project "${project.title}" has been created.`);
      return newProj;
    }
  },

  async update(id: string, updates: Partial<Omit<Project, 'id' | 'user_id' | 'created_at'>>): Promise<Project> {
    if (hasSupabase && supabase) {
      const { data: updatedProj, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      
      // If price was updated, update corresponding unpaid payment amount
      if (updates.price !== undefined) {
        await supabase
          .from('payments')
          .update({ amount: updates.price })
          .eq('project_id', id)
          .eq('status', 'unpaid');
      }

      // If status is updated to 'done', mark associated unpaid payments as paid
      if (updates.status === 'done') {
        await supabase
          .from('payments')
          .update({ status: 'paid', payment_date: new Date().toISOString() })
          .eq('project_id', id)
          .eq('status', 'unpaid');
      }
      
      return updatedProj as Project;
    } else {
      initDemoDb();
      const projects = getLocalData<Project[]>(KEYS.PROJECTS, []);
      const index = projects.findIndex(p => p.id === id);
      if (index === -1) throw new Error('Project not found');
      
      const oldProj = projects[index];
      const updatedProj = { ...oldProj, ...updates };
      projects[index] = updatedProj;
      setLocalData(KEYS.PROJECTS, projects);
      
      // Update payment if price changed
      if (updates.price !== undefined) {
        const payments = getLocalData<Payment[]>(KEYS.PAYMENTS, []);
        const payIndex = payments.findIndex(pay => pay.project_id === id);
        if (payIndex !== -1) {
          payments[payIndex].amount = updates.price;
          setLocalData(KEYS.PAYMENTS, payments);
        }
      }
      
      // Log activities for specific updates
      if (updates.status && updates.status !== oldProj.status) {
        if (updates.status === 'done') {
          addLocalActivity('project_completed', 'Project Completed', `Project "${updatedProj.title}" was completed!`);
          
          // Auto-mark payment as paid when status is done (business rule convenience)
          const payments = getLocalData<Payment[]>(KEYS.PAYMENTS, []);
          const payIndex = payments.findIndex(pay => pay.project_id === id);
          if (payIndex !== -1 && payments[payIndex].status === 'unpaid') {
            payments[payIndex].status = 'paid';
            payments[payIndex].payment_date = new Date().toISOString();
            setLocalData(KEYS.PAYMENTS, payments);
            addLocalActivity('payment_received', 'Payment Received', `Received $${payments[payIndex].amount} for "${updatedProj.title}"`);
          }
        } else {
          addLocalActivity('status_updated', 'Project Status Updated', `"${updatedProj.title}" status changed to ${updates.status}`);
        }
      }
      
      return updatedProj;
    }
  },

  async delete(id: string): Promise<void> {
    if (hasSupabase && supabase) {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } else {
      initDemoDb();
      let projects = getLocalData<Project[]>(KEYS.PROJECTS, []);
      projects = projects.filter(p => p.id !== id);
      setLocalData(KEYS.PROJECTS, projects);
      
      let payments = getLocalData<Payment[]>(KEYS.PAYMENTS, []);
      payments = payments.filter(pay => pay.project_id !== id);
      setLocalData(KEYS.PAYMENTS, payments);
    }
  }
};

// ============================================================================
// PAYMENT SERVICES
// ============================================================================

export const paymentService = {
  async getAll(): Promise<Payment[]> {
    if (hasSupabase && supabase) {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .order('payment_date', { ascending: false });
      if (error) throw error;
      return data as Payment[];
    } else {
      initDemoDb();
      return getLocalData<Payment[]>(KEYS.PAYMENTS, []);
    }
  },

  async updateStatus(id: string, status: 'paid' | 'unpaid'): Promise<Payment> {
    if (hasSupabase && supabase) {
      const { data: updatedPayment, error } = await supabase
        .from('payments')
        .update({
          status,
          payment_date: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      // Auto-update project to 'done' if marked paid (convenience trigger)
      if (status === 'paid') {
        await supabase
          .from('projects')
          .update({ status: 'done' })
          .eq('id', updatedPayment.project_id);
      }

      return updatedPayment as Payment;
    } else {
      initDemoDb();
      const payments = getLocalData<Payment[]>(KEYS.PAYMENTS, []);
      const index = payments.findIndex(p => p.id === id);
      if (index === -1) throw new Error('Payment not found');
      
      const updatedPayment = { 
        ...payments[index], 
        status,
        payment_date: new Date().toISOString()
      };
      payments[index] = updatedPayment;
      setLocalData(KEYS.PAYMENTS, payments);
      
      // Auto-update project to 'done' if marked paid (convenience trigger)
      if (status === 'paid') {
        const projects = getLocalData<Project[]>(KEYS.PROJECTS, []);
        const projIndex = projects.findIndex(p => p.id === updatedPayment.project_id);
        if (projIndex !== -1 && projects[projIndex].status !== 'done') {
          projects[projIndex].status = 'done';
          setLocalData(KEYS.PROJECTS, projects);
          addLocalActivity('project_completed', 'Project Completed', `Project "${projects[projIndex].title}" marked complete via payment.`);
        }
        
        // Log payment activity
        const projectTitle = projIndex !== -1 ? projects[projIndex].title : 'project';
        addLocalActivity('payment_received', 'Payment Received', `Received $${updatedPayment.amount} for "${projectTitle}"`);
      }
      
      return updatedPayment;
    }
  }
};

// ============================================================================
// AGGREGATED METRICS & ACTIVITIES
// ============================================================================

export const activityService = {
  async getRecent(): Promise<ActivityLog[]> {
    if (hasSupabase && supabase) {
      try {
        // Fetch projects sorted by created_at descending
        const { data: projs, error: projsErr } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);

        if (projsErr) throw projsErr;

        // Fetch payments that are paid
        const { data: pays, error: paysErr } = await supabase
          .from('payments')
          .select('*')
          .eq('status', 'paid')
          .order('payment_date', { ascending: false })
          .limit(10);

        if (paysErr) throw paysErr;

        const logs: ActivityLog[] = [];

        if (projs) {
          projs.forEach((p: any) => {
            // Log project creation
            logs.push({
              id: `act-create-${p.id}`,
              user_id: p.user_id,
              type: 'project_created',
              title: 'New Project Created',
              description: `Project "${p.title}" has been created.`,
              timestamp: p.created_at
            });

            // If project is done, log project completion
            if (p.status === 'done') {
              logs.push({
                id: `act-complete-${p.id}`,
                user_id: p.user_id,
                type: 'project_completed',
                title: 'Project Completed',
                description: `Project "${p.title}" was completed!`,
                timestamp: p.due_date
              });
            }
          });
        }

        if (pays) {
          pays.forEach((pay: any) => {
            const relatedProj = projs?.find(x => x.id === pay.project_id);
            logs.push({
              id: `act-pay-${pay.id}`,
              user_id: pay.user_id,
              type: 'payment_received',
              title: 'Payment Received',
              description: `Received $${Number(pay.amount).toLocaleString()} for "${relatedProj ? relatedProj.title : 'video project'}"`,
              timestamp: pay.payment_date
            });
          });
        }

        // Sort combined logs by timestamp desc and take top 10
        return logs
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, 10);
      } catch (err) {
        console.error('Error generating live Supabase activities:', err);
        return [];
      }
    } else {
      initDemoDb();
      return getLocalData<ActivityLog[]>(KEYS.ACTIVITIES, []);
    }
  }
};
