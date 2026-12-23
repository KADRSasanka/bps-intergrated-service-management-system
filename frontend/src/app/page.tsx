'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { homePathFor } from '@/lib/roles';

// "/" only decides where to go: signed in -> home for the role, otherwise -> /login.
export default function Home() {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    router.replace(user ? homePathFor(user.role) : '/login');
  }, [ready, user, router]);

  return <p className="p-8 text-slate-600">Loading…</p>;
}
