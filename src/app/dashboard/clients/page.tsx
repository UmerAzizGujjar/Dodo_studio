'use client';

import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { clientService, projectService } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Mail, Phone, Building, Briefcase, DollarSign, Plus, 
  Trash2, Edit3, X, Check, Power, Video, Search, ChevronRight 
} from 'lucide-react';

export default function ClientsPage() {
  const { clients, projects, refreshData, addNotification, searchQuery } = useDashboard();
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  
  // Modals / Edit states
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // New Client Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');

  // Edit Client Form State
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editStatus, setEditStatus] = useState<'active' | 'inactive'>('active');

  const [loading, setLoading] = useState(false);

  // Retrieve selected client
  const selectedClient = clients.find(c => c.id === selectedClientId) || null;

  // Filter clients based on search query
  const filteredClients = clients.filter(c => {
    const searchString = `${c.name} ${c.company_name} ${c.email}`.toLowerCase();
    const globalSearch = searchQuery.toLowerCase();
    return searchString.includes(globalSearch);
  });

  // Helper metrics for a client
  const getClientMetrics = (clientId: string) => {
    const clientProjects = projects.filter(p => p.client_id === clientId);
    const completedProjects = clientProjects.filter(p => p.status === 'done');
    const totalEarnings = completedProjects.reduce((sum, p) => sum + Number(p.price), 0);
    return {
      projectCount: clientProjects.length,
      earnings: totalEarnings
    };
  };

  // Add Client
  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    setLoading(true);
    try {
      const newClient = await clientService.create({
        name,
        email,
        phone,
        company_name: company,
        status: 'active'
      });
      addNotification('Client Added', `"${name}" has been registered`, 'success');
      setShowAddModal(false);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setSelectedClientId(newClient.id);
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Save Failed', 'Could not create client record', 'danger');
    } finally {
      setLoading(false);
    }
  };

  // Edit Client Toggle
  const startEditing = () => {
    if (!selectedClient) return;
    setEditName(selectedClient.name);
    setEditEmail(selectedClient.email);
    setEditPhone(selectedClient.phone || '');
    setEditCompany(selectedClient.company_name || '');
    setEditStatus(selectedClient.status);
    setIsEditing(true);
  };

  // Edit Client Submit
  const handleEditClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId) return;
    setLoading(true);
    try {
      await clientService.update(selectedClientId, {
        name: editName,
        email: editEmail,
        phone: editPhone,
        company_name: editCompany,
        status: editStatus
      });
      addNotification('Client Updated', 'Changes saved successfully', 'success');
      setIsEditing(false);
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Update Failed', 'Could not save modifications', 'danger');
    } finally {
      setLoading(false);
    }
  };

  // Toggle Client Status Quickly
  const toggleClientStatus = async () => {
    if (!selectedClient) return;
    const targetStatus = selectedClient.status === 'active' ? 'inactive' : 'active';
    try {
      await clientService.update(selectedClient.id, { status: targetStatus });
      addNotification('Status Changed', `Client marked as ${targetStatus}`, 'info');
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Action Failed', 'Could not update client status', 'danger');
    }
  };

  // Delete Client
  const handleDeleteClient = async () => {
    if (!selectedClientId || !confirm('Are you sure you want to delete this client? This will delete all associated projects and payments.')) return;
    try {
      await clientService.delete(selectedClientId);
      addNotification('Client Deleted', 'Client profile and records removed', 'warning');
      setSelectedClientId(null);
      refreshData();
    } catch (err) {
      console.error(err);
      addNotification('Deletion Failed', 'Could not delete client', 'danger');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-300">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white tracking-wide">Client CRM Directory</h2>
          <p className="text-slate-400 text-xs mt-1">Manage client records, review project history, and track earnings</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-accent text-white font-bold rounded-lg text-xs hover:shadow-lg transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Register New Client</span>
        </button>
      </div>

      {/* Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Client List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass-card rounded-2xl p-4 border border-white/5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">All Clients ({filteredClients.length})</h3>
            
            <div className="space-y-2.5 overflow-y-auto max-h-[580px] pr-1">
              {filteredClients.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">No clients matching search found.</div>
              ) : (
                filteredClients.map((client) => {
                  const { projectCount, earnings } = getClientMetrics(client.id);
                  const isSelected = selectedClientId === client.id;
                  
                  return (
                    <motion.div
                      key={client.id}
                      onClick={() => { setSelectedClientId(client.id); setIsEditing(false); }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer text-left relative overflow-hidden group ${
                        isSelected 
                          ? 'bg-[#1A263E] border-[#6C5CE7] shadow-lg' 
                          : 'bg-[#111A2E]/60 border-white/5 hover:bg-[#1A263E]/45 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-white group-hover:text-accent transition-colors leading-snug">
                            {client.name}
                          </h4>
                          <p className="text-[10px] text-slate-500 mt-0.5 truncate flex items-center gap-1 font-semibold">
                            <Building className="h-3 w-3 shrink-0 text-slate-600" />
                            {client.company_name || 'Individual'}
                          </p>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          client.status === 'active' ? 'bg-success/15 text-success' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {client.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-4 border-t border-white/5 pt-2.5 text-[10px] font-bold text-slate-400">
                        <div>
                          <p className="text-slate-500 uppercase text-[8px] tracking-wider">Projects</p>
                          <p className="text-white mt-0.5">{projectCount} editing files</p>
                        </div>
                        <div>
                          <p className="text-slate-500 uppercase text-[8px] tracking-wider">Earnings</p>
                          <p className="text-success mt-0.5">${earnings.toLocaleString()}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Client Details Panel */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {!selectedClient ? (
              <div className="glass-panel rounded-2xl p-12 text-center border border-white/5 h-[400px] flex flex-col justify-center items-center">
                <Users className="h-12 w-12 text-slate-700 mb-4 stroke-1 animate-pulse" />
                <h4 className="text-sm font-bold text-white">Select a Client</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  Click a client card from the directory list on the left to review metrics, contact details, project histories, and make changes.
                </p>
              </div>
            ) : (
              <motion.div
                key={selectedClient.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="glass-panel rounded-2xl p-6 border border-white/10 space-y-6 text-left"
              >
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-white/5 pb-5">
                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedClient.name}</h3>
                    <p className="text-xs text-[#00D2FF] font-semibold flex items-center gap-1.5 mt-1">
                      <Building className="h-3.5 w-3.5" />
                      {selectedClient.company_name || 'No Company Registered'}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={toggleClientStatus}
                      className="p-2 border border-white/10 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Toggle Active/Inactive"
                    >
                      <Power className="h-4 w-4" />
                    </button>
                    <button
                      onClick={startEditing}
                      className="flex items-center gap-1.5 px-3 py-2 border border-white/10 hover:bg-white/5 rounded-lg text-xs text-slate-300 font-bold transition-all cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-primary" />
                      <span>Edit Details</span>
                    </button>
                    <button
                      onClick={handleDeleteClient}
                      className="flex items-center gap-1.5 px-3 py-2 border border-danger/10 hover:bg-danger/10 rounded-lg text-xs text-danger font-bold transition-all cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {/* Edit Form / Details Display */}
                {isEditing ? (
                  <form onSubmit={handleEditClient} className="space-y-4 border-b border-white/5 pb-6">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-accent">Modify Details</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full glass-input px-3 py-2 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Company Name</label>
                        <input
                          type="text"
                          value={editCompany}
                          onChange={(e) => setEditCompany(e.target.value)}
                          className="w-full glass-input px-3 py-2 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Email Address</label>
                        <input
                          type="email"
                          required
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full glass-input px-3 py-2 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Phone Number</label>
                        <input
                          type="text"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full glass-input px-3 py-2 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Relationship Status</label>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as any)}
                          className="w-full bg-[#111A2E] border border-white/10 text-white px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-primary"
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-2.5 justify-end">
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-[#111A2E]/30 p-4 rounded-xl border border-white/5 text-xs font-semibold">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-primary/10 rounded-lg text-primary">
                        <Mail className="h-4 w-4" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Email</p>
                        <a href={`mailto:${selectedClient.email}`} className="text-white hover:underline truncate block mt-0.5">{selectedClient.email}</a>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-accent/10 rounded-lg text-accent">
                        <Phone className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Phone</p>
                        <p className="text-white mt-0.5 truncate">{selectedClient.phone || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-warning/10 rounded-lg text-warning">
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Projects</p>
                        <p className="text-white mt-0.5">{projects.filter(p => p.client_id === selectedClient.id).length} jobs</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-success/10 rounded-lg text-success">
                        <DollarSign className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Total Earned</p>
                        <p className="text-success mt-0.5">${getClientMetrics(selectedClient.id).earnings.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Project History */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Project History</h4>
                  
                  <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1">
                    {projects.filter(p => p.client_id === selectedClient.id).length === 0 ? (
                      <p className="text-xs text-slate-500 py-6 text-center border border-dashed border-white/5 rounded-xl">No projects assigned to this client yet.</p>
                    ) : (
                      projects
                        .filter(p => p.client_id === selectedClient.id)
                        .map((project) => {
                          let statusBadge = 'bg-amber-400/10 text-amber-400';
                          if (project.status === 'in_progress') statusBadge = 'bg-primary/20 text-primary';
                          if (project.status === 'review') statusBadge = 'bg-accent/20 text-accent';
                          if (project.status === 'done') statusBadge = 'bg-success/20 text-success';

                          return (
                            <div 
                              key={project.id}
                              className="p-4 rounded-xl border border-white/5 bg-[#111A2E]/45 hover:border-white/10 transition-colors flex items-center justify-between gap-4 text-left"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="p-2 bg-slate-900 border border-white/5 rounded-lg shrink-0 text-slate-400">
                                  <Video className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-white truncate">{project.title}</p>
                                  <p className="text-[10px] text-slate-500 truncate mt-0.5">Due: {project.due_date}</p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${statusBadge}`}>
                                  {project.status.replace('_', ' ')}
                                </span>
                                <span className="text-xs font-black text-slate-200">
                                  ${Number(project.price).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Add Client Modal Overlay */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-md rounded-2xl p-6 border border-white/10"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white">Register New Client</h3>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleAddClient} className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sarah Jenkins"
                    className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sarah@company.com"
                    className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Company Name</label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Apex Media Corp"
                      className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-accent text-white font-bold rounded-lg text-sm hover:shadow-lg transition-all cursor-pointer flex justify-center items-center"
                >
                  {loading ? (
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
