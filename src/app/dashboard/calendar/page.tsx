'use client';

import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { 
  ChevronLeft, ChevronRight, Video, Calendar as CalendarIcon, 
  Clock, CheckCircle, AlertCircle, Plus 
} from 'lucide-react';
import Link from 'next/link';

export default function CalendarPage() {
  const { projects, clients } = useDashboard();
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Get number of days in the month
  const getDaysInMonth = (y: number, m: number) => {
    return new Date(y, m + 1, 0).getDate();
  };

  // Get first day of the month as day of the week (0-6)
  const getFirstDayOfMonth = (y: number, m: number) => {
    return new Date(y, m, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  // Generate calendar days grid array
  const calendarCells = [];
  
  // Fill leading empty squares (from previous month)
  for (let i = 0; i < firstDay; i++) {
    calendarCells.push(null);
  }

  // Fill current month days
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(new Date(year, month, d));
  }

  // Navigate Months
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Filter projects by date
  const getProjectsForDate = (date: Date) => {
    const compareStr = date.toISOString().split('T')[0];
    return projects.filter(p => p.due_date === compareStr);
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-wide">Project Schedule Calendar</h2>
          <p className="text-slate-400 text-xs mt-1">Review video delivery timelines and target deadlines in a monthly view</p>
        </div>
        
        {/* Navigation buttons */}
        <div className="flex items-center gap-3 bg-slate-950/40 p-1 rounded-xl border border-white/5 w-fit self-start">
          <button
            onClick={prevMonth}
            className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-bold text-white px-2">
            {monthNames[month]} {year}
          </span>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Grid container */}
      <div className="glass-card rounded-2xl border border-white/5 p-4 overflow-hidden">
        {/* Days of Week label */}
        <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/5 pb-3">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-2 mt-3 min-h-[480px]">
          {calendarCells.map((date, idx) => {
            if (!date) {
              return (
                <div 
                  key={`empty-${idx}`} 
                  className="bg-slate-950/5 border border-transparent rounded-xl min-h-[90px] opacity-20"
                />
              );
            }

            const dayProjects = getProjectsForDate(date);
            const isToday = new Date().toDateString() === date.toDateString();

            return (
              <div
                key={date.toISOString()}
                className={`bg-[#111A2E]/35 border rounded-xl p-2.5 min-h-[90px] text-left flex flex-col justify-between transition-all ${
                  isToday 
                    ? 'border-accent bg-accent/5' 
                    : 'border-white/5 hover:border-white/10 hover:bg-white/5'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-bold ${isToday ? 'text-accent' : 'text-slate-400'}`}>
                    {date.getDate()}
                  </span>
                  {isToday && (
                    <span className="text-[7px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-accent/20 text-accent">
                      Today
                    </span>
                  )}
                </div>

                {/* Deadlines lists */}
                <div className="flex-1 mt-2 space-y-1.5 overflow-y-auto max-h-[70px] pr-0.5">
                  {dayProjects.map(proj => {
                    const client = clients.find(c => c.id === proj.client_id);
                    let badgeColor = 'bg-amber-400/10 text-amber-400 border-amber-400/25';
                    if (proj.status === 'in_progress') badgeColor = 'bg-primary/20 text-primary border-primary/25';
                    if (proj.status === 'review') badgeColor = 'bg-accent/20 text-accent border-accent/25';
                    if (proj.status === 'done') badgeColor = 'bg-success/20 text-success border-success/25';

                    return (
                      <Link
                        key={proj.id}
                        href="/dashboard/projects"
                        className={`block text-[9px] p-1.5 rounded-lg border font-bold truncate leading-tight ${badgeColor} hover:scale-[1.02] transition-transform`}
                        title={`${proj.title} - ${client?.name || ''}`}
                      >
                        {proj.title}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
