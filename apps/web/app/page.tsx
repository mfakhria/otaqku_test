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

  async function submit() {
    setError('');
    try {
      const body = mode === 'register' ? { name, email, password } : { email, password };
      const result = await api<AuthResponse>(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(body) });
      localStorage.setItem('token', result.accessToken);
      location.href = '/dashboard';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  }

  return (
    <main className="min-h-screen p-6 md:p-12 grid md:grid-cols-2 gap-8 items-center">
      <section>
        <p className="inline-block neo bg-mint px-4 py-2 font-black mb-6">otaQku Technical Test</p>
        <h1 className="text-5xl md:text-7xl font-black leading-none">Quiz. Analyze. Export.</h1>
        <p className="text-xl mt-6 max-w-xl">Take a protected quiz, get detailed category analysis, then download a server-generated PDF report with chart data.</p>
      </section>

      <section className="neo bg-sun p-6 md:p-8">
        <div className="flex gap-3 mb-6">
          <button className={`btn ${mode === 'login' ? 'bg-pop' : 'bg-white'}`} onClick={() => setMode('login')}>Login</button>
          <button className={`btn ${mode === 'register' ? 'bg-pop' : 'bg-white'}`} onClick={() => setMode('register')}>Register</button>
        </div>
        {mode === 'register' && <input className="w-full neo p-3 mb-4" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />}
        <input className="w-full neo p-3 mb-4" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
        <input className="w-full neo p-3 mb-4" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
        {error && <p className="bg-pop neo p-3 mb-4 text-sm font-bold">{error}</p>}
        <button className="btn bg-mint w-full" onClick={submit}>{mode === 'login' ? 'Enter Dashboard' : 'Create Account'}</button>
      </section>
    </main>
  );
}
