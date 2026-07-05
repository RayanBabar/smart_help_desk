"use client";

import { useRouter } from 'next/navigation';

export default function UnauthorizedPage() {
  const router = useRouter();

  const handleBackToDashboard = () => {
    router.refresh();
    router.push('/');
  };

  return (
    <div className="w-full bg-background min-h-screen flex items-center justify-center p-margin-mobile md:p-margin-desktop antialiased">
      <main className="w-full max-w-[672px] flex flex-col items-center justify-center text-center">
        {/* Large Icon */}
        <div className="mb-lg flex items-center justify-center w-32 h-32 rounded-full bg-surface-container-low border border-border shadow-sm">
          <span className="material-symbols-outlined text-[64px] text-secondary" style={{ fontVariationSettings: "'FILL' 0" }}>
            lock
          </span>
        </div>
        
        {/* Headline */}
        <h1 className="font-h1-mobile text-h1-mobile md:font-h1 md:text-h1 text-on-surface mb-md">
          You don't have access to this page
        </h1>
        
        {/* Body Text */}
        <p className="font-body-md text-body-md text-on-secondary-container max-w-[512px] mx-auto mb-xl">
          Your account doesn't have permission to view this. If you think this is a mistake, contact your administrator.
        </p>
        
        {/* Primary Action */}
        <button
          onClick={handleBackToDashboard}
          className="inline-flex items-center justify-center bg-primary-container text-on-primary font-label-caps text-label-caps uppercase px-lg py-sm rounded transition-colors duration-200 hover:bg-[#2E5C8A] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer"
          type="button"
        >
          Back to My Dashboard
        </button>
      </main>
    </div>
  );
}
