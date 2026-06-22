'use client';

import React, { useState, useRef } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { 
  BrainCircuit, Send, Sparkles, FileText, Download, 
  HelpCircle, MessageSquare, AlertTriangle, ArrowRight, User 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function AiInsightsPage() {
  const { clients, projects, payments, geminiKey, addNotification } = useDashboard();
  
  // AI report state
  const [report, setReport] = useState<string | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [isDemoReport, setIsDemoReport] = useState(false);

  // Chatbot state
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [isDemoChat, setIsDemoChat] = useState(false);

  const reportRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Trigger automated report generation
  const handleGenerateReport = async () => {
    setReportLoading(true);
    setReport(null);
    try {
      const res = await fetch('/api/stats', { method: 'GET' }); // Dummy call or just fetch details
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clients,
          projects,
          payments,
          type: 'report',
          apiKey: geminiKey
        })
      });
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setReport(data.result);
      setIsDemoReport(!!data.demo);
      addNotification('Report Generated', 'Business analytics report ready.', 'success');
    } catch (err: any) {
      console.error(err);
      addNotification('AI Error', err?.message || 'Could not connect to Gemini API', 'danger');
    } finally {
      setReportLoading(false);
    }
  };

  // Export report as PDF
  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    addNotification('Generating PDF', 'Compiling PDF report, please wait...', 'info');
    
    try {
      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#111A2E',
        useCORS: true
      });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 page width in mm
      const pageHeight = 295; // A4 page height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`dodo-business-report-${new Date().toISOString().split('T')[0]}.pdf`);
      addNotification('PDF Downloaded', 'Your business report PDF has been downloaded.', 'success');
    } catch (e) {
      console.error('PDF export error:', e);
      addNotification('PDF Export Failed', 'Could not export PDF', 'danger');
    }
  };

  // Submit chat query
  const handleSendChat = async (inputMsg: string) => {
    if (!inputMsg.trim() || chatLoading) return;
    
    const userMsg: ChatMessage = { role: 'user', content: inputMsg };
    setChat(prev => [...prev, userMsg]);
    setMessage('');
    setChatLoading(true);
    
    // Scroll to bottom
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clients,
          projects,
          payments,
          message: inputMsg,
          chatHistory: chat,
          apiKey: geminiKey
        })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setChat(prev => [...prev, { role: 'assistant', content: data.result }]);
      setIsDemoChat(!!data.demo);
    } catch (err: any) {
      console.error(err);
      setChat(prev => [...prev, { role: 'assistant', content: 'Connection Error: Unable to query Gemini. Please check your API key.' }]);
    } finally {
      setChatLoading(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-300">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white tracking-wide">Gemini AI Workspace Insights</h2>
        <p className="text-slate-400 text-xs mt-1">Leverage Google Gemini to analyze pricing, audit queues, and discuss agency strategy</p>
      </div>

      {/* Main Split Layout: Report on left, Chat on right */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
        
        {/* Left Pane: Automated Reports */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="h-4.5 w-4.5 text-primary" />
              Automated Business Report
            </h3>
            {report && (
              <button
                onClick={handleExportPDF}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A263E] border border-white/10 hover:border-accent rounded-lg text-[10px] text-slate-300 font-bold transition-all cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export PDF</span>
              </button>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6 border border-white/5 min-h-[460px] flex flex-col justify-between text-left relative overflow-hidden">
            {reportLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-20 gap-4">
                <div className="h-10 w-10 border-2 border-primary border-t-accent rounded-full animate-spin" />
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider animate-pulse">
                  Gemini is auditing your metrics...
                </p>
              </div>
            ) : report ? (
              /* Display Generated Report */
              <div className="flex-1 space-y-4">
                {isDemoReport && (
                  <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-2.5 text-[10px] text-slate-300 leading-normal mb-2 font-semibold">
                    <AlertTriangle className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                    <div>
                      Running in <span className="font-bold text-accent">Demo Simulation Mode</span>. Configure your Gemini key in settings to unlock live custom AI diagnostics.
                    </div>
                  </div>
                )}
                
                <div 
                  id="ai-report-content" 
                  ref={reportRef} 
                  className="prose prose-invert prose-xs text-xs font-semibold text-slate-300 max-h-[440px] overflow-y-auto pr-2 space-y-4"
                >
                  {/* Manually render basic markdown headings/lists cleanly to avoid extra library dependencies */}
                  {report.split('\n').map((line, idx) => {
                    if (line.startsWith('## ')) {
                      return <h2 key={idx} className="text-sm font-black text-white border-b border-white/5 pb-2 pt-4">{line.replace('## ', '')}</h2>;
                    }
                    if (line.startsWith('### ')) {
                      return <h3 key={idx} className="text-xs font-bold text-accent pt-3">{line.replace('### ', '')}</h3>;
                    }
                    if (line.startsWith('* ')) {
                      return (
                        <div key={idx} className="flex gap-2 pl-2">
                          <span className="text-primary">•</span>
                          {/* Crude bold matcher */}
                          <span dangerouslySetInnerHTML={{ __html: line.replace('* ', '').replace(/\*\*(.*?)\*\*/g, '<b class="text-white">$1</b>') }} />
                        </div>
                      );
                    }
                    if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ') || line.startsWith('4. ')) {
                      return (
                        <div key={idx} className="flex gap-2 pl-2">
                          <span className="text-accent font-mono">{line.charAt(0)}.</span>
                          <span dangerouslySetInnerHTML={{ __html: line.substring(3).replace(/\*\*(.*?)\*\*/g, '<b class="text-white">$1</b>') }} />
                        </div>
                      );
                    }
                    return <p key={idx} className="leading-relaxed" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<b class="text-white">$1</b>') }} />;
                  })}
                </div>
              </div>
            ) : (
              /* Prompt button */
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                <BrainCircuit className="h-14 w-14 text-slate-700 mb-6 animate-pulse" />
                <h4 className="text-sm font-bold text-white">No Report Generated Yet</h4>
                <p className="text-xs text-slate-500 mt-2 max-w-sm leading-relaxed mb-8">
                  Click the button below to trigger the AI report. Gemini will inspect your clients directory, project backlogs, and transaction history to produce tactical suggestions.
                </p>
                <button
                  onClick={handleGenerateReport}
                  className="px-6 py-3 bg-gradient-accent text-white font-extrabold rounded-xl text-xs hover:shadow-lg hover:shadow-primary/20 hover:scale-[1.02] transition-all cursor-pointer flex items-center gap-2"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Generate AI Audit Report</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: AI Chat Box */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2 text-left">
            <MessageSquare className="h-4.5 w-4.5 text-accent" />
            AI Chat Advisor
          </h3>

          <div className="glass-card rounded-2xl p-4 border border-white/5 min-h-[460px] flex flex-col justify-between text-left">
            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto max-h-[340px] mb-4 space-y-4 pr-1">
              {chat.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500">
                  <HelpCircle className="h-10 w-10 text-slate-700 mb-3" />
                  <p className="text-xs font-bold text-slate-400">Ask your Business Consultant</p>
                  <p className="text-[10px] text-slate-500 max-w-xs mt-1 leading-normal">
                    Query topics like rate increases, invoice collection improvements, or pipeline optimizations.
                  </p>
                  
                  {/* Template query chips */}
                  <div className="flex flex-wrap gap-2 justify-center mt-6 max-w-sm">
                    {[
                      'How can I increase editing prices?',
                      'Identify workflow bottlenecks',
                      'Suggestions for invoice delays'
                    ].map(q => (
                      <button
                        key={q}
                        onClick={() => handleSendChat(q)}
                        disabled={chatLoading}
                        className="text-[9px] px-3 py-1.5 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 text-slate-300 font-bold transition-all cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                chat.map((msg, idx) => (
                  <div 
                    key={idx}
                    className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    {/* Icon */}
                    <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                      msg.role === 'user' ? 'bg-primary text-white' : 'bg-accent/15 text-accent'
                    }`}>
                      {msg.role === 'user' ? <User className="h-3.5 w-3.5" /> : <BrainCircuit className="h-3.5 w-3.5" />}
                    </div>
                    
                    {/* Bubble */}
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed font-semibold ${
                      msg.role === 'user' 
                        ? 'bg-gradient-accent text-white rounded-tr-none' 
                        : 'bg-[#1A263E]/80 border border-white/5 text-slate-300 rounded-tl-none'
                    }`}>
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))
              )}

              {/* Chat loading bubble */}
              {chatLoading && (
                <div className="flex gap-3 max-w-[85%]">
                  <div className="h-7 w-7 rounded-full bg-accent/15 flex items-center justify-center text-accent">
                    <BrainCircuit className="h-3.5 w-3.5" />
                  </div>
                  <div className="p-3 rounded-2xl rounded-tl-none bg-[#1A263E]/80 border border-white/5 flex items-center gap-1.5 py-4">
                    <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" />
                    <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input form */}
            <div className="border-t border-white/5 pt-3">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendChat(message); }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={chatLoading}
                  placeholder="Ask a business query (e.g. Rate plans)..."
                  className="flex-1 glass-input px-3.5 py-2.5 rounded-xl text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!message.trim() || chatLoading}
                  className="p-2.5 bg-gradient-accent disabled:opacity-40 text-white rounded-xl hover:shadow-lg transition-all cursor-pointer shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
