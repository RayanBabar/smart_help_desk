"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import TopBar from '@/app/components/TopBar';

export default function StaffDashboardClient({ user, initialTickets }) {
  const router = useRouter();
  const [searchVal, setSearchVal] = useState('');
  const [filterRole, setFilterRole] = useState('all'); // 'all', 'Pending', 'In Progress', 'Resolved'
  const [tickets, setTickets] = useState(initialTickets || []);
  const [toast, setToast] = useState(null);

  const handleSearchChange = (val) => {
    setSearchVal(val);
  };

  // Filter tickets based on tab and search
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(searchVal.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchVal.toLowerCase()) ||
      (ticket.submitter_name && ticket.submitter_name.toLowerCase().includes(searchVal.toLowerCase())) ||
      `#tkt-${ticket.id}`.includes(searchVal.toLowerCase());

    if (filterRole === 'all') return matchesSearch;
    return matchesSearch && ticket.status === filterRole;
  });

  const showToast = (title, msg) => {
    setToast({ title, msg });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, comment: `Status updated inline to ${newStatus}.` }),
      });

      if (res.ok) {
        // Update local state
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t))
        );
        showToast('Status updated', `Ticket status updated to ${newStatus}`);
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update status');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while updating status');
    }
  };

  const formatTimeAgo = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    return `${diffDay}d ago`;
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Bar */}
      <TopBar user={user} searchVal={searchVal} onSearchChange={handleSearchChange} />

      {/* Main Content Canvas */}
      <main className="ml-[240px] mt-16 flex-1 overflow-x-hidden">
        <div className="max-w-6xl mx-auto px-margin-desktop py-xl">
          {/* Page Header & Filters */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-lg">
            <div>
              <h1 className="font-h1 text-h1 text-on-surface">Assigned to Me</h1>
              <p className="font-body-md text-body-md text-on-secondary-container mt-xs">
                Manage and update your active support tickets.
              </p>
            </div>
            {/* Segmented Filter */}
            <div className="flex p-1 bg-surface-container-low rounded-lg border border-border inline-flex">
              {['all', 'Pending', 'In Progress', 'Resolved'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterRole(tab)}
                  className={`px-4 py-1.5 rounded-md font-label-caps text-label-caps border transition-all ${
                    filterRole === tab
                      ? 'bg-surface shadow-sm text-primary border-border'
                      : 'text-on-surface-variant border-transparent hover:bg-surface-container'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Ticket List */}
          <div className="space-y-md">
            {filteredTickets.map((ticket) => {
              const isResolved = ticket.status === 'Resolved';
              const submitterInitials = ticket.submitter_name
                ? ticket.submitter_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                : 'U';

              return (
                <div
                  key={ticket.id}
                  className={`bg-surface p-md rounded-xl border border-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:shadow-sm transition-shadow ${
                    ticket.priority === 'high' ? 'border-l-4 border-l-error' : ''
                  } ${isResolved ? 'opacity-75' : ''}`}
                >
                  <div className="flex items-start gap-4 flex-1 w-full">
                    <div className="w-10 h-10 rounded-full bg-secondary-container text-primary flex items-center justify-center font-bold flex-shrink-0">
                      {submitterInitials}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Link
                          href={`/staff/ticket/${ticket.id}/status`}
                          className={`font-h2 text-h2 text-on-surface leading-tight hover:text-primary hover:underline transition-colors ${
                            isResolved ? 'line-through decoration-outline-variant' : ''
                          }`}
                        >
                          {ticket.title}
                        </Link>
                        {ticket.priority === 'high' && (
                          <span className="bg-error-container text-on-error-container font-label-caps text-label-caps px-2 py-0.5 rounded-full inline-flex items-center border border-error/20">
                            High
                          </span>
                        )}
                        {ticket.priority === 'medium' && (
                          <span className="bg-warning-container text-warning font-label-caps text-label-caps px-2 py-0.5 rounded-full inline-flex items-center border border-warning/20">
                            Medium
                          </span>
                        )}
                        {ticket.priority === 'low' && (
                          <span className="bg-surface-container text-on-surface-variant font-label-caps text-label-caps px-2 py-0.5 rounded-full inline-flex items-center border border-border">
                            Low
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-on-secondary-container font-body-sm text-body-sm">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">person</span>{' '}
                          {ticket.submitter_name}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">folder</span>{' '}
                          {ticket.category}
                        </span>
                        <span className="text-caption font-caption text-outline">
                          {isResolved ? 'Resolved' : 'Submitted'}{' '}
                          {formatTimeAgo(isResolved ? ticket.updated_at : ticket.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t border-border md:border-t-0 pt-4 md:pt-0">
                    {/* Status Badge */}
                    {ticket.status === 'Pending' && (
                      <span className="bg-surface-variant text-on-surface-variant font-label-caps text-label-caps px-2.5 py-1 rounded-full border border-border inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-outline"></span> Pending
                      </span>
                    )}
                    {ticket.status === 'In Progress' && (
                      <span className="bg-primary-fixed text-on-primary-fixed font-label-caps text-label-caps px-2.5 py-1 rounded-full border border-primary/20 inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">sync</span> In Progress
                      </span>
                    )}
                    {ticket.status === 'Resolved' && (
                      <span className="bg-success-container text-success font-label-caps text-label-caps px-2.5 py-1 rounded-full border border-success/20 inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span> Resolved
                      </span>
                    )}

                    {/* Inline Update Dropdown */}
                    <select
                      value={ticket.status}
                      onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                      className="bg-surface border border-border text-on-surface font-body-sm text-body-sm rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              );
            })}

            {filteredTickets.length === 0 && (
              <div className="bg-surface rounded-xl border border-border p-2xl flex flex-col items-center justify-center text-center shadow-sm">
                <span className="material-symbols-outlined text-[48px] text-surface-variant mb-md">inbox</span>
                <h3 className="font-h2 text-h2 text-on-surface mb-xs">No tickets assigned to you</h3>
                <p className="font-body-md text-body-md text-secondary max-w-[448px]">
                  When the administrator assigns tickets to you, they will appear in this worklist.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Success Toast */}
      {toast && (
        <div className="fixed bottom-margin-desktop right-margin-desktop bg-success-container border border-success/30 rounded-lg shadow-lg p-md flex items-center gap-md z-50 animate-[slideIn_0.3s_ease-out]">
          <div className="w-8 h-8 rounded-full bg-success flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-primary text-sm">check</span>
          </div>
          <div>
            <p className="font-body-md text-body-md font-semibold text-success">{toast.title}</p>
            <p className="font-caption text-caption text-success/80">{toast.msg}</p>
          </div>
          <button onClick={() => setToast(null)} className="ml-lg text-success/60 hover:text-success transition-colors">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
