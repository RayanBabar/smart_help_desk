"use client";

import { useState } from 'react';
import TopBar from '@/app/components/TopBar';

export default function ProfileClient({ user }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('All password fields are required.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to update password.');
      } else {
        setSuccess(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          setSuccess(false);
        }, 5000);
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Top Bar */}
      <TopBar user={user} />

      {/* Main Content Area */}
      <main className="flex-1 ml-[240px] mt-16 p-margin-mobile md:p-margin-desktop bg-neutral-bg flex justify-center items-start">
        <div className="w-full max-w-[640px] mt-lg">
          <h1 className="font-h1 text-h1 text-on-surface mb-lg">My Profile</h1>
          
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            {/* Success Banner */}
            {success && (
              <div className="bg-success-container text-success px-gutter py-sm border-b border-success/20 flex items-center gap-sm">
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  check_circle
                </span>
                <span className="font-body-sm text-body-sm">Password updated successfully</span>
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div className="bg-error-container text-error px-gutter py-sm border-b border-error/20 flex items-center gap-sm">
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  error
                </span>
                <span className="font-body-sm text-body-sm">{error}</span>
              </div>
            )}

            {/* Profile Info */}
            <div className="p-gutter md:p-lg">
              <div className="flex items-center gap-lg mb-lg">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-border flex-shrink-0 bg-[#1f3864]/10 text-primary font-bold text-xl flex items-center justify-center">
                  {getInitials(user.name)}
                </div>
                <div>
                  <h2 className="font-h2 text-h2 text-on-surface">{user.name}</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant">{user.email}</p>
                  <div className="mt-xs inline-block bg-surface-container-high px-sm py-xs rounded text-on-surface-variant font-label-caps text-label-caps uppercase tracking-wider font-semibold">
                    {user.role}
                  </div>
                </div>
              </div>
            </div>

            {/* Divider */}
            <hr className="border-t border-border w-full" />

            {/* Change Password Form */}
            <div className="p-gutter md:p-lg bg-surface-bright">
              <h3 className="font-h2 text-h2 text-on-surface mb-md">Change Password</h3>
              
              <form onSubmit={handleUpdatePassword} className="space-y-md">
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant mb-xs" htmlFor="current-password">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="current-password"
                    placeholder="••••••••"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    disabled={loading}
                    className="w-full bg-surface border border-border rounded px-md py-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow text-on-surface font-body-md"
                  />
                </div>
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant mb-xs" htmlFor="new-password">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="new-password"
                    placeholder="••••••••"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={loading}
                    className="w-full bg-surface border border-border rounded px-md py-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow text-on-surface font-body-md"
                  />
                </div>
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant mb-xs" htmlFor="confirm-password">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirm-password"
                    placeholder="••••••••"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading}
                    className="w-full bg-surface border border-border rounded px-md py-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow text-on-surface font-body-md"
                  />
                </div>

                <div className="pt-sm flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-primary-container hover:bg-[#2E5C8A] text-on-primary transition-colors py-sm px-lg rounded font-label-caps text-label-caps cursor-pointer disabled:opacity-50"
                  >
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
