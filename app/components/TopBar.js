"use client";

export default function TopBar({ user, searchVal, onSearchChange }) {
  if (!user) return null;

  // Calculate initials from name (e.g., "Mubeen Irshad" -> "MI")
  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <header className="fixed top-0 right-0 w-[calc(100%-240px)] h-16 bg-surface border-b border-border flex justify-between items-center px-margin-desktop z-40">
      <div className="flex-1">
        {/* Placeholder or dynamic context label */}
        <span className="font-body-sm text-body-sm text-secondary font-semibold uppercase tracking-wider">
          {user.role === 'admin' ? 'Admin Access' : user.role === 'staff' ? 'Staff Queue' : 'Department Portal'}
        </span>
      </div>
      <div className="flex items-center gap-lg">
        {/* Search Bar */}
        {onSearchChange && (
          <div className="relative flex items-center bg-surface-container-low rounded-full px-sm py-xs border border-border focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 w-64">
            <span className="material-symbols-outlined text-secondary ml-xs">search</span>
            <input
              type="text"
              value={searchVal || ''}
              onChange={(e) => onSearchChange(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-body-sm font-body-sm text-on-surface w-full py-xs px-sm focus:outline-none"
              placeholder="Search tickets..."
            />
          </div>
        )}
        
        {/* Actions */}
        <button className="text-secondary hover:text-primary transition-colors flex items-center justify-center p-xs rounded-full hover:bg-neutral-bg">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <button className="text-secondary hover:text-primary transition-colors flex items-center justify-center p-xs rounded-full hover:bg-neutral-bg">
          <span className="material-symbols-outlined">help_outline</span>
        </button>

        {/* Profile Initials */}
        <div className="w-8 h-8 rounded-full bg-primary-container text-surface-container-lowest flex items-center justify-center font-bold font-body-sm border border-border" title={`${user.name} (${user.role})`}>
          {getInitials(user.name)}
        </div>
      </div>
    </header>
  );
}
