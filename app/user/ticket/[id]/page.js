import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAuthUser } from '@/lib/auth';
import db from '@/lib/db';
import TopBar from '@/app/components/TopBar';

export const dynamic = 'force-dynamic';

export default async function UserTicketDetailPage({ params }) {
  const user = await getAuthUser();
  if (!user) {
    redirect('/login');
  }

  const { id } = await params;
  const ticketId = parseInt(id, 10);

  // Retrieve ticket details
  const ticket = db.prepare(`
    SELECT t.*, u1.name as submitter_name, u2.name as assignee_name
    FROM tickets t
    LEFT JOIN users u1 ON t.submitted_by = u1.id
    LEFT JOIN users u2 ON t.assigned_to = u2.id
    WHERE t.id = ?
  `).get(ticketId);

  if (!ticket) {
    redirect('/user/dashboard');
  }

  // Access check
  if (user.role === 'user' && ticket.submitted_by !== user.id) {
    redirect('/unauthorized');
  }

  // Retrieve status history
  const history = db.prepare(`
    SELECT h.*, u.name as changed_by_name, u.role as changed_by_role
    FROM status_history h
    JOIN users u ON h.changed_by = u.id
    WHERE h.ticket_id = ?
    ORDER BY h.changed_at DESC
  `).all(ticketId);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Bar */}
      <TopBar user={user} />

      {/* Main Content */}
      <main className="ml-[240px] mt-16 p-margin-desktop flex-1">
        <div className="max-w-6xl mx-auto">
          {/* Back Navigation */}
          <Link
            href="/user/dashboard"
            className="inline-flex items-center gap-xs text-secondary hover:text-primary font-body-sm text-body-sm transition-colors mb-lg group"
          >
            <span className="material-symbols-outlined text-[18px] group-hover:-translate-x-1 transition-transform">
              arrow_back
            </span>
            Back to My Tickets
          </Link>

          <div className="flex flex-col md:flex-row gap-xl">
            {/* Left Column (Main Ticket Info) */}
            <div className="w-full md:w-[65%] space-y-lg">
              <div className="flex items-start justify-between gap-md">
                <div>
                  <div className="flex items-center gap-md mb-xs">
                    <h1 className="font-h1 text-h1 text-on-surface">{ticket.title}</h1>
                    {ticket.status === 'Pending' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-warning-container text-warning font-label-caps text-label-caps whitespace-nowrap border border-warning/20">
                        Pending
                      </span>
                    )}
                    {ticket.status === 'In Progress' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-tertiary-container text-tertiary font-label-caps text-label-caps whitespace-nowrap border border-tertiary/20">
                        In Progress
                      </span>
                    )}
                    {ticket.status === 'Resolved' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-success-container text-success font-label-caps text-label-caps whitespace-nowrap border border-success/20">
                        Resolved
                      </span>
                    )}
                  </div>
                  {/* Metadata Row */}
                  <div className="font-body-sm text-body-sm text-secondary flex items-center gap-sm mt-sm">
                    <span>{ticket.category}</span>
                    <span>·</span>
                    <span className={`${ticket.priority === 'high' ? 'text-error' : ticket.priority === 'medium' ? 'text-warning' : 'text-secondary'} font-medium capitalize`}>
                      {ticket.priority} Priority
                    </span>
                    <span>·</span>
                    <span>Submitted {formatDate(ticket.created_at)}</span>
                  </div>
                </div>
              </div>

              {/* Ticket Description */}
              <div className="bg-surface border border-border rounded-xl p-gutter mt-lg">
                <div className="prose prose-sm max-w-none font-body-md text-body-md text-on-surface-variant leading-relaxed space-y-4 whitespace-pre-line">
                  {ticket.description}
                </div>

                {/* Attachments */}
                <div className="mt-lg pt-lg border-t border-border">
                  <h3 className="font-label-caps text-label-caps text-secondary mb-sm uppercase tracking-wider">
                    Attachments
                  </h3>
                  {ticket.attachment_path ? (
                    <div className="flex gap-md">
                      <a
                        href={ticket.attachment_path}
                        download={ticket.attachment_name}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-xs p-2 border border-border rounded-lg bg-surface-container-lowest w-fit hover:bg-surface-container-low transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-secondary text-[18px]">download</span>
                        <span className="font-body-sm text-body-sm text-on-surface hover:underline">
                          {ticket.attachment_name}
                        </span>
                      </a>
                    </div>
                  ) : (
                    <p className="font-body-sm text-body-sm text-secondary italic">No attachments uploaded.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column (Status History Card) */}
            <div className="w-full md:w-[35%]">
              <div className="bg-surface border border-border rounded-xl p-gutter sticky top-24">
                <h2 className="font-h2 text-h2 text-on-surface mb-lg">Status History</h2>
                <div className="relative ml-2 space-y-6">
                  {/* Timeline Line */}
                  <div className="absolute top-2 bottom-2 left-[5px] w-[2px] bg-border z-0"></div>

                  {history.map((log, index) => {
                    const isActive = index === 0;
                    return (
                      <div key={log.id} className="relative z-10 flex gap-md items-start">
                        <div
                          className={`w-3 h-3 rounded-full mt-1 ${
                            isActive
                              ? log.status === 'Resolved'
                                ? 'bg-success'
                                : log.status === 'In Progress'
                                ? 'bg-tertiary'
                                : 'bg-warning'
                              : 'bg-surface border-2 border-border'
                          }`}
                        />
                        <div>
                          <p className={`font-body-md text-body-md font-semibold ${isActive ? 'text-on-surface' : 'text-secondary'}`}>
                            {log.status === 'Pending' ? 'Submitted' : log.status}
                          </p>
                          <p className="font-caption text-caption text-secondary mt-xs">
                            {formatDateTime(log.changed_at)}
                          </p>
                          {log.comment && (
                            <p className="font-body-sm text-body-sm text-on-surface-variant mt-sm bg-surface-container-low p-2 rounded border border-border">
                              {log.comment}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
