"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import TopBar from '@/app/components/TopBar';

export default function StaffTicketUpdateClient({ user, ticket, initialHistory }) {
  const router = useRouter();
  const [status, setStatus] = useState(ticket.status);
  const [comment, setComment] = useState('');
  const [history, setHistory] = useState(initialHistory || []);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (title, msg) => {
    setToast({ title, msg });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, comment }),
      });

      if (res.ok) {
        showToast('Status updated', `Status updated to ${status}`);
        setComment('');
        
        // Fetch updated history timeline
        const detailRes = await fetch(`/api/tickets/${ticket.id}`);
        if (detailRes.ok) {
          const detailData = await detailRes.json();
          setHistory(detailData.history);
        }
        
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update status');
      }
    } catch (err) {
      console.error(err);
      alert('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-on-surface">
      {/* Top Bar */}
      <TopBar user={user} />

      {/* Main Content Canvas */}
      <main className="ml-[240px] mt-16 flex-1 p-margin-desktop bg-neutral-bg flex justify-center">
        <div className="max-w-[1200px] w-full pb-2xl">
          {/* Back Navigation */}
          <div className="mb-lg flex items-center gap-sm text-secondary font-body-sm text-body-sm">
            <Link href="/staff/dashboard" className="flex items-center gap-xs hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Back to My Assigned Tickets
            </Link>
            <span className="text-outline-variant">/</span>
            <span>TKT-{ticket.id}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
            {/* Left Column: Ticket Details */}
            <div className="lg:col-span-8 flex flex-col gap-lg">
              {/* Header Section */}
              <div className="bg-surface rounded-xl border border-border p-lg">
                <div className="flex justify-between items-start mb-md">
                  <div>
                    <h1 className="font-h1 text-h1 text-primary mb-xs">{ticket.title}</h1>
                    <p className="font-body-sm text-body-sm text-secondary">Ticket #TKT-{ticket.id}</p>
                  </div>
                  {/* Status Badge */}
                  {ticket.status === 'Pending' && (
                    <span className="inline-flex items-center px-sm py-xs rounded-full bg-warning-container text-warning font-label-caps text-label-caps border border-warning/20">
                      Pending
                    </span>
                  )}
                  {ticket.status === 'In Progress' && (
                    <span className="inline-flex items-center px-sm py-xs rounded-full bg-tertiary-container text-tertiary font-label-caps text-label-caps border border-tertiary/20">
                      In Progress
                    </span>
                  )}
                  {ticket.status === 'Resolved' && (
                    <span className="inline-flex items-center px-sm py-xs rounded-full bg-success-container text-success font-label-caps text-label-caps border border-success/20">
                      Resolved
                    </span>
                  )}
                </div>

                {/* Metadata Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-md mt-lg pt-lg border-t border-border">
                  <div>
                    <p className="font-caption text-caption text-secondary mb-xs">Category</p>
                    <p className="font-body-sm text-body-sm text-on-surface font-semibold flex items-center gap-xs">
                      <span className="material-symbols-outlined text-sm text-primary">vpn_key</span>
                      {ticket.category}
                    </p>
                  </div>
                  <div>
                    <p className="font-caption text-caption text-secondary mb-xs">Priority</p>
                    <p className={`font-body-sm text-body-sm font-semibold flex items-center gap-xs ${ticket.priority === 'high' ? 'text-error' : ticket.priority === 'medium' ? 'text-warning' : 'text-secondary'}`}>
                      <span className="material-symbols-outlined text-sm">priority_high</span>
                      <span className="capitalize">{ticket.priority}</span>
                    </p>
                  </div>
                  <div>
                    <p className="font-caption text-caption text-secondary mb-xs">Submitted by</p>
                    <p className="font-body-sm text-body-sm text-on-surface">{ticket.submitter_name}</p>
                  </div>
                  <div>
                    <p className="font-caption text-caption text-secondary mb-xs">Submitted date</p>
                    <p className="font-body-sm text-body-sm text-on-surface">{new Date(ticket.created_at).toLocaleDateString('en-US')}</p>
                  </div>
                </div>
              </div>

              {/* Description Section */}
              <div className="bg-surface rounded-xl border border-border p-lg">
                <h2 className="font-h2 text-h2 text-primary mb-md border-b border-border pb-sm">Description</h2>
                <div className="font-body-md text-body-md text-on-surface space-y-md whitespace-pre-line leading-relaxed">
                  {ticket.description}
                </div>
                {/* Attachments */}
                <div className="mt-lg pt-md border-t border-border/50">
                  <p className="font-caption text-caption text-secondary mb-sm">Attachments</p>
                  {ticket.attachment_path ? (
                    <a
                      href={ticket.attachment_path}
                      download={ticket.attachment_name}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-md p-sm border border-border rounded-lg w-max bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors"
                    >
                      <span className="material-symbols-outlined text-primary text-[18px]">download</span>
                      <span className="font-body-sm text-body-sm text-primary underline">
                        {ticket.attachment_name}
                      </span>
                    </a>
                  ) : (
                    <p className="font-body-sm text-body-sm text-secondary italic">No attachments uploaded.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Actions & History */}
            <div className="lg:col-span-4 flex flex-col gap-lg">
              {/* Update Status Card */}
              <div className="bg-surface rounded-xl border border-border p-lg shadow-sm">
                <h2 className="font-h2 text-h2 text-primary mb-md">Update Status</h2>
                <form onSubmit={handleUpdateStatus} className="space-y-md">
                  <div>
                    <label className="block font-label-caps text-label-caps text-secondary mb-xs">New Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      disabled={loading}
                      className="w-full border-border rounded-lg text-body-md focus:ring-2 focus:ring-primary focus:border-primary cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-label-caps text-label-caps text-secondary mb-xs">Add a note (optional)</label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      disabled={loading}
                      className="w-full border-border rounded-lg text-body-md focus:ring-2 focus:ring-primary focus:border-primary h-24 resize-none p-sm"
                      placeholder="Explain the status change..."
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary text-on-primary font-body-sm text-body-sm py-sm px-md rounded-lg hover:bg-primary-container transition-colors focus:ring-2 focus:ring-primary focus:ring-offset-2 flex justify-center items-center gap-sm disabled:opacity-50"
                  >
                    {loading ? 'Updating...' : 'Update Status'}
                  </button>
                </form>
              </div>

              {/* Status History Timeline */}
              <div className="bg-surface rounded-xl border border-border p-lg">
                <h2 className="font-h2 text-h2 text-primary mb-lg border-b border-border pb-sm">Status History</h2>
                <div className="relative pl-lg border-l-2 border-surface-container-highest space-y-lg">
                  {history.map((log, index) => {
                    const isNewest = index === 0;
                    return (
                      <div key={log.id} className="relative">
                        <div
                          className={`absolute -left-[25px] top-1 w-3 h-3 rounded-full ring-4 ring-surface ${
                            isNewest
                              ? log.status === 'Resolved'
                                ? 'bg-success'
                                : log.status === 'In Progress'
                                ? 'bg-tertiary'
                                : 'bg-warning'
                              : 'bg-surface-dim'
                          }`}
                        />
                        <div className="mb-xs flex items-center gap-sm">
                          {log.status === 'Pending' && (
                            <span className="font-label-caps text-label-caps px-sm py-xs bg-surface-container text-on-surface-variant rounded-full">
                              Pending
                            </span>
                          )}
                          {log.status === 'In Progress' && (
                            <span className="font-label-caps text-label-caps px-sm py-xs bg-tertiary-container text-tertiary rounded-full">
                              In Progress
                            </span>
                          )}
                          {log.status === 'Resolved' && (
                            <span className="font-label-caps text-label-caps px-sm py-xs bg-success-container text-success rounded-full">
                              Resolved
                            </span>
                          )}
                          <span className="font-caption text-caption text-secondary">
                            {formatDate(log.changed_at)}
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface">
                          Status changed by <span className="font-semibold">{log.changed_by_name} ({log.changed_by_role})</span>
                        </p>
                        {log.comment && (
                          <p className="font-caption text-caption text-secondary mt-xs bg-surface-container-low p-sm rounded border border-border">
                            {log.comment}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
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
