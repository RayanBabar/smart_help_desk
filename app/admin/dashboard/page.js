import { getAuthUser } from '@/lib/auth';
import db from '@/lib/db';
import AdminDashboardClient from './AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const user = await getAuthUser();

  // Load all tickets from SQLite database
  const tickets = db.prepare(`
    SELECT t.*, u1.name as submitter_name, u2.name as assignee_name
    FROM tickets t
    LEFT JOIN users u1 ON t.submitted_by = u1.id
    LEFT JOIN users u2 ON t.assigned_to = u2.id
    ORDER BY t.created_at DESC
  `).all();

  // Load all staff members
  const staffList = db.prepare(`
    SELECT id, name FROM users WHERE role = 'staff' ORDER BY name ASC
  `).all();

  return (
    <AdminDashboardClient
      user={user}
      initialTickets={tickets}
      staffList={staffList}
    />
  );
}
