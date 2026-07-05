import { getAuthUser } from '@/lib/auth';
import db from '@/lib/db';
import UserDashboardClient from './UserDashboardClient';

export const dynamic = 'force-dynamic';

export default async function UserDashboardPage() {
  const user = await getAuthUser();

  // Load user tickets from SQLite database
  const tickets = db.prepare(`
    SELECT t.*, u1.name as submitter_name, u2.name as assignee_name
    FROM tickets t
    LEFT JOIN users u1 ON t.submitted_by = u1.id
    LEFT JOIN users u2 ON t.assigned_to = u2.id
    WHERE t.submitted_by = ?
    ORDER BY t.created_at DESC
  `).all(user.id);

  return <UserDashboardClient user={user} initialTickets={tickets} />;
}
