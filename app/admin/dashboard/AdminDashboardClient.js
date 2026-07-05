"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import TopBar from '@/app/components/TopBar';

export default function AdminDashboardClient({ user, initialTickets, staffList }) {
  const router = useRouter();
  
  // State for search and filter inputs
  const [searchVal, setSearchVal] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  
  const [tickets, setTickets] = useState(initialTickets || []);
  const [toast, setToast] = useState(null);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [modalAssigneeId, setModalAssigneeId] = useState('');
  const [modalPriority, setModalPriority] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  // Search and filter logic
  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchVal.toLowerCase()) ||
      t.description.toLowerCase().includes(searchVal.toLowerCase()) ||
      (t.submitter_name && t.submitter_name.toLowerCase().includes(searchVal.toLowerCase())) ||
      `#tkt-${t.id}`.includes(searchVal.toLowerCase()) ||
      `#tck-${t.id}`.includes(searchVal.toLowerCase());

    const matchesStatus = statusFilter === '' || t.status === statusFilter;
    const matchesCategory = categoryFilter === '' || t.category === categoryFilter;
    const matchesPriority = priorityFilter === '' || t.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  const showToast = (title, msg) => {
    setToast({ title, msg });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Open modal for a specific ticket
  const openAssignModal = (ticket) => {
    setSelectedTicket(ticket);
    setModalAssigneeId(ticket.assigned_to ? String(ticket.assigned_to) : '');
    setModalPriority(ticket.priority || 'medium');
    setIsModalOpen(true);
  };

  const closeAssignModal = () => {
    setIsModalOpen(false);
    setSelectedTicket(null);
  };

  const handleAssignTicket = async () => {
    if (!selectedTicket) return;
    setModalLoading(true);

    try {
      const assigneeId = modalAssigneeId === '' ? null : parseInt(modalAssigneeId, 10);
      const res = await fetch(`/api/tickets/${selectedTicket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assigned_to: assigneeId,
        }),
      });

      if (res.ok) {
        // Find staff name
        const staffObj = staffList.find((s) => s.id === assigneeId);
        const staffName = staffObj ? staffObj.name : 'Unassigned';
        
        // Update local tickets state
        setTickets((prev) =>
          prev.map((t) =>
            t.id === selectedTicket.id
              ? { ...t, assigned_to: assigneeId, assignee_name: staffName }
              : t
          )
        );

        showToast('Ticket Assigned', `Ticket #${selectedTicket.id} assigned to ${staffName}`);
        closeAssignModal();
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to assign ticket');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during assignment');
    } finally {
      setModalLoading(false);
    }
  };

  // Calculate stats
  const totalCount = tickets.length;
  const pendingCount = tickets.filter((t) => t.status === 'Pending').length;
  const inProgressCount = tickets.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen relative">
      {/* Top Bar */}
      <TopBar user={user} />

      {/* Page Content */}
      <main className="ml-[240px] mt-16 p-margin-desktop overflow-x-hidden">
        <div className="mb-lg">
          <h1 className="font-h1 text-h1 text-on-surface">All Tickets</h1>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter md:gap-lg mb-xl">
          {/* Total */}
          <div className="bg-surface border border-border rounded-lg p-gutter shadow-sm flex flex-col">
            <span className="font-body-sm text-body-sm text-on-surface-variant mb-xs">Total Tickets</span>
            <div className="flex items-end justify-between mt-auto">
              <span className="font-h1-mobile text-h1-mobile text-primary-container">{totalCount}</span>
              <span className="material-symbols-outlined text-secondary">inventory_2</span>
            </div>
          </div>
          {/* Pending */}
          <div className="bg-surface border border-border rounded-lg p-gutter shadow-sm flex flex-col">
            <span className="font-body-sm text-body-sm text-on-surface-variant mb-xs">Pending</span>
            <div className="flex items-end justify-between mt-auto">
              <span className="font-h1-mobile text-h1-mobile text-warning">{pendingCount}</span>
              <span className="material-symbols-outlined text-warning">hourglass_empty</span>
            </div>
          </div>
          {/* In Progress */}
          <div className="bg-surface border border-border rounded-lg p-gutter shadow-sm flex flex-col">
            <span className="font-body-sm text-body-sm text-on-surface-variant mb-xs">In Progress</span>
            <div className="flex items-end justify-between mt-auto">
              <span className="font-h1-mobile text-h1-mobile text-primary">{inProgressCount}</span>
              <span className="material-symbols-outlined text-primary">sync</span>
            </div>
          </div>
          {/* Resolved */}
          <div className="bg-surface border border-border rounded-lg p-gutter shadow-sm flex flex-col">
            <span className="font-body-sm text-body-sm text-on-surface-variant mb-xs">Resolved</span>
            <div className="flex items-end justify-between mt-auto">
              <span className="font-h1-mobile text-h1-mobile text-success">{resolvedCount}</span>
              <span className="material-symbols-outlined text-success">check_circle</span>
            </div>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="bg-surface border border-border rounded-lg p-sm mb-gutter flex flex-col md:flex-row gap-sm shadow-sm">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full pl-[36px] pr-sm py-sm bg-surface text-on-surface border border-border rounded focus:ring-2 focus:ring-primary focus:border-primary font-body-sm text-body-sm h-[40px] focus:outline-none"
              placeholder="Search tickets by title, ID, submitter..."
            />
          </div>
          <div className="flex flex-wrap md:flex-nowrap gap-sm">
            {/* Status select */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-surface border border-border rounded text-on-surface font-body-sm text-body-sm focus:ring-2 focus:ring-primary focus:border-primary h-[40px] px-sm min-w-[140px] cursor-pointer"
            >
              <option value="">Status: All</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
            {/* Category select */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-surface border border-border rounded text-on-surface font-body-sm text-body-sm focus:ring-2 focus:ring-primary focus:border-primary h-[40px] px-sm min-w-[140px] cursor-pointer"
            >
              <option value="">Category: All</option>
              <option value="Hardware">Hardware</option>
              <option value="Network">Network</option>
              <option value="Software">Software</option>
              <option value="Account Access">Account Access</option>
              <option value="Other">Other</option>
            </select>
            {/* Priority select */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-surface border border-border rounded text-on-surface font-body-sm text-body-sm focus:ring-2 focus:ring-primary focus:border-primary h-[40px] px-sm min-w-[140px] cursor-pointer"
            >
              <option value="">Priority: All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-surface border border-border rounded-lg shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead className="bg-surface-container-low border-b border-border">
                <tr>
                  <th className="font-label-caps text-label-caps text-on-surface-variant py-sm px-md font-bold">Ticket ID</th>
                  <th className="font-label-caps text-label-caps text-on-surface-variant py-sm px-md font-bold">Title</th>
                  <th className="font-label-caps text-label-caps text-on-surface-variant py-sm px-md font-bold">Submitted By</th>
                  <th className="font-label-caps text-label-caps text-on-surface-variant py-sm px-md font-bold">Category</th>
                  <th className="font-label-caps text-label-caps text-on-surface-variant py-sm px-md font-bold">Priority</th>
                  <th className="font-label-caps text-label-caps text-on-surface-variant py-sm px-md font-bold">Status</th>
                  <th className="font-label-caps text-label-caps text-on-surface-variant py-sm px-md font-bold">Assigned To</th>
                  <th className="font-label-caps text-label-caps text-on-surface-variant py-sm px-md font-bold">Submitted</th>
                  <th className="py-sm px-md w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredTickets.map((t) => {
                  const isResolved = t.status === 'Resolved';
                  return (
                    <tr key={t.id} className="hover:bg-neutral-bg transition-colors">
                      <td className="py-sm px-md font-body-sm text-body-sm text-primary font-bold">#TCK-{t.id}</td>
                      <td className="py-sm px-md font-body-md text-body-md text-on-surface font-semibold truncate max-w-[200px] hover:underline cursor-pointer" onClick={() => router.push(`/user/ticket/${t.id}`)}>
                        {t.title}
                      </td>
                      <td className="py-sm px-md font-body-sm text-body-sm text-on-surface">{t.submitter_name}</td>
                      <td className="py-sm px-md font-body-sm text-body-sm text-on-surface-variant">{t.category}</td>
                      <td className="py-sm px-md">
                        <span className={`inline-block w-2 h-2 rounded-full mr-xs ${t.priority === 'high' ? 'bg-error' : t.priority === 'medium' ? 'bg-warning' : 'bg-success'}`}></span>
                        <span className="font-body-sm text-body-sm text-on-surface capitalize">{t.priority}</span>
                      </td>
                      <td className="py-sm px-md">
                        {t.status === 'Pending' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-warning-container text-warning font-label-caps text-label-caps border border-warning/20">Pending</span>
                        )}
                        {t.status === 'In Progress' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container text-primary-container font-label-caps text-label-caps border border-primary/20">In Progress</span>
                        )}
                        {t.status === 'Resolved' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-container text-success font-label-caps text-label-caps border border-success/20">Resolved</span>
                        )}
                      </td>
                      <td className="py-sm px-md">
                        {t.assigned_to ? (
                          <div className="flex items-center gap-xs">
                            <div className="w-6 h-6 rounded-full bg-[#1f3864]/10 text-primary font-bold font-body-sm text-[10px] flex items-center justify-center border border-border">
                              {t.assignee_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            <span className="font-body-sm text-body-sm text-on-surface hover:underline cursor-pointer" onClick={() => openAssignModal(t)}>
                              {t.assignee_name}
                            </span>
                          </div>
                        ) : (
                          <button
                            onClick={() => openAssignModal(t)}
                            className="text-primary hover:text-[#2E5C8A] font-body-sm text-body-sm italic flex items-center gap-xs"
                          >
                            <span className="material-symbols-outlined text-[16px]">add_circle</span>
                            Unassigned
                          </button>
                        )}
                      </td>
                      <td className="py-sm px-md font-body-sm text-body-sm text-on-surface-variant">{formatDate(t.created_at)}</td>
                      <td className="py-sm px-md text-right">
                        <button onClick={() => openAssignModal(t)} className="text-on-surface-variant hover:text-primary transition-colors p-1 rounded hover:bg-surface-container-low">
                          <span className="material-symbols-outlined text-[20px]">assignment_ind</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredTickets.length === 0 && (
                  <tr>
                    <td colSpan="9" className="text-center py-xl text-secondary font-body-md bg-surface">
                      No tickets found matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Assign Modal */}
      {isModalOpen && selectedTicket && (
        <div className="fixed inset-0 bg-inverse-surface/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm transition-opacity duration-300">
          <div aria-labelledby="modal-title" aria-modal="true" className="bg-surface w-full max-w-[480px] rounded-xl shadow-xl border border-border flex flex-col overflow-hidden relative transform transition-all duration-300 scale-100 opacity-100" role="dialog">
            {/* Close Button */}
            <button onClick={closeAssignModal} aria-label="Close dialog" className="absolute top-md right-md text-on-surface-variant hover:text-on-surface transition-colors p-sm rounded-full hover:bg-surface-container cursor-pointer">
              <span className="material-symbols-outlined">close</span>
            </button>
            {/* Modal Header */}
            <div className="px-lg pt-lg pb-md">
              <h2 className="font-h2 text-h2 text-primary" id="modal-title">Assign Ticket #TKT-{selectedTicket.id}</h2>
              <div className="mt-xs bg-surface-container-low p-sm rounded-md border border-border">
                <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-xs">
                  <span className="material-symbols-outlined text-[16px] text-secondary">info</span>
                  {selectedTicket.title}
                </p>
              </div>
            </div>
            {/* Modal Body */}
            <div className="px-lg py-md flex flex-col gap-lg">
              {/* Assignee Selection */}
              <div className="flex flex-col gap-sm relative">
                <label className="font-label-caps text-label-caps text-secondary" htmlFor="assignee">Assign to Staff Member</label>
                <div className="relative">
                  <select
                    value={modalAssigneeId}
                    onChange={(e) => setModalAssigneeId(e.target.value)}
                    disabled={modalLoading}
                    className="w-full bg-surface border border-border rounded-lg px-md py-[12px] font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all cursor-pointer"
                    id="assignee"
                  >
                    <option value="">Unassigned</option>
                    {staffList.map((staff) => (
                      <option key={staff.id} value={String(staff.id)}>
                        {staff.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            {/* Modal Footer */}
            <div className="px-lg py-md bg-surface-container-low border-t border-border flex justify-end items-center gap-md rounded-b-xl">
              <button
                type="button"
                onClick={closeAssignModal}
                disabled={modalLoading}
                className="bg-surface text-primary-container border border-primary-container hover:bg-surface-container-high transition-colors py-[12px] px-[24px] rounded-lg font-body-md text-body-md font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAssignTicket}
                disabled={modalLoading}
                className="bg-primary-container text-white hover:bg-[#2E5C8A] transition-colors py-[12px] px-[24px] rounded-lg font-body-md text-body-md font-semibold shadow-sm flex items-center gap-sm cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>assignment_ind</span>
                {modalLoading ? 'Assigning...' : 'Assign Ticket'}
              </button>
            </div>
          </div>
        </div>
      )}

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
