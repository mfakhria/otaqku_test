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
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  useEffect(() => { api<Quiz>(`/quizzes/${id}`).then(setQuiz).catch(() => (location.href = '/')); }, [id]);

  function requestSubmitConfirmation() {
    if (!quiz) return;
    setError('');
    if (Object.keys(answers).length !== quiz.questions.length) {
      setError('Answer all questions before batch submission.');
      return;
    }
    setShowSubmitConfirm(true);
  }

  async function submit() {
    if (!quiz) return;
    setError('');
    setSubmitting(true);
    try {
      const result = await api<{ id: string }>(`/quizzes/${id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: Object.entries(answers).map(([questionId, selectedOption]) => ({ questionId, selectedOption })) })
      });
      location.href = `/results/${result.id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!quiz) return (
    <main className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
      <div className="neo bg-sun p-8 animate-bounce">
        <p className="text-2xl font-black">LOADING QUIZ...</p>
      </div>
    </main>
  );

  const answeredCount = Object.keys(answers).length;
  const progress = Math.round((answeredCount / quiz.questions.length) * 100);

  if (!started) {
    return (
      <main className="min-h-screen bg-[#FAF9F6] px-4 py-6 sm:p-8 md:p-10 max-w-5xl mx-auto text-[#111] flex items-center overflow-x-hidden">
        <section className="neo bg-sun p-5 sm:p-8 md:p-10 w-full relative overflow-hidden">
          <div className="relative z-10">
            <Link href="/dashboard" className="neo bg-white px-4 py-2 font-black hover:bg-yellow-50 transition-colors inline-block mb-8">
              ← BACK TO DASHBOARD
            </Link>

            <span className="bg-black text-white px-3 py-1 font-black text-xs uppercase tracking-widest">
              READY CHECK
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-black uppercase tracking-tighter italic mt-4 wrap-break-word">
              {quiz.title}<span className="text-pop">.</span>
            </h1>
            <p className="text-xl font-bold max-w-2xl mt-5 leading-relaxed">
              {quiz.description}
            </p>

            <div className="grid md:grid-cols-3 gap-5 mt-10">
              <div className="neo bg-white p-5">
                <p className="text-xs font-black uppercase text-muted">Questions</p>
                <p className="text-4xl font-black">{quiz.questions.length}</p>
              </div>
              <div className="neo bg-mint p-5">
                <p className="text-xs font-black uppercase text-muted">Total Points</p>
                <p className="text-4xl font-black">{quiz.questions.reduce((sum, question) => sum + question.points, 0)}</p>
              </div>
              <div className="neo bg-sky p-5">
                <p className="text-xs font-black uppercase text-muted">Submission</p>
                <p className="text-2xl font-black uppercase">Batch</p>
              </div>
            </div>

            <div className="neo bg-white p-5 mt-8">
              <h2 className="font-black uppercase mb-3">Before you start</h2>
              <ul className="list-disc pl-5 font-bold space-y-2 text-sm md:text-base">
                <li>Answer all questions before submitting.</li>
                <li>You can change answers anytime before final submit.</li>
                <li>Your attempt will be saved after submission.</li>
                <li>Results and PDF report are generated after completion.</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <button className="neo bg-mint px-8 py-4 font-black text-lg uppercase hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all" onClick={() => setStarted(true)}>
                Start Quiz →
              </button>
              <Link href="/dashboard" className="neo bg-white px-8 py-4 font-black text-lg uppercase text-center hover:bg-yellow-50 transition-colors">
                Cancel
              </Link>
            </div>
          </div>
          <div className="absolute -right-8 -bottom-12 text-[10rem] font-black opacity-10 select-none pointer-events-none">
            ?
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-6 sm:p-8 md:p-10 max-w-5xl mx-auto text-[#111] overflow-x-hidden">
      <header className="neo bg-sun p-4 md:p-6 mb-8 sticky top-2 md:top-4 z-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link href="/dashboard" className="font-black underline text-sm">← Dashboard</Link>
            <h1 className="text-2xl sm:text-4xl font-black mt-2 uppercase tracking-tight wrap-break-word">{quiz.title}</h1>
          </div>
          <div className="neo bg-white p-4 min-w-48">
            <p className="font-black text-xs uppercase text-muted">Progress</p>
            <p className="font-black text-2xl">{answeredCount}/{quiz.questions.length}</p>
          </div>
        </div>
        <div className="mt-5 border-3 border-black h-5 bg-white">
          <div className="h-full bg-mint border-r-3 border-black transition-all" style={{ width: `${progress}%` }}></div>
        </div>
      </header>

      <div className="grid gap-8">
        {quiz.questions.map((question, index) => (
          <section key={question.id} className="neo bg-white p-4 md:p-6 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
              <div>
                <span className="bg-black text-white px-3 py-1 font-black text-xs uppercase">Question #{index + 1}</span>
                <p className="font-black text-xl sm:text-2xl mt-4 leading-tight">{question.text}</p>
              </div>
              <div className="neo bg-lavender px-4 py-2 font-black text-sm whitespace-nowrap">
                {question.points} PTS
              </div>
            </div>

            <p className="font-black uppercase text-muted text-xs mb-4">Category · {question.category}</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {question.options.map((option) => (
                <label
                  key={option.label}
                  className={`neo p-4 cursor-pointer flex items-start gap-3 transition-all hover:-translate-x-1 hover:-translate-y-1 ${answers[question.id] === option.label ? 'bg-mint' : 'bg-paper'}`}
                >
                  <input
                    className="mt-1 accent-black"
                    type="radio"
                    name={question.id}
                    checked={answers[question.id] === option.label}
                    onChange={() => setAnswers((old) => ({ ...old, [question.id]: option.label }))}
                  />
                  <span>
                    <b className="font-black">{option.label}.</b> {option.text}
                  </span>
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>

      {error && <p className="neo bg-pop text-white p-4 mt-8 font-black">⚠️ {error}</p>}
      <footer className="neo bg-white p-5 mt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <p className="font-black">Answered {answeredCount} of {quiz.questions.length} questions</p>
        <button
          className={`neo px-8 py-3 font-black uppercase transition-all disabled:cursor-not-allowed ${submitting ? 'bg-gray-300' : 'bg-mint hover:translate-x-1 hover:translate-y-1 hover:shadow-none'}`}
          onClick={requestSubmitConfirmation}
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit All Answers'}
        </button>
      </footer>

      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/60 px-4 py-6 flex items-center justify-center overflow-y-auto">
          <section className="neo bg-sun p-5 md:p-8 max-w-xl w-full relative my-auto">
            <span className="bg-black text-white px-3 py-1 font-black text-xs uppercase tracking-widest">
              Final Confirmation
            </span>
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight mt-4">
              Are your answers correct?
            </h2>
            <p className="font-bold mt-3 leading-relaxed">
              Pastikan semua jawaban sudah sesuai. Setelah submit, attempt akan disimpan dan kamu langsung diarahkan ke halaman hasil.
            </p>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="neo bg-white p-4">
                <p className="text-xs font-black uppercase text-muted">Answered</p>
                <p className="text-3xl font-black">{answeredCount}/{quiz.questions.length}</p>
              </div>
              <div className="neo bg-mint p-4">
                <p className="text-xs font-black uppercase text-muted">Progress</p>
                <p className="text-3xl font-black">{progress}%</p>
              </div>
            </div>

            <div className="neo bg-white p-4 mt-6 max-h-56 overflow-y-auto">
              <h3 className="font-black uppercase mb-3">Answer Summary</h3>
              <div className="grid gap-2">
                {quiz.questions.map((question, index) => (
                  <div key={question.id} className="flex justify-between gap-3 border-b-2 border-black/10 pb-2 text-sm font-bold">
                    <span className="truncate">Q{index + 1}. {question.text}</span>
                    <span className="font-black bg-lavender border-2 border-black px-2 py-0.5">{answers[question.id]}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <button
                className="neo bg-mint px-6 py-3 font-black uppercase hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:cursor-not-allowed disabled:bg-gray-300"
                onClick={submit}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Yes, Submit Now'}
              </button>
              <button
                className="neo bg-white px-6 py-3 font-black uppercase hover:bg-yellow-50 transition-colors"
                onClick={() => setShowSubmitConfirm(false)}
                disabled={submitting}
              >
                Review Again
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
