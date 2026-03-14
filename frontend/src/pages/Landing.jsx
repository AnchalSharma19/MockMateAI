import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '🎯', title: 'Role-Specific Questions', desc: 'AI generates tailored technical, HR, and coding questions for your target job role.' },
  { icon: '📄', title: 'Resume-Based Prep', desc: 'Upload your resume and get personalized questions based on your actual experience.' },
  { icon: '🤖', title: 'AI Evaluation', desc: 'Powered by Gemini AI — get accuracy scores, clarity ratings, and detailed feedback.' },
  { icon: '📊', title: 'Progress Tracking', desc: 'Track your performance across sessions and see your weak areas improve over time.' },
  { icon: '💡', title: 'Actionable Insights', desc: 'Discover your strengths and get specific, actionable suggestions for every answer.' },
  { icon: '⚡', title: 'Instant Feedback', desc: 'No waiting — AI evaluates each answer the moment you submit it.' },
];

const roles = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'DevOps Engineer', 'UI/UX Designer'];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/60 via-gray-50 to-sky-50/60 dark:from-indigo-950/40 dark:via-gray-950 dark:to-sky-950/40 pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-indigo-400/10 dark:bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-96 h-96 bg-sky-400/10 dark:bg-sky-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/50 rounded-full px-4 py-2 text-indigo-600 dark:text-indigo-300 text-sm mb-8">
            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
            AI That Prepares You for Anything
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight text-gray-900 dark:text-gray-100">
            Ace Your Next
            <br />
            <span className="bg-gradient-to-r from-indigo-600 via-sky-500 to-indigo-600 bg-clip-text text-transparent">
              Interview
            </span>
          </h1>

          <p className="text-xl text-gray-500 dark:text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            AI-powered mock interviews tailored to your resume and target role.
            Get real-time feedback, scores, and improvement tips.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={user ? '/setup' : '/register'} className="btn-primary text-base py-3 px-8">
              Start Free Practice →
            </Link>
            {!user && (
              <Link to="/login" className="btn-secondary text-base py-3 px-8">
                Login
              </Link>
            )}
          </div>

          <div className="flex items-center justify-center gap-8 mt-12 text-gray-400 dark:text-gray-500 text-sm">
            <span>✓ No credit card required</span>
            <span>✓ Free to start</span>
            <span>✓ Instant AI feedback</span>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        <p className="text-center text-gray-400 dark:text-gray-500 text-sm mb-6 uppercase tracking-wider font-semibold">Supported Roles</p>
        <div className="flex flex-wrap justify-center gap-3">
          {roles.map(role => (
            <span key={role} className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 px-4 py-2 rounded-full text-sm">
              {role}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-gray-100">
          Everything you need to{' '}
          <span className="bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent">
            land the job
          </span>
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map(f => (
            <div key={f.title} className="card hover:border-gray-300 dark:hover:border-gray-600 transition-colors group">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{f.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{f.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="card bg-gradient-to-br from-indigo-50/80 to-sky-50/80 dark:from-indigo-950/50 dark:to-sky-950/50 border-indigo-200 dark:border-indigo-800/30">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-gray-100">Ready to practice?</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Join thousands of candidates who aced their interviews with MockMate AI</p>
          <Link to={user ? '/setup' : '/register'} className="btn-primary text-base py-3 px-8 inline-block">
            Get Started — It's Free
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-200 dark:border-gray-800 py-8 text-center text-gray-400 dark:text-gray-600 text-sm">
        MockMate AI — Built with Love by Anchal Sharma
      </footer>
    </div>
  );
}
