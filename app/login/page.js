"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid email or password');
      } else {
        router.refresh();
        if (data.user.role === 'admin') {
          router.push('/admin/dashboard');
        } else if (data.user.role === 'staff') {
          router.push('/staff/dashboard');
        } else {
          router.push('/user/dashboard');
        }
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-neutral-bg font-body-md text-on-surface p-margin-mobile md:p-margin-desktop">
      <main className="w-full max-w-[400px]">
        {/* Brand / Logo Area */}
        <div className="flex flex-col items-center mb-lg text-center">
          <div className="h-12 w-12 bg-primary-container rounded flex items-center justify-center mb-sm">
            <span className="material-symbols-outlined text-on-primary text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              support_agent
            </span>
          </div>
          <h1 className="font-h2 text-h2 text-primary">Smart HelpDesk</h1>
        </div>

        {/* Login Card */}
        <div className="bg-surface rounded-xl border border-border shadow-sm p-xl flex flex-col gap-lg">
          <div className="text-center">
            <h2 className="font-h2 text-h2 text-on-surface">Sign in to your account</h2>
          </div>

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
            {/* Email Input */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-caps text-label-caps text-secondary uppercase tracking-widest" htmlFor="email">
                Email
              </label>
              <input
                className="w-full bg-surface border border-border rounded-lg px-md py-sm font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow placeholder:text-outline"
                id="email"
                name="email"
                type="email"
                placeholder="you@institution.edu"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            {/* Password Input */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-caps text-label-caps text-secondary uppercase tracking-widest" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  className="w-full bg-surface border border-border rounded-lg px-md py-sm font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow pr-10"
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  className="absolute right-sm top-1/2 -translate-y-1/2 text-secondary hover:text-primary-container p-xs flex items-center justify-center rounded focus:outline-none focus:ring-2 focus:ring-primary"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember / Forgot */}
            <div className="flex items-center justify-between mt-xs mb-sm">
              <label className="flex items-center gap-sm cursor-pointer group">
                <input
                  className="w-4 h-4 text-primary-container border-border rounded focus:ring-primary cursor-pointer"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading}
                />
                <span className="font-body-sm text-body-sm text-on-surface-variant group-hover:text-on-surface transition-colors">
                  Remember me
                </span>
              </label>
              <a className="font-body-sm text-body-sm text-primary-container hover:text-primary transition-colors font-semibold" href="#">
                Forgot password?
              </a>
            </div>

            {/* Submit Button */}
            <button
              className="w-full bg-primary-container hover:bg-[#2E5C8A] text-on-primary font-body-md text-body-md font-semibold py-sm px-md rounded-lg transition-colors flex justify-center items-center gap-sm disabled:opacity-50"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          {/* Footer Links */}
          <div className="text-center mt-sm">
            <p className="font-caption text-caption text-secondary">
              Don't have an account?{' '}
              <Link className="text-primary-container hover:text-primary font-semibold transition-colors" href="/signup">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
