"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import TopBar from '@/app/components/TopBar';

export default function UserDashboardClient({ user, initialTickets }) {
  const router = useRouter();
  const [searchVal, setSearchVal] = useState('');
  const [tickets] = useState(initialTickets || []);

  // Filter tickets based on search query
  const filteredTickets = tickets.filter((ticket) => {
    const term = searchVal.toLowerCase();
    return (
      ticket.title.toLowerCase().includes(term) ||
      ticket.description.toLowerCase().includes(term) ||
      ticket.category.toLowerCase().includes(term) ||
      `#tkt-${ticket.id}`.includes(term)
    );
  });

  // Calculate summary counts
  const pendingCount = tickets.filter((t) => t.status === 'Pending').length;
  const inProgressCount = tickets.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;

  const handleTicketClick = (id) => {
    router.push(`/user/ticket/${id}`);
  };

  // Helper to format created_at date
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
      {/* Top Bar with search */}
      <TopBar user={user} searchVal={searchVal} onSearchChange={setSearchVal} />

      {/* Main Content */}
      <main className="ml-[240px] mt-16 p-lg flex flex-col gap-xl">
        {/* Header Row */}
        <div className="flex justify-between items-center">
          <h1 className="font-h1 text-h1 text-on-surface">My Tickets</h1>
          <Link
            href="/user/submit"
            className="bg-primary-container hover:bg-[#2E5C8A] text-on-primary px-lg py-[12px] rounded-lg font-body-sm text-body-sm font-semibold transition-colors flex items-center gap-xs"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            New Ticket
          </Link>
        </div>

        {/* Summary Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {/* Pending / Open Card */}
          <div className="bg-surface rounded-xl border border-border p-md flex flex-col relative overflow-hidden shadow-sm">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-warning"></div>
            <span className="font-label-caps text-label-caps text-secondary uppercase tracking-wider mb-xs ml-sm">Pending</span>
            <span className="font-h1 text-h1 text-on-surface ml-sm">{pendingCount}</span>
          </div>

          {/* In Progress Card */}
          <div className="bg-surface rounded-xl border border-border p-md flex flex-col relative overflow-hidden shadow-sm">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-tertiary"></div>
            <span className="font-label-caps text-label-caps text-secondary uppercase tracking-wider mb-xs ml-sm">In Progress</span>
            <span className="font-h1 text-h1 text-on-surface ml-sm">{inProgressCount}</span>
          </div>

          {/* Resolved Card */}
          <div className="bg-surface rounded-xl border border-border p-md flex flex-col relative overflow-hidden shadow-sm">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-success"></div>
            <span className="font-label-caps text-label-caps text-secondary uppercase tracking-wider mb-xs ml-sm">Resolved</span>
            <span className="font-h1 text-h1 text-on-surface ml-sm">{resolvedCount}</span>
          </div>
        </div>

        {/* Ticket List Section */}
        {tickets.length > 0 ? (
          <div className="flex flex-col gap-md">
            {filteredTickets.map((ticket) => {
              const isResolved = ticket.status === 'Resolved';
              return (
                <div
                  key={ticket.id}
                  onClick={() => handleTicketClick(ticket.id)}
                  className={`bg-surface rounded-xl border border-border p-gutter flex flex-col md:flex-row md:items-center justify-between gap-md hover:border-primary/30 transition-colors cursor-pointer group shadow-sm ${
                    isResolved ? 'opacity-75' : ''
                  }`}
                >
                  <div className="flex-1 flex flex-col gap-xs">
                    <div className="flex items-center gap-sm">
                      <h2
                        className={`font-h2 text-h2 text-on-surface group-hover:text-primary transition-colors line-clamp-1 ${
                          isResolved ? 'text-secondary line-through decoration-1' : ''
                        }`}
                      >
                        {ticket.title}
                      </h2>
                      {ticket.status === 'Pending' && (
                        <span className="bg-warning-container text-warning px-xs py-[2px] rounded-full font-label-caps text-[10px] uppercase font-bold tracking-wider border border-warning/20">
                          Pending
                        </span>
                      )}
                      {ticket.status === 'In Progress' && (
                        <span className="bg-tertiary-container text-tertiary px-xs py-[2px] rounded-full font-label-caps text-[10px] uppercase font-bold tracking-wider border border-tertiary/20">
                          In Progress
                        </span>
                      )}
                      {ticket.status === 'Resolved' && (
                        <span className="bg-success-container text-success px-xs py-[2px] rounded-full font-label-caps text-[10px] uppercase font-bold tracking-wider border border-success/20">
                          Resolved
                        </span>
                      )}
                    </div>
                    <p className="font-body-sm text-body-sm text-secondary line-clamp-1">
                      {ticket.description}
                    </p>
                  </div>
                  <div className="flex items-center md:items-end justify-between md:flex-col shrink-0 gap-sm text-right">
                    <span className="font-caption text-caption text-secondary">
                      Submitted {formatTimeAgo(ticket.created_at)}
                    </span>
                    <span className="font-label-caps text-label-caps text-secondary font-semibold">
                      ID: #TKT-{ticket.id}
                    </span>
                  </div>
                </div>
              );
            })}

            {filteredTickets.length === 0 && (
              <div className="text-center py-xl text-secondary font-body-md">
                No tickets match your search.
              </div>
            )}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-surface rounded-xl border border-border p-2xl flex flex-col items-center justify-center text-center shadow-sm min-h-[300px]">
            <span className="material-symbols-outlined text-[48px] text-surface-variant mb-md">inbox</span>
            <h3 className="font-h2 text-h2 text-on-surface mb-xs">You haven't submitted any tickets yet</h3>
            <p className="font-body-md text-body-md text-secondary mb-lg max-w-[448px]">
              When you encounter IT issues or need to request new equipment, your submitted tickets will appear here.
            </p>
            <Link
              href="/user/submit"
              className="bg-primary-container hover:bg-[#2E5C8A] text-on-primary px-lg py-[12px] rounded-lg font-body-sm text-body-sm font-semibold transition-colors flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Submit your first ticket
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
