'use client';

import Link from 'next/link';
import { ArrowRight, Building2, CalendarCheck, type LucideIcon } from 'lucide-react';
import { PageBanner, PageShell } from '@/components/PageShell';
import { RequireAuth } from '@/components/RequireAuth';
import { StatsBand } from '@/components/StatsBand';
import { useAuth } from '@/context/AuthContext';
import { card, cardHover } from '@/lib/ui';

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
      className={`group flex items-start gap-4 p-5 ${card} ${cardHover} focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet`}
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
    <PageShell>
      <PageBanner title={`Welcome, ${user.username}`}>
        <dl className="mt-5 flex flex-wrap gap-x-12 gap-y-3 border-t border-white/10 pt-4 text-sm">
          <DetailItem label="Role" value={user.role} />
          {user.designation ? <DetailItem label="Designation" value={user.designation} /> : null}
          {user.customerId ? <DetailItem label="Customer no." value={user.customerId} /> : null}
        </dl>
      </PageBanner>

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
          <p className={`${card} p-5 text-sm text-slate-600`}>Your screens are coming next.</p>
        ) : null}
      </div>

      <StatsBand className="mt-6" />
    </PageShell>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
