"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import TopBar from '@/app/components/TopBar';

export default function AdminUsersClient({ user, initialUsers }) {
  const router = useRouter();
  
  const [searchVal, setSearchVal] = useState('');
  const [users, setUsers] = useState(initialUsers || []);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  // Search filtering
  const filteredUsers = users.filter((u) => {
    const term = searchVal.toLowerCase();
    return (
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.role.toLowerCase().includes(term)
    );
  });

  const handleOpenModal = () => {
    setIsModalOpen(true);
    setNewStaffName('');
    setNewStaffEmail('');
    setNewStaffPassword('');
    setModalError('');
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    setModalError('');
    
    if (!newStaffName.trim() || !newStaffEmail.trim() || !newStaffPassword.trim()) {
      setModalError('All fields are required.');
      return;
    }

    if (newStaffPassword.length < 8) {
      setModalError('Password must be at least 8 characters long.');
      return;
    }

    setModalLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: newStaffName,
          email: newStaffEmail,
          password: newStaffPassword,
          role: 'staff',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || 'Failed to create staff member.');
      } else {
        // Add to local state
        setUsers((prev) => [
          ...prev,
          {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            created_at: new Date().toISOString(),
          },
        ]);
        handleCloseModal();
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      setModalError('An unexpected error occurred.');
    } finally {
      setModalLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen relative bg-neutral-bg">
      {/* Top Bar */}
      <TopBar user={user} />

      {/* Main Content */}
      <main className="ml-[240px] mt-16 p-margin-desktop overflow-x-hidden">
        {/* Page Header Area */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-xl gap-md">
          <h1 className="font-h1 text-h1 text-on-surface">Users Directory</h1>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-md">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                search
              </span>
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-body-md focus:outline-none focus:ring-2 focus:ring-primary text-on-surface placeholder:text-outline-variant transition-shadow focus:border-transparent"
                placeholder="Search users..."
              />
            </div>
            {/* Primary Button */}
            <button
              onClick={handleOpenModal}
              className="bg-primary-container text-on-primary px-lg py-3 rounded-lg font-body-md font-semibold hover:bg-[#2E5C8A] transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 whitespace-nowrap flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              Add Staff Member
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-surface rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-container-low/50">
                  <th className="py-md px-lg font-label-caps text-label-caps text-on-surface-variant w-1/3">Name</th>
                  <th className="py-md px-lg font-label-caps text-label-caps text-on-surface-variant w-1/3">Email</th>
                  <th className="py-md px-lg font-label-caps text-label-caps text-on-surface-variant w-1/6">Role</th>
                  <th className="py-md px-lg font-label-caps text-label-caps text-on-surface-variant w-1/6">Date Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-body-md text-on-surface">
                {filteredUsers.map((u) => {
                  const initials = u.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                  return (
                    <tr key={u.id} className="hover:bg-neutral-bg/50 transition-colors group">
                      <td className="py-md px-lg">
                        <div className="flex items-center gap-md">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#1f3864]/10 text-primary border border-border shrink-0 font-bold text-caption">
                            {initials}
                          </div>
                          <span className="font-semibold text-primary">{u.name}</span>
                        </div>
                      </td>
                      <td className="py-md px-lg text-on-surface-variant">{u.email}</td>
                      <td className="py-md px-lg">
                        {u.role === 'admin' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-label-caps text-label-caps bg-secondary-container text-on-primary-fixed-variant border border-secondary-fixed">
                            ADMIN
                          </span>
                        )}
                        {u.role === 'staff' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-label-caps text-label-caps bg-surface-container-high text-on-surface-variant border border-border">
                            STAFF
                          </span>
                        )}
                        {u.role === 'user' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-label-caps text-label-caps bg-surface text-outline border border-border">
                            USER
                          </span>
                        )}
                      </td>
                      <td className="py-md px-lg text-on-surface-variant">{formatDate(u.created_at)}</td>
                    </tr>
                  );
                })}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center py-xl text-secondary font-body-md">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-inverse-surface/40">
          <div aria-labelledby="modal-title" aria-modal="true" className="bg-surface w-full max-w-[480px] rounded-xl shadow-xl border border-border flex flex-col overflow-hidden relative" role="dialog">
            {/* Close Button */}
            <button
              onClick={handleCloseModal}
              aria-label="Close dialog"
              className="absolute top-md right-md text-on-surface-variant hover:text-on-surface transition-colors p-sm rounded-full hover:bg-surface-container cursor-pointer z-10"
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            {/* Modal Header */}
            <div className="px-lg pt-lg pb-md border-b border-border">
              <h2 className="font-h2 text-h2 text-primary font-bold" id="modal-title">Add Staff Member</h2>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleAddStaff} className="w-full flex flex-col">
              <div className="px-lg py-md flex flex-col gap-md">
                {modalError && (
                  <div className="bg-error-container text-error px-md py-sm rounded-lg flex items-start gap-sm border border-error/20">
                    <span className="material-symbols-outlined text-error mt-xs" style={{ fontSize: '20px' }}>
                      error
                    </span>
                    <p className="font-body-sm text-body-sm pt-xs">{modalError}</p>
                  </div>
                )}

                <div className="flex flex-col gap-xs">
                  <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="staff-name">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="staff-name"
                    required
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    disabled={modalLoading}
                    className="w-full px-md py-[10px] bg-surface border border-border rounded-lg text-body-md focus:outline-none focus:ring-2 focus:ring-primary text-on-surface placeholder:text-outline-variant"
                    placeholder="e.g. Jane Doe"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="staff-email">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="staff-email"
                    required
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                    disabled={modalLoading}
                    className="w-full px-md py-[10px] bg-surface border border-border rounded-lg text-body-md focus:outline-none focus:ring-2 focus:ring-primary text-on-surface placeholder:text-outline-variant"
                    placeholder="jane.doe@company.com"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="staff-password">
                    Password
                  </label>
                  <input
                    type="password"
                    id="staff-password"
                    required
                    value={newStaffPassword}
                    onChange={(e) => setNewStaffPassword(e.target.value)}
                    disabled={modalLoading}
                    className="w-full px-md py-[10px] bg-surface border border-border rounded-lg text-body-md focus:outline-none focus:ring-2 focus:ring-primary text-on-surface placeholder:text-outline-variant"
                    placeholder="••••••••"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label className="block font-label-caps text-label-caps text-on-surface-variant">
                    Role
                  </label>
                  <div className="w-full px-md py-[10px] bg-surface-container-low border border-border rounded-lg text-body-md text-on-surface-variant flex items-center justify-between opacity-80">
                    <span>Staff</span>
                    <span className="material-symbols-outlined text-[18px] text-outline">lock</span>
                  </div>
                  <p className="text-caption text-outline">Role is pre-set to Staff for this action.</p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-lg py-md bg-surface-container-low border-t border-border flex justify-end items-center gap-md rounded-b-xl">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={modalLoading}
                  className="bg-surface text-primary-container border border-primary-container hover:bg-surface-container-high transition-colors py-[10px] px-[20px] rounded-lg font-body-md text-body-md font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="bg-primary-container text-white hover:bg-[#2E5C8A] transition-colors py-[10px] px-[20px] rounded-lg font-body-md text-body-md font-semibold shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {modalLoading ? 'Creating...' : 'Create Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
