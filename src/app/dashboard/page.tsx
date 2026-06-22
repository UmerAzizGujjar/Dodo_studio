'use client';

import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { projectService, clientService } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Video, Clock, DollarSign, Plus, ArrowUpRight, 
  CheckCircle2, AlertCircle, TrendingUp, Calendar as CalendarIcon, Briefcase
} from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const { 
    clients, 
    projects, 
    activities, 
    searchQuery, 
    refreshData, 
    addNotification 
  } = useDashboard();

  // Modals state
  const [showAddProject, setShowAddProject] = useState(false);
  const [showAddClient, setShowAddClient] = useState(false);

  // New Project Form State
  const [projTitle, setProjTitle] = useState('');
  const [projClient, setProjClient] = useState('');
  const [projPrice, setProjPrice] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projDueDate, setProjDueDate] = useState('');
  const [projStatus, setProjStatus] = useState<'pending' | 'in_progress' | 'review' | 'done'>('pending');
  const [projLoading, setProjLoading] = useState(false);

  // New Client Form State
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientLoading, setClientLoading] = useState(false);

  // Drag over state for Kanban columns
  const [draggedOverCol, setDraggedOverCol] = useState<string | null>(null);

  // Math Metrics
  const totalClients = clients.length;
  const totalProjects = projects.length;
  const pendingProjects = projects.filter(p => p.status !== 'done').length;
  
  // Calculate Monthly Revenue (done projects in current month)
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyRevenue = projects
    .filter(p => {
      if (p.status !== 'done') return false;
      const d = new Date(p.due_date); // or created_at
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, p) => sum + Number(p.price), 0);

  // Filter projects by search query
  const filteredProjects = projects.filter(p => {
    const client = clients.find(c => c.id === p.client_id);
    const searchString = `${p.title} ${client?.name || ''} ${p.due_date} ${p.price}`.toLowerCase();
    return searchString.includes(searchQuery.toLowerCase());
  });

  // Kanban Columns
  const columns: { title: string; status: 'pending' | 'in_progress' | 'review' | 'done'; color: string }[] = [
    { title: 'Pending', status: 'pending', color: 'border-t-amber-400 text-amber-400' },
    { title: 'In Progress', status: 'in_progress', color: 'border-t-primary text-primary' },
    { title: 'In Review', status: 'review', color: 'border-t-accent text-accent' },
    { title: 'Done', status: 'done', color: 'border-t-success text-success' }
  ];

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('projectId', id);
  };

  const handleDragOver = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    if (draggedOverCol !== status) {
      setDraggedOverCol(status);
    }
  };

  const handleDragLeave = () => {
    setDraggedOverCol(null);
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: 'pending' | 'in_progress' | 'review' | 'done') => {
    e.preventDefault();
    setDraggedOverCol(null);
    const projectId = e.dataTransfer.getData('projectId');
    if (!projectId) return;

    const project = projects.find(p => p.id === projectId);
    if (!project || project.status === targetStatus) return;

    try {
      // Optimistic state update local representation
      await projectService.update(projectId, { status: targetStatus });
      addNotification('Status Updated', `"${project.title}" moved to ${targetStatus === 'review' ? 'In Review' : targetStatus}`, 'success');
      refreshData();
    } catch (err: any) {
      console.error(err);
      addNotification('Update Failed', 'Could not update project status', 'danger');
    }
  };

  // Add Project Submit
  const handleAddProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle || !projClient || !projPrice || !projDueDate) {
      alert('Please fill in required fields');
      return;
    }
    setProjLoading(true);
    try {
      await projectService.create({
        client_id: projClient,
        title: projTitle,
        description: projDesc,
        price: Number(projPrice),
        status: projStatus,
        due_date: projDueDate
      });
      addNotification('Project Created', `"${projTitle}" created successfully`, 'success');
      setShowAddProject(false);
      // Reset form
      setProjTitle('');
      setProjClient('');
      setProjPrice('');
      setProjDesc('');
      setProjDueDate('');
      setProjStatus('pending');
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Creation Failed', 'Could not save project', 'danger');
    } finally {
      setProjLoading(false);
    }
  };

  // Add Client Submit
  const handleAddClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientEmail) {
      alert('Please fill in name and email');
      return;
    }
    setClientLoading(true);
    try {
      await clientService.create({
        name: clientName,
        email: clientEmail,
        phone: clientPhone,
        company_name: clientCompany,
        status: 'active'
      });
      addNotification('Client Added', `"${clientName}" registered successfully`, 'success');
      setShowAddClient(false);
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setClientCompany('');
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Creation Failed', 'Could not save client', 'danger');
    } finally {
      setClientLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Upper header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-wide">Workspace Overview</h2>
          <p className="text-slate-400 text-xs mt-1">Real-time video client projects monitor and sales summary</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddClient(true)}
            className="flex items-center gap-1.5 px-4 py-2 border border-white/10 rounded-lg text-xs text-slate-300 font-bold hover:bg-white/5 transition-all cursor-pointer"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Add Client</span>
          </button>
          <button
            onClick={() => setShowAddProject(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-accent text-white font-bold rounded-lg text-xs hover:shadow-lg hover:shadow-primary/20 transition-all cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Video Project</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Clients */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Clients</p>
              <h3 className="text-3xl font-black text-white mt-2">{totalClients}</h3>
            </div>
            <div className="p-3 rounded-xl bg-primary/10 text-primary border border-primary/10">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-4 text-[10px] text-slate-500 font-bold">
            <TrendingUp className="h-3 w-3 text-success" />
            <span className="text-success">Active CRM directory</span>
          </div>
        </div>

        {/* Total Projects */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Projects</p>
              <h3 className="text-3xl font-black text-white mt-2">{totalProjects}</h3>
            </div>
            <div className="p-3 rounded-xl bg-accent/10 text-accent border border-accent/10">
              <Video className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-4 text-[10px] text-slate-500 font-bold">
            <Briefcase className="h-3 w-3 text-accent" />
            <span>Overall video editing files</span>
          </div>
        </div>

        {/* Pending Projects */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Projects</p>
              <h3 className="text-3xl font-black text-white mt-2">{pendingProjects}</h3>
            </div>
            <div className="p-3 rounded-xl bg-warning/10 text-warning border border-warning/10">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-4 text-[10px] text-slate-500 font-bold">
            <AlertCircle className="h-3 w-3 text-warning animate-pulse" />
            <span>In queue or editing review</span>
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Monthly Revenue</p>
              <h3 className="text-3xl font-black text-white mt-2">${monthlyRevenue.toLocaleString()}</h3>
            </div>
            <div className="p-3 rounded-xl bg-success/10 text-success border border-success/10">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-[10px] text-slate-500 font-bold">
            <CheckCircle2 className="h-3 w-3 text-success" />
            <span className="text-success">Completed revenue this month</span>
          </div>
        </div>
      </div>

      {/* Main Kanban & Activity sections */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        
        {/* Kanban Board (3/4 width) */}
        <div className="xl:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white tracking-wide">Project Kanban Board</h3>
            <span className="text-[10px] text-slate-500 font-semibold bg-white/5 border border-white/5 px-2.5 py-1 rounded-full">
              Drag & Drop cards to edit status
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {columns.map((col) => {
              const colProjects = filteredProjects.filter(p => p.status === col.status);
              const isOver = draggedOverCol === col.status;

              return (
                <div
                  key={col.status}
                  onDragOver={(e) => handleDragOver(e, col.status)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, col.status)}
                  className={`kanban-column flex flex-col p-3 rounded-2xl border transition-all ${
                    isOver 
                      ? 'bg-slate-900/60 border-[#6C5CE7] border-dashed shadow-2xl scale-[1.01]' 
                      : 'bg-slate-950/20 border-white/5'
                  }`}
                >
                  {/* Column Header */}
                  <div className={`pb-3 mb-3 border-t-2 ${col.color} flex items-center justify-between`}>
                    <span className="text-xs font-bold text-slate-200 mt-2">{col.title}</span>
                    <span className="text-[10px] bg-slate-900 border border-white/5 px-2 py-0.5 mt-2 rounded-full font-bold text-slate-400">
                      {colProjects.length}
                    </span>
                  </div>

                  {/* Cards container */}
                  <div className="flex-1 space-y-3 overflow-y-auto max-h-[500px] pr-1">
                    {colProjects.length === 0 ? (
                      <div className="h-28 rounded-xl border border-dashed border-white/5 flex items-center justify-center text-center p-4">
                        <span className="text-[10px] text-slate-600">Drag items here</span>
                      </div>
                    ) : (
                      colProjects.map((project) => {
                        const client = clients.find(c => c.id === project.client_id);
                        
                        return (
                          <div
                            key={project.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, project.id)}
                            className="bg-[#111A2E]/85 border border-white/5 rounded-xl p-4 shadow-sm hover:border-[#6C5CE7]/30 hover:shadow-md cursor-grab active:cursor-grabbing text-left transition-all relative group overflow-hidden"
                          >
                            <Link href={`/dashboard/projects`} className="block">
                              <h4 className="text-xs font-bold text-white group-hover:text-accent transition-colors line-clamp-1 pr-4">
                                {project.title}
                              </h4>
                              <p className="text-[10px] text-slate-500 mt-1 truncate">
                                {client ? client.name : 'Unknown Client'}
                              </p>
                              
                              <div className="flex items-center justify-between mt-4 border-t border-white/5 pt-2.5">
                                <span className="text-xs font-black text-slate-200">
                                  ${Number(project.price).toLocaleString()}
                                </span>
                                <span className="text-[9px] text-slate-500 flex items-center gap-1 font-semibold">
                                  <CalendarIcon className="h-3 w-3 shrink-0 text-slate-600" />
                                  {project.due_date}
                                </span>
                              </div>
                            </Link>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity Feed (1/4 width) */}
        <div className="xl:col-span-1 space-y-6">
          <h3 className="text-base font-bold text-white tracking-wide">Recent Activity</h3>
          
          <div className="glass-card rounded-2xl p-5 border border-white/5 space-y-5 max-h-[570px] overflow-y-auto">
            {activities.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No recent actions recorded.</p>
            ) : (
              activities.map((act) => {
                let badgeColor = 'bg-primary/20 text-primary';
                if (act.type === 'payment_received') badgeColor = 'bg-success/20 text-success';
                if (act.type === 'project_completed') badgeColor = 'bg-accent/20 text-accent';
                if (act.type === 'status_updated') badgeColor = 'bg-warning/20 text-warning';

                return (
                  <div key={act.id} className="text-left border-b border-white/5 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${badgeColor}`}>
                        {act.type.replace('_', ' ')}
                      </span>
                      <span className="text-[9px] text-slate-600 ml-auto">
                        {new Date(act.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-200 mt-2">{act.title}</p>
                    <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{act.description}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* ====================================================================
          MODALS
         ==================================================================== */}

      {/* Add Project Modal */}
      <AnimatePresence>
        {showAddProject && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-lg rounded-2xl p-6 border border-white/10"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white">Create New Video Project</h3>
                <button 
                  onClick={() => setShowAddProject(false)}
                  className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleAddProjectSubmit} className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Project Title (Video Name) *</label>
                  <input
                    type="text"
                    required
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder="e.g. Cinematic Promo for Nike"
                    className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Client *</label>
                    <select
                      required
                      value={projClient}
                      onChange={(e) => setProjClient(e.target.value)}
                      className="w-full bg-[#111A2E] border border-white/10 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-primary"
                    >
                      <option value="">Select a Client</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.company_name})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Price ($) *</label>
                    <input
                      type="number"
                      required
                      value={projPrice}
                      onChange={(e) => setProjPrice(e.target.value)}
                      placeholder="e.g. 1500"
                      className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Due Date *</label>
                    <input
                      type="date"
                      required
                      value={projDueDate}
                      onChange={(e) => setProjDueDate(e.target.value)}
                      className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Initial Status</label>
                    <select
                      value={projStatus}
                      onChange={(e) => setProjStatus(e.target.value as any)}
                      className="w-full bg-[#111A2E] border border-white/10 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-primary"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Project Description</label>
                  <textarea
                    rows={3}
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    placeholder="Enter project specifications, color grading requests, format options..."
                    className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={projLoading}
                  className="w-full py-3 bg-gradient-accent text-white font-bold rounded-lg text-sm hover:shadow-lg transition-all cursor-pointer flex justify-center items-center"
                >
                  {projLoading ? (
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Create Project'
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Client Modal */}
      <AnimatePresence>
        {showAddClient && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-md rounded-2xl p-6 border border-white/10"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white">Add New Client</h3>
                <button 
                  onClick={() => setShowAddClient(false)}
                  className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleAddClientSubmit} className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Sarah Jenkins"
                    className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="sarah@company.com"
                    className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Company Name</label>
                    <input
                      type="text"
                      value={clientCompany}
                      onChange={(e) => setClientCompany(e.target.value)}
                      placeholder="e.g. Apex Media Corp"
                      className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={clientLoading}
                  className="w-full py-3 bg-gradient-accent text-white font-bold rounded-lg text-sm hover:shadow-lg transition-all cursor-pointer flex justify-center items-center"
                >
                  {clientLoading ? (
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Add Client'
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
