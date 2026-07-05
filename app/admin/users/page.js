import { getAuthUser } from '@/lib/auth';
import db from '@/lib/db';
import AdminUsersClient from './AdminUsersClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const user = await getAuthUser();

  // Load all users from SQLite database
  const users = db.prepare(`
    SELECT id, name, email, role, created_at
    FROM users
    ORDER BY role ASC, name ASC
  `).all();

  return <AdminUsersClient user={user} initialUsers={users} />;
}
