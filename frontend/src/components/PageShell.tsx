import type { ReactNode } from 'react';
import { AppHeader } from '@/components/AppHeader';

const pageStyle = {
  backgroundImage:
    'radial-gradient(ellipse 50% 40% at 0% 20%, rgba(114,2,30,0.07), transparent 70%), radial-gradient(ellipse 50% 40% at 100% 90%, rgba(49,46,129,0.08), transparent 70%)',
};

const bannerStyle = {
  backgroundImage:
    'radial-gradient(ellipse 60% 90% at 0% 0%, rgba(114,2,30,0.5), transparent 70%), radial-gradient(ellipse 50% 80% at 100% 100%, rgba(49,46,129,0.35), transparent 70%)',
};

/** Page frame for every signed-in screen: background, navigation bar and content width. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-mist text-slate-900" style={pageStyle}>
      <AppHeader />
      <main className="mx-auto max-w-5xl p-4 sm:p-6">{children}</main>
    </div>
  );
}

/** The navy banner at the top of a page. Extra content (details, descriptions) goes in children. */
export function PageBanner({
  title,
  subtitle,
  className = '',
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section
      className={`rounded-3xl bg-navy p-6 text-mist shadow-[0_18px_40px_rgba(2,6,23,0.2)] sm:p-8 ${className}`}
      style={bannerStyle}
    >
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      {subtitle ? <p className="mt-2 text-sm text-slate-300">{subtitle}</p> : null}
      {children}
    </section>
  );
}
