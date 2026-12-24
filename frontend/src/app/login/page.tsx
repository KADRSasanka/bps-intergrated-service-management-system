'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { errorMessage, isApiError } from '@/lib/api/errors';
import { homePathFor, safeNext } from '@/lib/roles';

// The demo-account hint is shown only while the mock API is on.
const SHOW_DEMO = process.env.NEXT_PUBLIC_USE_MOCKS === 'true';
const DEMO_USERS = ['admin1', 'clerk1', 'officer_ri', 'customer1'];

interface FieldErrors {
  username?: string;
  password?: string;
}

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
        setFormError(errorMessage(err)); // includes "Invalid username or password." and "Cannot reach the server..."
      }
      setPassword('');
      setSubmitting(false);
    }
  };

  if (!ready || user) {
    return <p className="p-8 text-slate-600">Loading…</p>;
  }

  const inputClass = (hasError: boolean) =>
    `mt-1 block w-full rounded-lg border bg-white px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet ${
      hasError ? 'border-red-500' : 'border-slate-300'
    }`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist p-4 text-slate-900">
      <div className="w-full max-w-sm">
        <header className="mb-6 text-center">
          <p className="text-sm font-medium uppercase tracking-wide text-garnet">Badulla Pradeshiya Sabha</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-oxblood">Integrated Service Management System</h1>
        </header>

        <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-2xl bg-white p-6 shadow">
          <h2 className="text-lg font-semibold">Sign in</h2>

          {formError ? (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </p>
          ) : null}

          <div>
            <label htmlFor="username" className="block text-sm font-medium">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={fieldErrors.username ? 'username-error' : undefined}
              className={inputClass(Boolean(fieldErrors.username))}
            />
            {fieldErrors.username ? (
              <p id="username-error" className="mt-1 text-sm text-red-600">{fieldErrors.username}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium">Password</label>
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
                className={`${inputClass(Boolean(fieldErrors.password))} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 mt-1 mr-2 rounded px-2 text-sm text-garnet focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {fieldErrors.password ? (
              <p id="password-error" className="mt-1 text-sm text-red-600">{fieldErrors.password}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-oxblood px-4 py-2 font-bold uppercase tracking-wider text-white hover:bg-garnet-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {SHOW_DEMO ? (
          <p className="mt-4 text-center text-xs text-slate-600">
            Mock API is on. Try{' '}
            {DEMO_USERS.map((u, i) => (
              <span key={u}>
                <button
                  type="button"
                  onClick={() => setUsername(u)}
                  className="font-mono text-garnet underline"
                >
                  {u}
                </button>
                {i < DEMO_USERS.length - 1 ? ', ' : ''}
              </span>
            ))}
            . Password: <span className="font-mono">Password@123</span>
          </p>
        ) : null}
      </div>
    </main>
  );
}
