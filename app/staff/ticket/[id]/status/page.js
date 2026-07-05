import { redirect } from 'next/navigation';
import { getAuthUser } from '@/lib/auth';
import db from '@/lib/db';
import StaffTicketUpdateClient from './StaffTicketUpdateClient';

export const dynamic = 'force-dynamic';

export default async function StaffTicketDetailPage({ params }) {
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
    redirect('/staff/dashboard');
  }

  // Access check: only assigned staff or admin can access
  if (user.role === 'staff' && ticket.assigned_to !== user.id) {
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

  return (
    <StaffTicketUpdateClient
      user={user}
      ticket={ticket}
      initialHistory={history}
    />
  );
}
