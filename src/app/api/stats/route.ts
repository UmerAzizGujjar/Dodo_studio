import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { MOCK_PROJECTS, MOCK_CLIENTS, MOCK_PAYMENTS } from '@/lib/mockData';

// Dynamic route configuration
export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const hasSupabase = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your-supabase-project-url' && supabaseUrl !== 'your-supabase-url');

export async function GET() {
  try {
    let clients = MOCK_CLIENTS;
    let projects = MOCK_PROJECTS;
    let payments = MOCK_PAYMENTS;

    if (hasSupabase) {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      
      // Fetch clients, projects, payments from Supabase
      const { data: dbClients } = await supabase.from('clients').select('*');
      const { data: dbProjects } = await supabase.from('projects').select('*');
      const { data: dbPayments } = await supabase.from('payments').select('*');

      if (dbClients) clients = dbClients as any;
      if (dbProjects) projects = dbProjects as any;
      if (dbPayments) payments = dbPayments as any;
    }

    // Calculations
    const totalClients = clients.length;
    const totalProjects = projects.length;
    const pendingProjects = projects.filter(p => p.status !== 'done').length;
    
    // Monthly Revenue (done projects in current month)
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyRevenue = projects
      .filter(p => {
        if (p.status !== 'done') return false;
        const d = new Date(p.due_date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, p) => sum + Number(p.price), 0);

    // Unpaid/Pending Income
    const pendingIncome = payments
      .filter(pay => pay.status === 'unpaid')
      .reduce((sum, pay) => sum + Number(pay.amount), 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalClients,
        totalProjects,
        pendingProjects,
        monthlyRevenue,
        pendingIncome,
        databaseType: hasSupabase ? 'Supabase Postgres' : 'Mock Local Simulator'
      }
    });

  } catch (error: any) {
    console.error('Stats API Error:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to aggregate statistics' },
      { status: 500 }
    );
  }
}
