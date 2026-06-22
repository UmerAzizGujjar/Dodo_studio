'use client';

import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { projectService, clientService, paymentService } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '@/lib/currency';
import { 
  Video, Users, DollarSign, Calendar as CalendarIcon, Clock, 
  Trash2, Edit3, X, Check, FileText, ChevronRight, Filter, AlertCircle 
} from 'lucide-react';

export default function ProjectsPage() {
  const { clients, projects, payments, refreshData, addNotification, searchQuery } = useDashboard();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  
  // Status filter state
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_progress' | 'review' | 'done'>('all');
  
  // Modals / Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Edit Project Form State
  const [editTitle, setEditTitle] = useState('');
  const [editClient, setEditClient] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editStatus, setEditStatus] = useState<'pending' | 'in_progress' | 'review' | 'done'>('pending');
  const [editDesc, setEditDesc] = useState('');

  // Selected project details
  const selectedProject = projects.find(p => p.id === selectedProjectId) || null;
  const selectedClient = selectedProject ? clients.find(c => c.id === selectedProject.client_id) : null;
  const selectedPayment = selectedProject ? payments.find(pay => pay.project_id === selectedProject.id) : null;

  // Filter projects by status + search query
  const filteredProjects = projects.filter(p => {
    // Status filter
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    
    // Global search query
    const client = clients.find(c => c.id === p.client_id);
    const searchString = `${p.title} ${client?.name || ''} ${p.due_date} ${p.price}`.toLowerCase();
    const globalSearch = searchQuery.toLowerCase();
    
    return searchString.includes(globalSearch);
  });

  // Edit Project Trigger
  const startEditing = () => {
    if (!selectedProject) return;
    setEditTitle(selectedProject.title);
    setEditClient(selectedProject.client_id);
    setEditPrice(String(selectedProject.price));
    setEditDueDate(selectedProject.due_date);
    setEditStatus(selectedProject.status);
    setEditDesc(selectedProject.description || '');
    setIsEditing(true);
  };

  // Save Project Edits
  const handleEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !editTitle || !editClient || !editPrice || !editDueDate) return;
    setLoading(true);
    try {
      await projectService.update(selectedProjectId, {
        title: editTitle,
        client_id: editClient,
        price: Number(editPrice),
        due_date: editDueDate,
        status: editStatus,
        description: editDesc
      });
      addNotification('Project Updated', 'Changes saved successfully', 'success');
      setIsEditing(false);
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Update Failed', 'Could not save project changes', 'danger');
    } finally {
      setLoading(false);
    }
  };

  // Toggle Project Status from dropdown instantly
  const handleStatusDropdownChange = async (targetStatus: 'pending' | 'in_progress' | 'review' | 'done') => {
    if (!selectedProjectId) return;
    try {
      await projectService.update(selectedProjectId, { status: targetStatus });
      addNotification('Status Updated', `Moved project to "${targetStatus}"`, 'info');
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Update Failed', 'Could not change status', 'danger');
    }
  };

  // Toggle Payment Status Quickly
  const handleTogglePayment = async () => {
    if (!selectedPayment) return;
    const targetStatus = selectedPayment.status === 'paid' ? 'unpaid' : 'paid';
    try {
      await paymentService.updateStatus(selectedPayment.id, targetStatus);
      addNotification('Payment Status Updated', `Payment marked as ${targetStatus}`, 'success');
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Action Failed', 'Could not modify payment invoice', 'danger');
    }
  };

  // Delete Project
  const handleDeleteProject = async () => {
    if (!selectedProjectId || !confirm('Are you sure you want to delete this project? This will remove all associated payment invoicing data.')) return;
    try {
      await projectService.delete(selectedProjectId);
      addNotification('Project Deleted', 'Project removed from workspace', 'warning');
      setSelectedProjectId(null);
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Deletion Failed', 'Could not remove project', 'danger');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-300">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white tracking-wide">Video Editing Projects</h2>
        <p className="text-slate-400 text-xs mt-1">Track schedules, edit workflow statuses, and oversee payments</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-white/5 pb-3 overflow-x-auto">
        {(['all', 'pending', 'in_progress', 'review', 'done'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              statusFilter === status
                ? 'bg-gradient-accent text-white shadow-md'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {status.toUpperCase().replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Projects List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass-card rounded-2xl p-4 border border-white/5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Project list ({filteredProjects.length})</h3>
            
            <div className="space-y-2.5 overflow-y-auto max-h-[580px] pr-1">
              {filteredProjects.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">No projects found.</div>
              ) : (
                filteredProjects.map((project) => {
                  const client = clients.find(c => c.id === project.client_id);
                  const isSelected = selectedProjectId === project.id;
                  
                  let statusColor = 'bg-amber-400/10 text-amber-400 border-amber-400/20';
                  if (project.status === 'in_progress') statusColor = 'bg-primary/10 text-primary border-primary/20';
                  if (project.status === 'review') statusColor = 'bg-accent/10 text-accent border-accent/20';
                  if (project.status === 'done') statusColor = 'bg-success/10 text-success border-success/20';

                  return (
                    <motion.div
                      key={project.id}
                      onClick={() => { setSelectedProjectId(project.id); setIsEditing(false); }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer text-left relative overflow-hidden group ${
                        isSelected 
                          ? 'bg-[#1A263E] border-[#6C5CE7] shadow-lg' 
                          : 'bg-[#111A2E]/60 border-white/5 hover:bg-[#1A263E]/45 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-white group-hover:text-accent transition-colors truncate">
                            {project.title}
                          </h4>
                          <p className="text-[10px] text-slate-500 mt-0.5 truncate font-semibold">
                            {client ? client.name : 'Unknown Client'}
                          </p>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded border shrink-0 uppercase ${statusColor}`}>
                          {project.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-4 border-t border-white/5 pt-2.5 text-[10px] font-bold text-slate-400">
                        <span className="text-white">{formatCurrency(project.price)}</span>
                        <span className="text-slate-500 flex items-center gap-1 font-semibold">
                          <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                          Due: {project.due_date}
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Detailed Project Panel */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {!selectedProject ? (
              <div className="glass-panel rounded-2xl p-12 text-center border border-white/5 h-[400px] flex flex-col justify-center items-center">
                <Video className="h-12 w-12 text-slate-700 mb-4 stroke-1 animate-pulse" />
                <h4 className="text-sm font-bold text-white">Select a Project</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  Click a video project card from the workspace index on the left to edit description settings, inspect due dates, update statuses, or alter invoices.
                </p>
              </div>
            ) : (
              <motion.div
                key={selectedProject.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="glass-panel rounded-2xl p-6 border border-white/10 space-y-6 text-left"
              >
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-white/5 pb-5">
                  <div>
                    <h3 className="text-lg font-bold text-white leading-tight">{selectedProject.title}</h3>
                    <p className="text-xs text-accent font-semibold flex items-center gap-1 mt-1">
                      <Users className="h-3.5 w-3.5" />
                      Client: {selectedClient ? `${selectedClient.name} (${selectedClient.company_name || 'Individual'})` : 'Unknown Client'}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={startEditing}
                      className="flex items-center gap-1.5 px-3 py-2 border border-white/10 hover:bg-white/5 rounded-lg text-xs text-slate-300 font-bold transition-all cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-primary" />
                      <span>Edit Job</span>
                    </button>
                    <button
                      onClick={handleDeleteProject}
                      className="flex items-center gap-1.5 px-3 py-2 border border-danger/10 hover:bg-danger/10 rounded-lg text-xs text-danger font-bold transition-all cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {/* Edit Form vs Details Panel */}
                {isEditing ? (
                  <form onSubmit={handleEditProject} className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-accent mb-3">Edit Video details</h4>
                    
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Project Title</label>
                      <input
                        type="text"
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full glass-input px-3 py-2 rounded-lg text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Client Assignee</label>
                        <select
                          required
                          value={editClient}
                          onChange={(e) => setEditClient(e.target.value)}
                          className="w-full bg-[#111A2E] border border-white/10 text-white px-3 py-2 rounded-lg text-xs focus:outline-none"
                        >
                          {clients.map(c => (
                            <option key={c.id} value={c.id}>{c.name} ({c.company_name})</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Price (PKR)</label>
                        <input
                          type="number"
                          required
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-full glass-input px-3 py-2 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Due Date</label>
                        <input
                          type="date"
                          required
                          value={editDueDate}
                          onChange={(e) => setEditDueDate(e.target.value)}
                          className="w-full glass-input px-3 py-2 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Workflow Status</label>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as any)}
                          className="w-full bg-[#111A2E] border border-white/10 text-white px-3 py-2 rounded-lg text-xs focus:outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="review">Review</option>
                          <option value="done">Done</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Description / Project Files</label>
                      <textarea
                        rows={4}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full glass-input px-3 py-2 rounded-lg text-xs"
                      />
                    </div>

                    <div className="flex gap-2.5 justify-end mt-4">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-3 py-1.5 border border-white/10 rounded-lg text-xs text-slate-300 font-bold hover:bg-white/5 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-1.5 bg-gradient-accent text-white font-bold rounded-lg text-xs hover:shadow-lg cursor-pointer flex items-center gap-1.5"
                      >
                        {loading ? 'Saving...' : <><Check className="h-3.5 w-3.5" /> Save Changes</>}
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Info Summary */
                  <div className="space-y-6">
                    {/* Status widgets */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-[#111A2E]/30 p-4 rounded-xl border border-white/5 text-xs font-semibold">
                      
                      {/* Workflow Status Dropdown Selector */}
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Workflow Status</p>
                        <select
                          value={selectedProject.status}
                          onChange={(e) => handleStatusDropdownChange(e.target.value as any)}
                          className="bg-[#111A2E] border border-white/10 text-white px-3 py-1.5 rounded-lg text-xs focus:outline-none focus:border-accent w-full"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="review">Review</option>
                          <option value="done">Done</option>
                        </select>
                      </div>

                      {/* Financial Price info */}
                      <div className="flex flex-col justify-center">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Project Value</p>
                        <p className="text-white text-base font-black mt-1.5 flex items-center">
                          <DollarSign className="h-4 w-4 text-slate-500" />
                          {formatCurrency(selectedProject.price)}
                        </p>
                      </div>

                      {/* Payment Status Check */}
                      <div className="flex flex-col justify-center">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Invoice State</p>
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] font-bold px-2 py-1 rounded-full uppercase ${
                            selectedPayment?.status === 'paid' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger animate-pulse'
                          }`}>
                            {selectedPayment ? selectedPayment.status : 'unpaid'}
                          </span>
                          {selectedPayment && (
                            <button
                              onClick={handleTogglePayment}
                              className="text-[9px] text-accent hover:underline font-bold"
                            >
                              {selectedPayment.status === 'paid' ? 'Mark Unpaid' : 'Mark Paid'}
                            </button>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Deadline & Created info */}
                    <div className="grid grid-cols-2 gap-6 text-xs border-b border-white/5 pb-4">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Delivery Due Date</p>
                        <p className="text-white font-bold mt-1 flex items-center gap-1.5">
                          <CalendarIcon className="h-4 w-4 text-slate-500" />
                          {selectedProject.due_date}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Date Initiated</p>
                        <p className="text-slate-400 font-bold mt-1 flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-slate-500" />
                          {new Date(selectedProject.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Description details */}
                    <div className="space-y-2">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="h-4 w-4" />
                        Project Specifications & Editing Notes
                      </p>
                      <div className="bg-[#111A2E]/45 p-4 border border-white/5 rounded-xl">
                        <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {selectedProject.description || 'No project notes or documentation registered.'}
                        </p>
                      </div>
                    </div>

                  </div>
                )}

              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
