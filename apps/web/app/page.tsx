'use client';

import { useState } from 'react';
import { api } from './api';

type AuthResponse = { accessToken: string; user: { name: string; email: string } };

export default function Home() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('Demo User');
  const [email, setEmail] = useState('demo@otaqku.test');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    setLoading(true);
    try {
      const body = mode === 'register' ? { name, email, password } : { email, password };
      const result = await api<AuthResponse>(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(body)
      });
      localStorage.setItem('token', result.accessToken);
      location.href = '/dashboard';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-6 sm:p-8 md:p-12 flex flex-col md:grid md:grid-cols-2 gap-8 md:gap-12 items-center max-w-7xl mx-auto overflow-x-hidden">
      <section className="relative w-full">
        <div className="absolute -top-10 -left-10 w-32 h-32 bg-lavender rounded-full opacity-50 blur-3xl -z-10"></div>

        <div className="inline-flex items-center gap-2 neo bg-mint px-3 sm:px-4 py-2 font-black mb-6 md:mb-8 -rotate-2 text-sm sm:text-base">
          <span className="text-xl">⚡</span> otaQku QUIZ
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-8xl font-black leading-none tracking-tighter uppercase italic wrap-break-word">
          Quiz<span className="text-pop">.</span><br />
          Analyze<span className="text-sky">.</span><br />
          Export<span className="text-sun">.</span>
        </h1>

        <p className="text-lg sm:text-xl md:text-2xl mt-6 md:mt-8 max-w-lg font-bold leading-relaxed">
          Level up your knowledge. Get <span className="underline decoration-pop decoration-4">detailed analysis</span> and pro-grade <span className="underline decoration-sky decoration-4">PDF reports</span> instantly.
        </p>

        <div className="mt-8 md:mt-10 flex gap-3 sm:gap-4 flex-wrap">
          <div className="neo bg-white px-4 py-2 font-black text-sm uppercase">NextJS 15</div>
          <div className="neo bg-white px-4 py-2 font-black text-sm uppercase">NestJS</div>
          <div className="neo bg-white px-4 py-2 font-black text-sm uppercase">Postgres</div>
        </div>
      </section>

      <section className="w-full max-w-md relative">
        <div className="absolute inset-0 bg-black translate-x-3 translate-y-3 -z-10"></div>

        <div className="neo bg-sun p-5 sm:p-8 md:p-10 relative">
          <header className="flex gap-2 mb-8 bg-black p-1">
            <button
              className={`flex-1 py-3 font-black uppercase text-sm transition-all ${mode === 'login' ? 'bg-pop text-white -translate-x-0.5 -translate-y-0.5 shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]' : 'bg-transparent text-white'}`}
              onClick={() => setMode('login')}
            >
              Login
            </button>
            <button
              className={`flex-1 py-3 font-black uppercase text-sm transition-all ${mode === 'register' ? 'bg-pop text-white -translate-x-0.5 -translate-y-0.5 shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]' : 'bg-transparent text-white'}`}
              onClick={() => setMode('register')}
            >
              Register
            </button>
          </header>

          <div className="space-y-5">
            {mode === 'register' && (
              <div>
                <label className="block font-black uppercase text-xs mb-1">Full Name</label>
                <input
                  className="w-full neo p-3 bg-white focus:outline-none focus:ring-2 ring-pop transition-all"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name..."
                />
              </div>
            )}

            <div>
              <label className="block font-black uppercase text-xs mb-1">Email Address</label>
              <input
                className="w-full neo p-3 bg-white focus:outline-none focus:ring-2 ring-pop transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block font-black uppercase text-xs mb-1">Password</label>
              <input
                className="w-full neo p-3 bg-white focus:outline-none focus:ring-2 ring-pop transition-all"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="bg-pop text-white neo p-3 text-sm font-black flex items-center gap-2">
                <span>⚠️</span> {error.toUpperCase()}
              </div>
            )}

            <button
              disabled={loading}
              className={`w-full neo p-4 font-black uppercase text-lg transition-all flex justify-center items-center gap-2 disabled:cursor-not-allowed ${loading ? 'bg-gray-300' : 'bg-mint hover:translate-x-1 hover:translate-y-1 hover:shadow-none'}`}
              onClick={submit}
            >
              {loading ? 'Processing...' : mode === 'login' ? 'Enter Dashboard →' : 'Create My Account →'}
            </button>
          </div>

          <p className="text-center mt-6 text-xs font-bold opacity-60 uppercase tracking-widest">
            {mode === 'login' ? "Don't have an account? Switch to Register" : 'Already registered? Switch to Login'}
          </p>
        </div>
      </section>
    </main>
  );
}
