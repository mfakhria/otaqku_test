'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { API_URL, api, token } from '../../api';
import { PerformanceChart } from '../../performance-chart';

type Attempt = {
  id: string;
  score: number;
  maxScore: number;
  percentage: number;
  tier: string;
  createdAt: string;
  quiz: { title: string };
  insights: { strongestArea: string; focusArea: string; summary: string };
  categories: { category: string; percentage: number; score: number; maxScore: number }[];
  answers: { id: string; text: string; selectedOption: string; correctOption: string; isCorrect: boolean; pointsAwarded: number; maxPoints: number; category: string }[];
};

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    api<Attempt>(`/attempts/${id}`).then(setAttempt).catch(() => (location.href = '/'));
  }, [id]);

  async function downloadPdf() {
    setIsDownloading(true);
    try {
      const response = await fetch(`${API_URL}/api/attempts/${id}/pdf`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `otaqku-report-${id}.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsDownloading(false);
    }
  }

  if (!attempt) return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
      <div className="neo bg-sun p-8 animate-bounce">
        <p className="text-2xl font-black">ANALYZING RESULTS...</p>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-6 sm:p-8 md:p-10 max-w-6xl mx-auto text-[#111] overflow-x-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <Link href="/dashboard" className="neo bg-white px-4 py-2 font-black hover:bg-yellow-50 transition-colors">
          ← BACK TO DASHBOARD
        </Link>
        <button
          className={`neo px-6 py-2 font-black transition-all disabled:cursor-not-allowed ${isDownloading ? 'bg-gray-200' : 'bg-sky hover:translate-x-1 hover:translate-y-1'}`}
          onClick={downloadPdf}
          disabled={isDownloading}
        >
          {isDownloading ? 'GENERATING...' : 'DOWNLOAD PDF REPORT'}
        </button>
      </div>

      <section className="neo bg-sun p-5 sm:p-8 mb-8 md:mb-10 relative overflow-hidden">
        <div className="relative z-10">
          <span className="bg-black text-white px-3 py-1 font-black text-xs uppercase tracking-widest">
            QUIZ COMPLETED
          </span>
          <h1 className="text-4xl sm:text-5xl font-black mt-4 uppercase tracking-tighter italic wrap-break-word">
            {attempt.quiz.title}
          </h1>
          <p className="mt-2 font-bold text-black/70">
            Achieved on {new Date(attempt.createdAt).toLocaleDateString('id-ID', { dateStyle: 'full' })}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mt-8 md:mt-10">
            <div className="neo bg-white p-4 md:p-6 group">
              <p className="text-xs font-black uppercase text-muted mb-1">Final Score</p>
              <p className="text-4xl font-black">{attempt.score}<span className="text-lg opacity-50">/{attempt.maxScore}</span></p>
            </div>
            <div className="neo bg-white p-4 md:p-6">
              <p className="text-xs font-black uppercase text-muted mb-1">Accuracy</p>
              <p className="text-4xl font-black text-pop">{attempt.percentage}%</p>
            </div>
            <div className="neo bg-white p-4 md:p-6">
              <p className="text-xs font-black uppercase text-muted mb-1">Performance Tier</p>
              <p className="text-4xl font-black text-mint uppercase">{attempt.tier}</p>
            </div>
          </div>
        </div>
        <div className="absolute -right-6 sm:-right-10 -bottom-8 sm:-bottom-10 text-[7rem] sm:text-[12rem] font-black opacity-10 select-none pointer-events-none">
          {attempt.percentage}%
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-10">
        <section className="flex flex-col gap-8">
          <div className="neo bg-white p-4 md:p-6 h-fit">
            <h2 className="text-xl sm:text-2xl font-black mb-6 uppercase border-b-4 border-black inline-block">
              Category Breakdown
            </h2>
            <PerformanceChart data={attempt.categories} />
          </div>

          <div className="neo bg-lavender p-4 md:p-6">
            <h2 className="text-xl sm:text-2xl font-black mb-4 uppercase">AI Insights</h2>
            <div className="space-y-4">
              <div className="bg-mint p-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-xs font-black uppercase opacity-60">Strength</p>
                <p className="font-bold">{attempt.insights.strongestArea}</p>
              </div>
              <div className="bg-pop p-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-xs font-black uppercase opacity-60">Improvement</p>
                <p className="font-bold">{attempt.insights.focusArea}</p>
              </div>
              <div className="bg-white p-4 border-2 border-black">
                <p className="text-xs font-black uppercase opacity-60 mb-1">Recommendation</p>
                <p className="font-medium leading-relaxed italic">&quot;{attempt.insights.summary}&quot;</p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl sm:text-3xl font-black mb-6 uppercase italic">
            Question Review<span className="text-pop">.</span>
          </h2>
          <div className="space-y-6">
            {attempt.answers.map((answer, idx) => (
              <article key={answer.id} className="neo bg-white overflow-hidden group">
                <div className={`p-4 border-b-2 border-black flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4 ${answer.isCorrect ? 'bg-mint' : 'bg-pop'}`}>
                  <span className="font-black">QUESTION #{idx + 1}</span>
                  <span className="bg-white px-2 py-1 text-xs font-black border-2 border-black">
                    {answer.isCorrect ? 'CORRECT' : 'INCORRECT'}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-4">{answer.text}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-4">
                    <div className="p-2 bg-gray-100 border-2 border-black">
                      <p className="text-[10px] font-black uppercase opacity-50">Your Answer</p>
                      <p className="font-bold">{answer.selectedOption}</p>
                    </div>
                    <div className="p-2 bg-yellow-50 border-2 border-black">
                      <p className="text-[10px] font-black uppercase opacity-50">Correct Answer</p>
                      <p className="font-bold">{answer.correctOption}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                    <span className="text-[10px] font-black uppercase text-muted">{answer.category}</span>
                    <span className="font-black text-sm">{answer.pointsAwarded}/{answer.maxPoints} PTS</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
