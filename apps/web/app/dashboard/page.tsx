'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../api';

type Quiz = { id: string; title: string; description: string; _count: { questions: number } };
type Attempt = { id: string; score: number; maxScore: number; percentage: number; tier: string; createdAt: string; quiz: { title: string } };

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  useEffect(() => {
    api<Quiz[]>('/quizzes').then(setQuizzes).catch(() => (location.href = '/'));
    api<Attempt[]>('/attempts').then(setAttempts).catch(() => undefined);
  }, []);

  const totalAttempts = attempts.length;
  const avgScore = attempts.length > 0
    ? Math.round(attempts.reduce((acc, curr) => acc + curr.percentage, 0) / attempts.length)
    : 0;

  return (
    <main className="min-h-screen bg-[#FAF9F6] p-6 md:p-10 max-w-6xl mx-auto text-[#111]">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
        <div>
          <h1 className="text-5xl font-black uppercase tracking-tighter">
            Dashboard<span className="text-pop">.</span>
          </h1>
          <p className="font-bold text-muted mt-2">Welcome back! Ready for another challenge?</p>
        </div>
        <button
          className="neo bg-pop px-6 py-2 font-black active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          onClick={() => { localStorage.removeItem('token'); location.href = '/'; }}
        >
          LOGOUT
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="neo bg-sun p-6">
          <p className="font-black text-sm uppercase opacity-70">Total Quiz</p>
          <p className="text-4xl font-black">{quizzes.length}</p>
        </div>
        <div className="neo bg-sky p-6">
          <p className="font-black text-sm uppercase opacity-70">Total Attempts</p>
          <p className="text-4xl font-black">{totalAttempts}</p>
        </div>
        <div className="neo bg-mint p-6">
          <p className="font-black text-sm uppercase opacity-70">Avg. Score</p>
          <p className="text-4xl font-black">{avgScore}%</p>
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-10">
        <section className="lg:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-3xl font-black uppercase">Active Quizzes</h2>
            <div className="h-2 grow bg-black"></div>
          </div>

          <div className="grid gap-8">
            {quizzes.map((quiz) => (
              <article key={quiz.id} className="neo bg-white p-6 group hover:-translate-x-1 hover:-translate-y-1 transition-transform">
                <div className="flex justify-between items-start gap-4 mb-4">
                  <h3 className="text-2xl font-black group-hover:text-pop transition-colors">{quiz.title}</h3>
                  <span className="bg-lavender px-3 py-1 font-black text-xs border-2 border-black whitespace-nowrap">
                    {quiz._count.questions} Qs
                  </span>
                </div>
                <p className="font-medium text-gray-700 mb-6 leading-relaxed">
                  {quiz.description}
                </p>
                <Link
                  className="neo bg-mint px-8 py-3 font-black inline-block hover:bg-[#4ade80] transition-colors"
                  href={`/quiz/${quiz.id}`}
                >
                  START CHALLENGE →
                </Link>
              </article>
            ))}
          </div>
        </section>

        <aside>
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-3xl font-black uppercase">History</h2>
            <div className="h-2 grow bg-black"></div>
          </div>

          <div className="flex flex-col gap-4">
            {attempts.length === 0 && (
              <div className="neo bg-white p-6 border-dashed border-4">
                <p className="font-bold opacity-50 italic">No records found yet.</p>
              </div>
            )}
            {attempts.map((attempt) => (
              <Link
                key={attempt.id}
                href={`/results/${attempt.id}`}
                className="neo bg-white p-4 hover:bg-yellow-50 transition-colors block border-2 border-black"
              >
                <div className="flex justify-between items-center gap-3 mb-2">
                  <span className="font-black truncate max-w-37.5">{attempt.quiz.title}</span>
                  <span className="text-[10px] font-bold bg-black text-white px-2 py-0.5">
                    {attempt.tier}
                  </span>
                </div>
                <div className="flex justify-between items-end">
                  <div className="text-xs font-bold text-muted">
                    {new Date(attempt.createdAt).toLocaleDateString('id-ID')}
                  </div>
                  <div className="text-lg font-black text-pop">
                    {attempt.percentage}%
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
