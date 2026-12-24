'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { errorMessage, isApiError } from '@/lib/api/errors';
import { homePathFor, safeNext } from '@/lib/roles';
import { Eye, EyeOff } from 'lucide-react';

// The demo-account hint is shown only while the mock API is on.
const SHOW_DEMO = process.env.NEXT_PUBLIC_USE_MOCKS === 'true';
const DEMO_USERS = ['admin1', 'clerk1', 'officer_ri', 'customer1'];

interface FieldErrors {
  username?: string;
  password?: string;
}

const labelClass = 'block text-xs font-medium uppercase tracking-wider text-slate-300';

const inputClass = (hasError: boolean) =>
  `mt-2 block w-full rounded-full border bg-black/20 px-5 py-3 text-mist placeholder-slate-400 shadow-[inset_0_2px_5px_rgba(0,0,0,0.35)] transition-colors focus:bg-black/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet-light ${
    hasError ? 'border-red-400' : 'border-white/10 hover:border-white/25'
  }`;

export default function LoginPage() {
  const router = useRouter();
  const { user, ready, login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  // Already signed in, or just signed in: leave this page.
  useEffect(() => {
    if (ready && user) {
      const next = safeNext(new URLSearchParams(window.location.search).get('next'));
      router.replace(next ?? homePathFor(user.role));
    }
  }, [ready, user, router]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const errors: FieldErrors = {};
    if (!username.trim()) errors.username = 'Enter your username.';
    if (!password) errors.password = 'Enter your password.';
    setFieldErrors(errors);
    setFormError('');
    if (errors.username || errors.password) return;

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      // success: the effect above redirects once the user is set
    } catch (err) {
      if (isApiError(err) && err.status === 422 && err.errors) {
        setFieldErrors({ username: err.fieldError('username'), password: err.fieldError('password') });
      } else {
        setFormError(errorMessage(err)); // "Invalid username or password.", "Cannot reach the server..."
      }
      setPassword('');
      setSubmitting(false);
    }
  };

  if (!ready || user) {
    return <p className="p-8 text-slate-600">Loading…</p>;
  }

  return (
    <main
      className="flex min-h-screen flex-col items-center bg-navy px-4 text-mist"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 60% 45% at 15% 0%, rgba(114,2,30,0.45), transparent 70%), radial-gradient(ellipse 55% 45% at 90% 85%, rgba(49,46,129,0.35), transparent 70%), linear-gradient(180deg, #020617 0%, #081425 100%)',
      }}
    >
      <div className="flex w-full flex-1 items-center justify-center py-10">
        <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8">
          <header className="flex flex-col items-center text-center">
            <BrandLogo size={88} />
            <h1 className="mt-4 text-2xl font-semibold tracking-wide">Badulla Pradeshiya Sabha</h1>
            <div className="mt-3 h-px w-16 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            <p className="mt-4 text-xs uppercase tracking-[0.3em] text-slate-300">Service Management System</p>
          </header>

          <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
            {formError ? (
              <p role="alert" className="rounded-2xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
                {formError}
              </p>
            ) : null}

            <div>
              <label htmlFor="username" className={labelClass}>Username</label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                autoFocus
                placeholder="e.g. clerk1"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-invalid={Boolean(fieldErrors.username)}
                aria-describedby={fieldErrors.username ? 'username-error' : undefined}
                className={inputClass(Boolean(fieldErrors.username))}
              />
              {fieldErrors.username ? (
                <p id="username-error" className="mt-2 text-sm text-red-300">{fieldErrors.username}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                  className={`${inputClass(Boolean(fieldErrors.password))} pr-14`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 mt-1/2 flex -translate-y-1/2 items-center justify-center rounded-full p-1.5 text-slate-300 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet-light"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {fieldErrors.password ? (
                <p id="password-error" className="mt-2 text-sm text-red-300">{fieldErrors.password}</p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-garnet px-5 py-3 text-sm font-bold uppercase tracking-wider text-mist shadow-[0_8px_24px_rgba(114,2,30,0.45)] transition-colors hover:bg-garnet-light focus:outline-none focus-visible:ring-2 focus-visible:ring-mist focus-visible:ring-offset-2 focus-visible:ring-offset-navy disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {SHOW_DEMO ? (
            <p className="mt-6 text-center text-xs text-slate-300">
              Mock API is on. Try{' '}
              {DEMO_USERS.map((u, i) => (
                <span key={u}>
                  <button type="button" onClick={() => setUsername(u)} className="font-mono text-mist underline">
                    {u}
                  </button>
                  {i < DEMO_USERS.length - 1 ? ', ' : ''}
                </span>
              ))}
              . Password: <span className="font-mono">Password@123</span>
            </p>
          ) : null}
        </div>
      </div>

      <footer className="w-full max-w-4xl border-t border-white/10 py-6 text-center">
        <p className="text-sm text-slate-300">© {new Date().getFullYear()} Badulla Pradeshiya Sabha. All rights reserved.</p>
        <p className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-400">Integrated Service Management System</p>
      </footer>
    </main>
  );
}