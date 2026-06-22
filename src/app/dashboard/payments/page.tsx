'use client';

import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { paymentService, projectService } from '@/lib/supabase';
import { 
  DollarSign, CheckCircle2, AlertCircle, TrendingUp, Calendar, 
  Search, ArrowDownRight, ArrowUpRight, ShieldCheck, Check, RotateCcw
} from 'lucide-react';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib/currency';

export default function PaymentsPage() {
  const { clients, projects, payments, refreshData, addNotification } = useDashboard();
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [search, setSearch] = useState('');

  // Math Calculations
  const totalPaid = payments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalUnpaid = payments
    .filter(p => p.status === 'unpaid')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalInvoices = totalPaid + totalUnpaid;
  const collectionRate = totalInvoices > 0 ? Math.round((totalPaid / totalInvoices) * 100) : 100;

  // Filter payments
  const filteredPayments = payments.filter(pay => {
    // Status Filter
    if (statusFilter === 'paid' && pay.status !== 'paid') return false;
    if (statusFilter === 'unpaid' && pay.status !== 'unpaid') return false;

    // Search Query (project name, client name, amount)
    const project = projects.find(p => p.id === pay.project_id);
    const client = project ? clients.find(c => c.id === project.client_id) : null;
    const searchString = `${project?.title || ''} ${client?.name || ''} ${pay.amount}`.toLowerCase();
    
    return searchString.includes(search.toLowerCase());
  });

  // Toggle invoice paid/unpaid status
  const handleToggleStatus = async (paymentId: string, currentStatus: 'paid' | 'unpaid') => {
    const targetStatus = currentStatus === 'paid' ? 'unpaid' : 'paid';
    try {
      await paymentService.updateStatus(paymentId, targetStatus);
      addNotification('Invoice Updated', `Invoice status changed to ${targetStatus}`, 'success');
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Update Failed', 'Could not save invoice changes', 'danger');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-300">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white tracking-wide">Financial Transactions</h2>
        <p className="text-slate-400 text-xs mt-1">Manage project invoices, review earnings statements, and monitor pending receivables</p>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Collected Earnings */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Revenue Collected</p>
              <h3 className="text-3xl font-black text-white mt-2">{formatCurrency(totalPaid)}</h3>
            </div>
            <div className="p-3 rounded-xl bg-success/10 text-success border border-success/10">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] text-success font-bold">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Funds cleared and credited</span>
          </div>
        </div>

        {/* Pending income summary */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Income</p>
              <h3 className="text-3xl font-black text-white mt-2">{formatCurrency(totalUnpaid)}</h3>
            </div>
            <div className="p-3 rounded-xl bg-danger/10 text-danger border border-danger/10">
              <AlertCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] text-slate-500 font-bold">
            <span className="text-danger">Accounts receivable in queue</span>
          </div>
        </div>

        {/* Collection rate summary */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Collection Rate</p>
              <h3 className="text-3xl font-black text-white mt-2">{collectionRate}%</h3>
            </div>
            <div className="p-3 rounded-xl bg-accent/10 text-accent border border-accent/10">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-4 text-[10px] text-slate-500 font-bold">
            <span className="text-accent">{payments.filter(p => p.status === 'paid').length} of {payments.length} invoices cleared</span>
          </div>
        </div>
      </div>

      {/* Main invoices view */}
      <div className="glass-card rounded-2xl border border-white/5 p-6 space-y-6">
        
        {/* Controls: search and tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Tab switches */}
          <div className="flex gap-1.5 bg-slate-950/40 p-1.5 rounded-xl border border-white/5 shrink-0 w-fit">
            {(['all', 'paid', 'unpaid'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === filter
                    ? 'bg-gradient-accent text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {filter.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:max-w-xs">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full glass-input pl-9 pr-4 py-2 rounded-lg text-xs"
              placeholder="Search project title or client..."
            />
          </div>
        </div>

        {/* Invoice Table list */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs text-slate-400">
            <thead>
              <tr className="border-b border-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Invoice Subject / Project</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Billing Date</th>
                <th className="py-3 px-4">Amount Due</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-semibold">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 text-xs font-medium">
                    No transactions or matching invoices found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((pay) => {
                  const project = projects.find(p => p.id === pay.project_id);
                  const client = project ? clients.find(c => c.id === project.client_id) : null;
                  
                  return (
                    <tr key={pay.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-4 px-4 text-white font-bold">
                        {project ? project.title : 'Deleted Project'}
                      </td>
                      <td className="py-4 px-4">
                        {client ? (
                          <div>
                            <p className="text-slate-300">{client.name}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">{client.company_name}</p>
                          </div>
                        ) : 'N/A'}
                      </td>
                      <td className="py-4 px-4 font-mono text-[10px] flex items-center gap-1.5 mt-2 text-slate-500">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        {new Date(pay.payment_date).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 font-mono font-bold text-slate-200">
                        {formatCurrency(pay.amount)}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          pay.status === 'paid' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger animate-pulse'
                        }`}>
                          {pay.status === 'paid' ? <Check className="h-2.5 w-2.5" /> : <AlertCircle className="h-2.5 w-2.5" />}
                          {pay.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(pay.id, pay.status)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                            pay.status === 'paid'
                              ? 'border-white/10 hover:bg-white/5 text-slate-300'
                              : 'border-success/20 bg-success/5 hover:bg-success/10 text-success'
                          }`}
                        >
                          {pay.status === 'paid' ? (
                            <>
                              <RotateCcw className="h-3 w-3" />
                              <span>Revert Unpaid</span>
                            </>
                          ) : (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Clear Invoice</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
