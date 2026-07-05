import Sidebar from '@/app/components/Sidebar';
import { getAuthUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function StaffLayout({ children }) {
  const user = await getAuthUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role !== 'staff' && user.role !== 'admin') {
    redirect('/unauthorized');
  }

  return (
    <div className="h-full bg-neutral-bg text-on-surface antialiased flex min-h-screen">
      <Sidebar user={user} />
      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}
