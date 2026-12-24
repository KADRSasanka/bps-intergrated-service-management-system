'use client';

import Link from 'next/link';
import { ArrowRight, Building2, CalendarCheck, type LucideIcon } from 'lucide-react';
import { AppHeader } from '@/components/AppHeader';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/context/AuthContext';

interface ScreenCardProps {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

function ScreenCard({ href, icon: Icon, title, description }: ScreenCardProps) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white/70 p-5 shadow-[0_8px_30px_rgba(2,6,23,0.06)] backdrop-blur transition hover:border-garnet/40 hover:shadow-[0_12px_36px_rgba(2,6,23,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet"
    >
      <div className="rounded-xl bg-garnet/10 p-3 text-garnet">
        <Icon size={22} aria-hidden />
      </div>
      <div className="flex-1">
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>
      <ArrowRight
        size={18}
        aria-hidden
        className="mt-1 text-slate-400 transition group-hover:translate-x-1 group-hover:text-garnet motion-reduce:transform-none"
      />
    </Link>
  );
}

function DetailItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt className="text-slate-400">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  if (!user) return null;

  const canSeeHalls = ['Customer', 'Subject Clerk', 'Admin'].includes(user.role);
  const canSeeReservations = ['Subject Clerk', 'Admin'].includes(user.role);

  return (
    <div
      className="min-h-screen bg-mist text-slate-900"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 50% 40% at 0% 20%, rgba(114,2,30,0.07), transparent 70%), radial-gradient(ellipse 50% 40% at 100% 90%, rgba(49,46,129,0.08), transparent 70%)',
      }}
    >
      <AppHeader />
      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <section
          className="rounded-3xl bg-navy p-6 text-mist shadow-[0_18px_40px_rgba(2,6,23,0.2)] sm:p-8"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 60% 90% at 0% 0%, rgba(114,2,30,0.5), transparent 70%), radial-gradient(ellipse 50% 80% at 100% 100%, rgba(49,46,129,0.35), transparent 70%)',
          }}
        >
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Welcome, {user.username}</h1>
          <dl className="mt-5 flex flex-wrap gap-x-12 gap-y-3 border-t border-white/10 pt-4 text-sm">
            <DetailItem label="Role" value={user.role} />
            {user.designation ? <DetailItem label="Designation" value={user.designation} /> : null}
            {user.customerId ? <DetailItem label="Customer no." value={user.customerId} /> : null}
          </dl>
        </section>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {canSeeHalls ? (
            <ScreenCard
              href="/halls"
              icon={Building2}
              title="Halls and reservations"
              description="See halls, check availability and request a reservation."
            />
          ) : null}
          {canSeeReservations ? (
            <ScreenCard
              href="/clerk/reservations"
              icon={CalendarCheck}
              title="Reservation requests"
              description="Approve requests, record advance payments and cancel reservations."
            />
          ) : null}
          {!canSeeHalls && !canSeeReservations ? (
            <p className="rounded-2xl border border-slate-200/80 bg-white/70 p-5 text-sm text-slate-600">
              Your screens are coming next.
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}