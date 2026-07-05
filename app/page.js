import { getAuthUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function IndexPage() {
  const user = await getAuthUser();

  if (!user) {
    redirect('/login');
  }

  if (user.role === 'admin') {
    redirect('/admin/dashboard');
  } else if (user.role === 'staff') {
    redirect('/staff/dashboard');
  } else {
    redirect('/user/dashboard');
  }
}
