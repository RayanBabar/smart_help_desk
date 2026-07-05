"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import TopBar from '@/app/components/TopBar';

export default function SubmitTicketPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [attachment, setAttachment] = useState(null);
  
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  // We can fetch the user details or decode client-side. Since we want initials, let's load them on mount
  useEffect(() => {
    // Quick load user from a cookie or session decode
    const loadUser = async () => {
      try {
        // Fetch tickets list will fail if not authenticated, but we can do a quick check
        const res = await fetch('/api/tickets');
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        setUser({ name: 'Mubeen Irshad', role: 'user' });
      } catch (err) {
        console.error(err);
      }
    };
    loadUser();
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSubmitError('');

    const newErrors = {};
    if (!title.trim()) newErrors.title = 'This field is required.';
    if (!description.trim()) newErrors.description = 'This field is required.';
    if (!category) newErrors.category = 'Please select a category.';
    if (!priority) newErrors.priority = 'Please select a priority.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('priority', priority);
      if (attachment) {
        formData.append('attachment', attachment);
      }

      const res = await fetch('/api/tickets', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Failed to submit ticket');
      } else {
        router.refresh();
        router.push('/user/dashboard');
      }
    } catch (err) {
      console.error('Submit ticket error:', err);
      setSubmitError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Bar */}
      <TopBar user={user || { name: 'User', role: 'user' }} />

      {/* Main Content Canvas */}
      <main className="ml-[240px] mt-16 p-margin-desktop flex-1 flex justify-center bg-neutral-bg">
        <div className="w-full max-w-[640px] flex flex-col gap-xl pb-2xl">
          {/* Main Form State */}
          <div className="bg-surface border border-border rounded-xl p-xl shadow-sm">
            <div className="mb-lg">
              <h1 className="font-h1 text-h1 text-primary mb-xs">Submit a New Ticket</h1>
              <p className="font-body-sm text-body-sm text-secondary">
                Describe the issue and we'll route it to the right technician.
              </p>
            </div>
            
            {submitError && (
              <div className="bg-error-container text-error px-md py-sm rounded-lg flex items-start gap-sm border border-error/20 mb-lg">
                <span className="material-symbols-outlined text-error mt-xs" style={{ fontSize: '20px' }}>
                  error
                </span>
                <p className="font-body-sm text-body-sm pt-xs">{submitError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
              {/* Title Input */}
              <div className="flex flex-col gap-xs relative">
                <label
                  className={`font-label-caps text-label-caps uppercase ${errors.title ? 'text-error' : 'text-on-surface'}`}
                  htmlFor="ticket-title"
                >
                  Title {errors.title && <span className="text-error">*</span>}
                </label>
                <input
                  className={`w-full border rounded-lg px-md py-sm bg-surface text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow placeholder:text-secondary-fixed-dim ${
                    errors.title ? 'border-2 border-error bg-error-container/10 pr-10' : 'border-border'
                  }`}
                  id="ticket-title"
                  placeholder="e.g., Lab PC #12 won't power on"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={loading}
                />
                {errors.title && (
                  <>
                    <span className="material-symbols-outlined text-error absolute right-md top-[34px]">error</span>
                    <p className="font-caption text-caption text-error flex items-center gap-xs mt-xs">
                      {errors.title}
                    </p>
                  </>
                )}
              </div>

              {/* Description Textarea */}
              <div className="flex flex-col gap-xs relative">
                <label
                  className={`font-label-caps text-label-caps uppercase ${errors.description ? 'text-error' : 'text-on-surface'}`}
                  htmlFor="ticket-desc"
                >
                  Description {errors.description && <span className="text-error">*</span>}
                </label>
                <textarea
                  className={`w-full border rounded-lg px-md py-sm bg-surface text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow placeholder:text-secondary-fixed-dim resize-y ${
                    errors.description ? 'border-2 border-error bg-error-container/10 pr-10' : 'border-border'
                  }`}
                  id="ticket-desc"
                  placeholder="Include location, error messages, and when the issue started"
                  rows="4"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={loading}
                />
                {errors.description && (
                  <>
                    <span className="material-symbols-outlined text-error absolute right-md top-[34px]">error</span>
                    <p className="font-caption text-caption text-error flex items-center gap-xs mt-xs">
                      {errors.description}
                    </p>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                {/* Category Dropdown */}
                <div className="flex flex-col gap-xs">
                  <label
                    className={`font-label-caps text-label-caps uppercase ${errors.category ? 'text-error' : 'text-on-surface'}`}
                    htmlFor="ticket-cat"
                  >
                    Category
                  </label>
                  <select
                    className={`w-full border rounded-lg px-md py-sm bg-surface text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow cursor-pointer ${
                      errors.category ? 'border-2 border-error bg-error-container/10' : 'border-border'
                    }`}
                    id="ticket-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    disabled={loading}
                  >
                    <option value="">Select Category</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Network">Network</option>
                    <option value="Software">Software</option>
                    <option value="Account Access">Account Access</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.category && (
                    <p className="font-caption text-caption text-error flex items-center gap-xs mt-xs">
                      {errors.category}
                    </p>
                  )}
                </div>

                {/* Priority Dropdown */}
                <div className="flex flex-col gap-xs">
                  <label
                    className={`font-label-caps text-label-caps uppercase ${errors.priority ? 'text-error' : 'text-on-surface'}`}
                    htmlFor="ticket-priority"
                  >
                    Priority
                  </label>
                  <select
                    className={`w-full border rounded-lg px-md py-sm bg-surface text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow cursor-pointer ${
                      errors.priority ? 'border-2 border-error bg-error-container/10' : 'border-border'
                    }`}
                    id="ticket-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    disabled={loading}
                  >
                    <option value="">Select Priority</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                  {errors.priority && (
                    <p className="font-caption text-caption text-error flex items-center gap-xs mt-xs">
                      {errors.priority}
                    </p>
                  )}
                </div>
              </div>

              {/* Attachment Optional Input */}
              <div className="flex flex-col gap-xs">
                <label className="font-label-caps text-label-caps text-on-surface uppercase" htmlFor="ticket-attachment">
                  Attachment (Optional)
                </label>
                <div className="w-full border border-border border-dashed rounded-lg p-lg bg-surface flex flex-col items-center justify-center text-center hover:bg-surface-container-low transition-colors cursor-pointer relative group">
                  <input
                    type="file"
                    id="ticket-attachment"
                    onChange={(e) => setAttachment(e.target.files[0] || null)}
                    disabled={loading}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <span className="material-symbols-outlined text-[36px] text-outline group-hover:text-primary transition-colors mb-sm">
                    cloud_upload
                  </span>
                  <p className="font-body-md text-body-md text-on-surface font-medium">
                    {attachment ? attachment.name : 'Click to upload a file'}
                  </p>
                  <p className="font-caption text-caption text-secondary mt-xs">
                    {attachment ? `${(attachment.size / 1024).toFixed(1)} KB` : 'PDF, DOCX, PNG, JPG, or GIF up to 5MB'}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-md mt-sm pt-lg border-t border-border">
                <Link
                  href="/user/dashboard"
                  className="px-[12px] py-[8px] border border-primary text-primary bg-surface rounded-lg font-label-caps text-label-caps hover:bg-neutral-bg transition-colors flex items-center justify-center"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-[12px] py-[8px] bg-primary-container text-on-primary border border-transparent rounded-lg font-label-caps text-label-caps hover:bg-[#2E5C8A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
