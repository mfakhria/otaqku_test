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

  useEffect(() => { api<Attempt>(`/attempts/${id}`).then(setAttempt).catch(() => (location.href = '/')); }, [id]);

  async function downloadPdf() {
    const response = await fetch(`${API_URL}/api/attempts/${id}/pdf`, { headers: { Authorization: `Bearer ${token()}` } });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `otaqku-report-${id}.pdf`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (!attempt) return <main className="p-10 font-black">Loading...</main>;

  return (
    <main className="p-6 md:p-10 max-w-6xl mx-auto">
      <Link href="/dashboard" className="font-black underline">← Dashboard</Link>
      <section className="neo bg-sun p-6 my-6">
        <h1 className="text-4xl font-black">{attempt.quiz.title}</h1>
        <p className="mt-3 font-bold">Completed: {new Date(attempt.createdAt).toLocaleString()}</p>
        <div className="grid md:grid-cols-3 gap-4 mt-6">
          <div className="neo bg-white p-4"><b>Score</b><p className="text-3xl font-black">{attempt.score}/{attempt.maxScore}</p></div>
          <div className="neo bg-white p-4"><b>Percentage</b><p className="text-3xl font-black">{attempt.percentage}%</p></div>
          <div className="neo bg-white p-4"><b>Tier</b><p className="text-3xl font-black">{attempt.tier}</p></div>
        </div>
      </section>

      <PerformanceChart data={attempt.categories} />

      <section className="grid md:grid-cols-3 gap-4 my-6">
        <p className="neo bg-mint p-4 font-black">{attempt.insights.strongestArea}</p>
        <p className="neo bg-pop p-4 font-black">{attempt.insights.focusArea}</p>
        <p className="neo bg-white p-4 font-bold">{attempt.insights.summary}</p>
      </section>

      <button className="btn bg-sky mb-8" onClick={downloadPdf}>Download Server PDF</button>

      <section className="grid gap-4">
        {attempt.answers.map((answer) => (
          <article key={answer.id} className={`neo p-4 ${answer.isCorrect ? 'bg-mint' : 'bg-pop'}`}>
            <h2 className="font-black">{answer.text}</h2>
            <p>Selected: <b>{answer.selectedOption}</b> · Correct: <b>{answer.correctOption}</b></p>
            <p>{answer.pointsAwarded}/{answer.maxPoints} pts · {answer.category}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
