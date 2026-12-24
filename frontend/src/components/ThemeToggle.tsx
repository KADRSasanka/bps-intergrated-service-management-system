'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  // The script in layout.tsx sets the class before React loads.
  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      // storage blocked: the choice lasts until reload
    }
    setDark(next);
  };

  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button type="button" onClick={toggle} className="theme-toggle" aria-label={label} title={label}>
      {dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
    </button>
  );
}