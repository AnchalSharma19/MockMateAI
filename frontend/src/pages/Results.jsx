import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';
import ScoreCard from '../components/ScoreCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const CategoryBadge = ({ category }) => {
  const map = {
    technical: 'badge-technical',
    hr: 'badge-hr',
    coding: 'badge-coding',
  };
  const labels = { technical: '⚙️ Technical', hr: '👥 HR', coding: '💻 Coding' };
  return <span className={map[category]}>{labels[category]}</span>;
};

export default function Results() {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    api.get(`/api/interview/${sessionId}`)
      .then(({ data }) => setSession(data))
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!session) return null;

  const filteredQs = activeCategory === 'all'
    ? session.questions
    : session.questions.filter(q => q.category === activeCategory);

  const chartData = session.questions
    .filter(q => q.userAnswer)
    .map((q, i) => ({
      name: `Q${i + 1}`,
      Accuracy: q.evaluation?.accuracyScore || 0,
      Clarity: q.evaluation?.clarityScore || 0,
    }));

  const answeredCount = session.questions.filter(q => q.userAnswer).length;

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-600 to-sky-500 rounded-2xl text-3xl mb-4">
          🏆
        </div>
        <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">Interview Report</h1>
        <p className="text-gray-500 dark:text-gray-400">{session.jobRole} — {new Date(session.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">{answeredCount} of {session.questions.length} questions answered</p>
      </div>

      {/* Score Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <ScoreCard label="Overall Score" score={session.overallScore} color="indigo" />
        <ScoreCard label="Confidence" score={session.confidenceScore} color="sky" />
        <ScoreCard label="Avg Accuracy" score={
          session.questions.filter(q => q.userAnswer).length > 0
            ? session.questions.filter(q => q.userAnswer).reduce((a, q) => a + (q.evaluation?.accuracyScore || 0), 0) / session.questions.filter(q => q.userAnswer).length
            : 0
        } color="green" />
        <ScoreCard label="Avg Clarity" score={
          session.questions.filter(q => q.userAnswer).length > 0
            ? session.questions.filter(q => q.userAnswer).reduce((a, q) => a + (q.evaluation?.clarityScore || 0), 0) / session.questions.filter(q => q.userAnswer).length
            : 0
        } color="orange" />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Strengths & Weaknesses */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Strengths 💪</h3>
          <ul className="space-y-2">
            {session.strengths?.length > 0 ? session.strengths.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700 dark:text-gray-300">
                <span className="text-indigo-600 shrink-0">✓</span> {s}
              </li>
            )) : <li className="text-gray-400 dark:text-gray-500 text-sm">Complete the interview to see strengths</li>}
          </ul>
        </div>
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Areas to Improve 📈</h3>
          <ul className="space-y-2">
            {session.weaknesses?.length > 0 ? session.weaknesses.map((w, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700 dark:text-gray-300">
                <span className="text-orange-500 shrink-0">→</span> {w}
              </li>
            )) : <li className="text-gray-400 dark:text-gray-500 text-sm">Complete the interview to see improvement areas</li>}
          </ul>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card mb-8">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Score by Question</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
              <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} />
              <YAxis domain={[0, 10]} tick={{ fill: '#6b7280', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', color: '#111827' }} />
              <Bar dataKey="Accuracy" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Clarity" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 justify-center mt-2">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-indigo-600 rounded" /><span className="text-xs text-gray-500">Accuracy</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-sky-500 rounded" /><span className="text-xs text-gray-500">Clarity</span></div>
          </div>
        </div>
      )}

      {/* Question Review */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Detailed Review</h3>
          <div className="flex gap-2">
            {['all', 'technical', 'hr', 'coding'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  activeCategory === cat ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {filteredQs.map((q, i) => (
            <div key={q._id} className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <CategoryBadge category={q.category} />
                  <span className="text-gray-400 dark:text-gray-500 text-xs">Q{i + 1}</span>
                </div>
                {q.userAnswer && (
                  <div className="flex gap-3 shrink-0">
                    <span className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold">{q.evaluation?.accuracyScore || 0}/10</span>
                    <span className="text-sky-600 dark:text-sky-400 text-sm font-semibold">{q.evaluation?.clarityScore || 0}/10</span>
                  </div>
                )}
              </div>

              <p className="text-gray-800 dark:text-gray-200 font-medium mb-3">{q.question}</p>

              {q.userAnswer ? (
                <>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-3">
                    <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Your Answer</p>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">{q.userAnswer}</p>
                  </div>
                  {q.evaluation?.feedback && (
                    <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/30 rounded-lg p-3 mb-2">
                      <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mb-1">AI Feedback</p>
                      <p className="text-gray-700 dark:text-gray-300 text-sm">{q.evaluation.feedback}</p>
                    </div>
                  )}
                  {q.evaluation?.suggestions?.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-400 dark:text-gray-500 font-semibold mb-1">Suggestions</p>
                      {q.evaluation.suggestions.map((s, si) => (
                        <p key={si} className="text-gray-500 dark:text-gray-400 text-sm flex gap-2">
                          <span className="text-yellow-500">→</span> {s}
                        </p>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
                  <p className="text-gray-400 dark:text-gray-500 text-sm italic">This question was skipped</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
        <Link to="/setup" className="btn-primary text-center">
          Practice Again 🎯
        </Link>
        <Link to="/dashboard" className="btn-secondary text-center">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
