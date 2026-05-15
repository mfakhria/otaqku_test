'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '../../api';

type Question = { id: string; text: string; category: string; points: number; options: { label: string; text: string }[] };
type Quiz = { id: string; title: string; description: string; questions: Question[] };

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  useEffect(() => { api<Quiz>(`/quizzes/${id}`).then(setQuiz).catch(() => (location.href = '/')); }, [id]);

  async function submit() {
    if (!quiz) return;
    setError('');
    if (Object.keys(answers).length !== quiz.questions.length) {
      setError('Answer all questions before batch submission.');
      return;
    }
    const result = await api<{ id: string }>(`/quizzes/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers: Object.entries(answers).map(([questionId, selectedOption]) => ({ questionId, selectedOption })) })
    });
    location.href = `/results/${result.id}`;
  }

  if (!quiz) return <main className="p-10 font-black">Loading...</main>;

  return (
    <main className="p-6 md:p-10 max-w-5xl mx-auto">
      <Link href="/dashboard" className="font-black underline">← Dashboard</Link>
      <h1 className="text-4xl font-black my-6">{quiz.title}</h1>
      <div className="grid gap-6">
        {quiz.questions.map((question, index) => (
          <section key={question.id} className="neo bg-white p-5">
            <p className="font-black text-xl">{index + 1}. {question.text}</p>
            <p className="font-bold mb-4">{question.category} · {question.points} pts</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {question.options.map((option) => (
                <label key={option.label} className={`neo p-3 cursor-pointer ${answers[question.id] === option.label ? 'bg-sun' : 'bg-paper'}`}>
                  <input className="mr-2" type="radio" name={question.id} onChange={() => setAnswers((old) => ({ ...old, [question.id]: option.label }))} />
                  <b>{option.label}.</b> {option.text}
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>
      {error && <p className="neo bg-pop p-4 mt-6 font-bold">{error}</p>}
      <button className="btn bg-mint mt-6" onClick={submit}>Submit All Answers</button>
    </main>
  );
}
