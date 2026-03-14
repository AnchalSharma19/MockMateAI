import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';

const ScoreBar = ({ label, value, color }) => (
  <div className="flex items-center gap-3">
    <span className="text-gray-500 dark:text-gray-400 text-sm w-28 shrink-0">{label}</span>
    <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2">
      <div
        className={`h-2 rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${(value / 10) * 100}%` }}
      />
    </div>
    <span className="text-gray-700 dark:text-gray-300 text-sm font-medium w-8 text-right">{value.toFixed(1)}</span>
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/interview/sessions')
      .then(({ data }) => setSessions(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const completed = sessions.filter(s => s.status === 'completed');
  const avgScore = completed.length
    ? (completed.reduce((a, s) => a + s.overallScore, 0) / completed.length).toFixed(1)
    : '—';
  const avgConfidence = completed.length
    ? (completed.reduce((a, s) => a + s.confidenceScore, 0) / completed.length).toFixed(1)
    : '—';

  const radarData = completed.slice(0, 5).map(s => ({
    session: s.jobRole.split(' ')[0],
    Score: s.overallScore,
    Confidence: s.confidenceScore,
  }));

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 max-w-6xl mx-auto">
      {/* Welcome */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Welcome back, {user?.name.split(' ')[0]} 👋</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Track your interview performance and keep improving</p>
        </div>
        <Link to="/setup" className="btn-primary">
          + New Interview
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Sessions', value: sessions.length, color: 'text-indigo-600 dark:text-indigo-400' },
          { label: 'Completed', value: completed.length, color: 'text-sky-600 dark:text-sky-400' },
          { label: 'Avg Score', value: avgScore, color: 'text-indigo-600 dark:text-indigo-400', suffix: '/10' },
          { label: 'Avg Confidence', value: avgConfidence, color: 'text-orange-500 dark:text-orange-400', suffix: '/10' },
        ].map(stat => (
          <div key={stat.label} className="card text-center">
            <div className={`text-3xl font-bold ${stat.color}`}>
              {stat.value}{stat.suffix || ''}
            </div>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Radar Chart */}
        {radarData.length > 0 && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Performance Overview</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#d1d5db" className="dark:stroke-gray-700" />
                <PolarAngleAxis dataKey="session" tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Radar name="Score" dataKey="Score" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.2} />
                <Radar name="Confidence" dataKey="Confidence" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.2} />
                <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', color: '#111827' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Quick Stats */}
        {completed.length > 0 && (
          <div className="card flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Score Breakdown</h3>
            <ScoreBar label="Avg Overall" value={parseFloat(avgScore) || 0} color="bg-indigo-600" />
            <ScoreBar label="Avg Confidence" value={parseFloat(avgConfidence) || 0} color="bg-sky-500" />
            <ScoreBar label="Best Score" value={Math.max(...completed.map(s => s.overallScore))} color="bg-green-500" />
          </div>
        )}
      </div>

      {/* Sessions List */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Interview History</h3>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">🎯</div>
            <p className="text-gray-500 dark:text-gray-400 mb-4">No interview sessions yet</p>
            <Link to="/setup" className="btn-primary inline-block">Start Your First Interview</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="text-left text-gray-400 dark:text-gray-500 text-sm font-medium pb-3">Role</th>
                  <th className="text-left text-gray-400 dark:text-gray-500 text-sm font-medium pb-3">Status</th>
                  <th className="text-left text-gray-400 dark:text-gray-500 text-sm font-medium pb-3">Score</th>
                  <th className="text-left text-gray-400 dark:text-gray-500 text-sm font-medium pb-3">Confidence</th>
                  <th className="text-left text-gray-400 dark:text-gray-500 text-sm font-medium pb-3">Date</th>
                  <th className="text-left text-gray-400 dark:text-gray-500 text-sm font-medium pb-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {sessions.map(session => (
                  <tr key={session._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 font-medium text-gray-800 dark:text-gray-200">{session.jobRole}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        session.status === 'completed'
                          ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400'
                          : 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-400'
                      }`}>
                        {session.status}
                      </span>
                    </td>
                    <td className="py-3 text-gray-600 dark:text-gray-300">{session.overallScore.toFixed(1)} / 10</td>
                    <td className="py-3 text-gray-600 dark:text-gray-300">{session.confidenceScore.toFixed(1)} / 10</td>
                    <td className="py-3 text-gray-400 dark:text-gray-500 text-sm">
                      {new Date(session.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3">
                      <Link
                        to={session.status === 'completed' ? `/results/${session._id}` : `/interview/${session._id}`}
                        className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 text-sm font-medium"
                      >
                        {session.status === 'completed' ? 'View Results' : 'Continue →'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
