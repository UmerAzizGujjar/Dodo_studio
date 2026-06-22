'use client';

import React, { useState, useEffect } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell 
} from 'recharts';
import { 
  BarChart3, TrendingUp, TrendingDown, Users, Video, 
  DollarSign, Sparkles, Award, ArrowUpRight, Percent, Calendar, CheckCircle 
} from 'lucide-react';

export default function AnalyticsPage() {
  const { clients, projects, payments } = useDashboard();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. BEST CLIENT CALCULATION (Highest completed project revenue)
  const getBestClient = () => {
    if (clients.length === 0 || projects.length === 0) return null;
    
    const clientRevenues = clients.map(client => {
      const clientProjects = projects.filter(p => p.client_id === client.id && p.status === 'done');
      const totalRevenue = clientProjects.reduce((sum, p) => sum + Number(p.price), 0);
      return { client, totalRevenue, projectCount: clientProjects.length };
    });

    // Sort by revenue descending
    const sorted = [...clientRevenues].sort((a, b) => b.totalRevenue - a.totalRevenue);
    return sorted[0]?.totalRevenue > 0 ? sorted[0] : null;
  };

  const bestClientData = getBestClient();

  // 2. MONTH-OVER-MONTH REVENUE GROWTH COMPARISON
  const getGrowthMetrics = () => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonth = lastMonthDate.getMonth();
    const prevYear = lastMonthDate.getFullYear();

    const currentMonthRevenue = projects
      .filter(p => {
        if (p.status !== 'done') return false;
        const d = new Date(p.due_date);
        return d.getMonth() === curMonth && d.getFullYear() === curYear;
      })
      .reduce((sum, p) => sum + Number(p.price), 0);

    const prevMonthRevenue = projects
      .filter(p => {
        if (p.status !== 'done') return false;
        const d = new Date(p.due_date);
        return d.getMonth() === prevMonth && d.getFullYear() === prevYear;
      })
      .reduce((sum, p) => sum + Number(p.price), 0);

    let pctChange = 0;
    if (prevMonthRevenue > 0) {
      pctChange = ((currentMonthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100;
    } else if (currentMonthRevenue > 0) {
      pctChange = 100; // 100% growth since last month was 0
    }

    return {
      current: currentMonthRevenue,
      previous: prevMonthRevenue,
      percent: Math.round(pctChange),
      isPositive: pctChange >= 0
    };
  };

  const growth = getGrowthMetrics();

  // 3. MONTHLY INCOME LINE CHART DATA (Group by last 6 months)
  const getMonthlyIncomeData = () => {
    const data: { month: string; amount: number }[] = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Generate last 6 months list
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const m = d.getMonth();
      const y = d.getFullYear();
      
      const monthlySum = projects
        .filter(p => {
          if (p.status !== 'done') return false;
          const projDate = new Date(p.due_date);
          return projDate.getMonth() === m && projDate.getFullYear() === y;
        })
        .reduce((sum, p) => sum + Number(p.price), 0);

      data.push({
        month: `${monthNames[m]} ${y}`,
        amount: monthlySum
      });
    }
    return data;
  };

  const lineChartData = getMonthlyIncomeData();

  // 4. PROJECT COMPLETION BAR CHART (Status distribution counts)
  const getProjectStatusData = () => {
    const statuses = [
      { name: 'Pending', count: projects.filter(p => p.status === 'pending').length, fill: '#FFB020' },
      { name: 'In Progress', count: projects.filter(p => p.status === 'in_progress').length, fill: '#6C5CE7' },
      { name: 'Review', count: projects.filter(p => p.status === 'review').length, fill: '#00D2FF' },
      { name: 'Done', count: projects.filter(p => p.status === 'done').length, fill: '#00C896' }
    ];
    return statuses;
  };

  const barChartData = getProjectStatusData();

  // Loading skeleton while mounting Recharts client-side
  if (!mounted) {
    return (
      <div className="h-96 w-full flex items-center justify-center text-slate-500 text-xs font-semibold">
        Calculating business performance charts...
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in text-slate-300">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white tracking-wide">Business Analytics</h2>
        <p className="text-slate-400 text-xs mt-1">Review quarterly growth charts, status ratios, and top customer revenues</p>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Month-over-Month Growth Card */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">MoM Revenue Growth</p>
              <h3 className="text-3xl font-black text-white mt-2">
                ${growth.current.toLocaleString()}
              </h3>
            </div>
            <div className={`p-3 rounded-xl border ${
              growth.isPositive ? 'bg-success/10 text-success border-success/15' : 'bg-danger/10 text-danger border-danger/15'
            }`}>
              {growth.isPositive ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
            </div>
          </div>

          <div className="flex items-center gap-1.5 mt-4 text-[11px] font-bold">
            {growth.isPositive ? (
              <span className="text-success inline-flex items-center gap-0.5">
                +{growth.percent}%
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            ) : (
              <span className="text-danger inline-flex items-center gap-0.5">
                {growth.percent}%
                <TrendingDown className="h-3.5 w-3.5" />
              </span>
            )}
            <span className="text-slate-500">vs last month (${growth.previous.toLocaleString()})</span>
          </div>
        </div>

        {/* Highest Revenue Client (Best Client) */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Most Profitable Client</p>
              {bestClientData ? (
                <>
                  <h3 className="text-sm font-bold text-white mt-2 truncate max-w-[190px]">
                    {bestClientData.client.name}
                  </h3>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5 font-bold">{bestClientData.client.company_name}</p>
                </>
              ) : (
                <h3 className="text-sm font-bold text-slate-500 mt-2">No completed deals</h3>
              )}
            </div>
            <div className="p-3 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/10">
              <Award className="h-5 w-5" />
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 border-t border-white/5 pt-3 text-[10px] font-bold text-slate-400">
            <span>{bestClientData ? `${bestClientData.projectCount} projects` : '0 jobs'}</span>
            <span className="text-success">
              {bestClientData ? `$${bestClientData.totalRevenue.toLocaleString()}` : '$0'}
            </span>
          </div>
        </div>

        {/* Total Project Completion Rate */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Project Completion Ratio</p>
              <h3 className="text-3xl font-black text-white mt-2">
                {projects.length > 0 ? Math.round((projects.filter(p => p.status === 'done').length / projects.length) * 100) : 0}%
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-primary/10 text-primary border border-primary/10">
              <Percent className="h-5 w-5" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 mt-4 text-[10px] text-slate-500 font-bold">
            <CheckCircle className="h-3.5 w-3.5 text-success" />
            <span>{projects.filter(p => p.status === 'done').length} of {projects.length} files finalized</span>
          </div>
        </div>

      </div>

      {/* Recharts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Line Chart: Monthly Revenue */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 text-left space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Monthly Revenue Stream</h3>
            <span className="text-[10px] text-slate-500 font-bold flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> Past 6 Months
            </span>
          </div>
          
          <div className="h-72 w-full text-xs font-semibold font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={10} />
                <YAxis stroke="#64748B" fontSize={10} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111A2E', borderColor: 'rgba(255,255,255,0.1)', color: '#F8FAFC' }}
                  itemStyle={{ color: '#00D2FF' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  name="Revenue ($)"
                  stroke="#6C5CE7" 
                  strokeWidth={3}
                  activeDot={{ r: 6 }} 
                  dot={{ r: 3, fill: '#00D2FF' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Projects Completion Status */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 text-left space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Project Workflow Distribution</h3>
            <span className="text-[10px] text-slate-500 font-bold flex items-center gap-1.5">
              <Video className="h-3.5 w-3.5" /> Total Active Count
            </span>
          </div>

          <div className="h-72 w-full text-xs font-semibold font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                <YAxis stroke="#64748B" fontSize={10} allowDecimals={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{ backgroundColor: '#111A2E', borderColor: 'rgba(255,255,255,0.1)', color: '#F8FAFC' }}
                />
                <Bar dataKey="count" name="Projects" radius={[4, 4, 0, 0]}>
                  {barChartData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
