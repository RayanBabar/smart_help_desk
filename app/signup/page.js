"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('user'); // 'user' or 'staff'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
      } else {
        router.refresh();
        if (data.user.role === 'staff') {
          router.push('/staff/dashboard');
        } else {
          router.push('/user/dashboard');
        }
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-neutral-bg font-body-md text-body-md text-on-surface antialiased min-h-screen flex items-center justify-center p-margin-mobile md:p-margin-desktop">
      <main className="w-full max-w-[440px] bg-surface rounded p-xl border border-border shadow-sm flex flex-col gap-lg">
        {/* Header */}
        <header className="text-center flex flex-col gap-sm items-center">
          <div className="h-12 w-12 bg-primary-container rounded flex items-center justify-center mb-sm">
            <span className="material-symbols-outlined text-on-primary text-[24px]">support_agent</span>
          </div>
          <h1 className="font-h2 text-h2 text-primary">Smart HelpDesk</h1>
          <h2 className="font-h2 text-h2 text-on-surface mt-sm">Create your account</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">Register to start managing requests.</p>
        </header>

        {/* Error State Banner */}
        {error && (
          <div className="bg-error-container text-error px-md py-sm rounded-lg flex items-start gap-sm border border-error/20">
            <span className="material-symbols-outlined text-error mt-xs" style={{ fontSize: '20px' }}>
              error
            </span>
            <p className="font-body-sm text-body-sm pt-xs">{error}</p>
          </div>
        )}

        {/* Form */}
        <form className="flex flex-col gap-md" onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="flex flex-col gap-xs">
            <label className="font-label-caps text-label-caps text-on-surface" htmlFor="fullName">
              Full Name
            </label>
            <input
              className="w-full bg-surface border border-border rounded px-md py-[10px] font-body-md text-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
              id="fullName"
              name="fullName"
              placeholder="Jane Doe"
              required
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-xs">
            <label className="font-label-caps text-label-caps text-on-surface" htmlFor="email">
              Email
            </label>
            <input
              className="w-full bg-surface border border-border rounded px-md py-[10px] font-body-md text-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
              id="email"
              name="email"
              placeholder="jane.doe@example.com"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-xs">
            <label className="font-label-caps text-label-caps text-on-surface" htmlFor="password">
              Password
            </label>
            <input
              className="w-full bg-surface border border-border rounded px-md py-[10px] font-body-md text-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
              id="password"
              minLength="8"
              name="password"
              placeholder="••••••••"
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            <p className="font-caption text-caption text-on-surface-variant">Minimum 8 characters</p>
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-xs">
            <label className="font-label-caps text-label-caps text-on-surface" htmlFor="confirmPassword">
              Confirm Password
            </label>
            <input
              className="w-full bg-surface border border-border rounded px-md py-[10px] font-body-md text-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
              id="confirmPassword"
              minLength="8"
              name="confirmPassword"
              placeholder="••••••••"
              required
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
            />
          </div>



          {/* Submit Button */}
          <button
            className="w-full mt-sm bg-primary-container hover:bg-[#2E5C8A] text-on-primary font-body-md text-body-md font-semibold py-[12px] px-lg rounded transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface disabled:opacity-50"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center mt-sm">
          <Link className="font-body-sm text-body-sm text-primary hover:underline font-semibold transition-colors" href="/login">
            Already have an account? Sign in
          </Link>
        </div>
      </main>
    </div>
  );
}
