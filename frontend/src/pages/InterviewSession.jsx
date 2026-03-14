import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';
import QuestionCard from '../components/QuestionCard';

export default function InterviewSession() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [evaluated, setEvaluated] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchSession = useCallback(async () => {
    try {
      const { data } = await api.get(`/api/interview/${sessionId}`);
      if (data.status === 'completed') {
        navigate(`/results/${sessionId}`, { replace: true });
        return;
      }
      setSession(data);
      const firstUnanswered = data.questions.findIndex(q => !q.userAnswer || q.userAnswer.trim() === '');
      setCurrentIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
    } catch {
      toast.error('Failed to load session');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [sessionId, navigate]);

  useEffect(() => { fetchSession(); }, [fetchSession]);

  const currentQuestion = session?.questions[currentIndex];

  const handleSubmitAnswer = async () => {
    if (!answer.trim() || answer.trim().length < 5) {
      toast.error('Please write a more detailed answer');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/api/interview/${sessionId}/answer`, {
        questionId: currentQuestion._id,
        answer: answer.trim(),
      });
      setEvaluated(data.evaluation);
      setSession(prev => ({
        ...prev,
        questions: prev.questions.map(q =>
          q._id === currentQuestion._id ? { ...q, userAnswer: answer, evaluation: data.evaluation } : q
        ),
      }));
      toast.success('Answer evaluated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Evaluation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    setAnswer('');
    setEvaluated(null);
    setCurrentIndex(i => i + 1);
  };

  const handleFinish = async () => {
    setCompleting(true);
    try {
      await api.post(`/api/interview/${sessionId}/complete`);
      toast.success('Interview complete! Generating your report...');
      navigate(`/results/${sessionId}`);
    } catch {
      toast.error('Failed to complete session');
    } finally {
      setCompleting(false);
    }
  };

  const handleSkip = () => {
    setAnswer('');
    setEvaluated(null);
    if (currentIndex < session.questions.length - 1) {
      setCurrentIndex(i => i + 1);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">Loading interview...</p>
      </div>
    </div>
  );

  if (!session) return null;

  const progress = ((currentIndex) / session.questions.length) * 100;
  const isLastQuestion = currentIndex === session.questions.length - 1;
  const allAnswered = session.questions.every(q => q.userAnswer && q.userAnswer.trim().length > 0);

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-gray-500 dark:text-gray-400 text-sm">{session.jobRole} Interview</span>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">Question {currentIndex + 1} of {session.questions.length}</h2>
          </div>
          <div className="flex gap-2">
            {session.questions.map((q, i) => (
              <button
                key={i}
                onClick={() => { setCurrentIndex(i); setAnswer(''); setEvaluated(null); }}
                className={`w-8 h-8 rounded-full text-xs font-semibold transition-colors
                  ${i === currentIndex ? 'bg-indigo-600 text-white' :
                    q.userAnswer ? 'bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
          <div
            className="bg-gradient-to-r from-indigo-600 to-sky-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <QuestionCard
        question={currentQuestion.question}
        category={currentQuestion.category}
        index={currentIndex + 1}
        total={session.questions.length}
      >
        {/* Pre-existing answer preview */}
        {currentQuestion.userAnswer && !evaluated ? (
          <div className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mb-4">
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-2 font-medium">Your previous answer:</p>
            <p className="text-gray-700 dark:text-gray-300 text-sm">{currentQuestion.userAnswer}</p>
            {currentQuestion.evaluation?.feedback && (
              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mb-1">AI Feedback:</p>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{currentQuestion.evaluation.feedback}</p>
              </div>
            )}
          </div>
        ) : (
          <>
            <textarea
              className="input-field h-40 resize-none mb-4"
              placeholder="Type your answer here... Be detailed and structured. For coding questions, explain your approach and walk through the logic."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={submitting || !!evaluated}
            />
            <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 mb-4">
              <span>{answer.length} characters</span>
              <span>Aim for 100+ characters for better evaluation</span>
            </div>
          </>
        )}

        {/* Evaluation Result */}
        {evaluated && (
          <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 mb-4 animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-indigo-600">✅</span>
              <h4 className="font-semibold text-gray-900 dark:text-gray-100">AI Evaluation</h4>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-indigo-50 dark:bg-indigo-950/40 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{evaluated.accuracyScore}/10</div>
                <div className="text-xs text-gray-400 mt-1">Technical Accuracy</div>
              </div>
              <div className="bg-sky-50 dark:bg-sky-950/40 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-sky-600 dark:text-sky-400">{evaluated.clarityScore}/10</div>
                <div className="text-xs text-gray-400 mt-1">Communication Clarity</div>
              </div>
            </div>
            <div className="mb-3">
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{evaluated.feedback}</p>
            </div>
            {evaluated.suggestions?.length > 0 && (
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                <p className="text-xs text-gray-400 dark:text-gray-500 font-semibold mb-2 uppercase tracking-wide">Suggestions</p>
                <ul className="space-y-1">
                  {evaluated.suggestions.map((s, i) => (
                    <li key={i} className="text-sm text-gray-500 dark:text-gray-400 flex gap-2">
                      <span className="text-yellow-500 shrink-0">→</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          {!currentQuestion.userAnswer && !evaluated ? (
            <>
              <button onClick={handleSkip} className="btn-secondary flex-1">
                Skip
              </button>
              <button onClick={handleSubmitAnswer} disabled={submitting || answer.trim().length < 5} className="btn-primary flex-2">
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Evaluating...
                  </span>
                ) : 'Submit & Evaluate →'}
              </button>
            </>
          ) : evaluated ? (
            isLastQuestion || allAnswered ? (
              <button onClick={handleFinish} disabled={completing} className="btn-primary w-full">
                {completing ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating Report...
                  </span>
                ) : '🏆 Finish & Get Report'}
              </button>
            ) : (
              <button onClick={handleNext} className="btn-primary w-full">
                Next Question →
              </button>
            )
          ) : (
            isLastQuestion ? (
              <button onClick={handleFinish} disabled={completing} className="btn-primary w-full">
                {completing ? 'Generating Report...' : '🏆 Finish & Get Report'}
              </button>
            ) : (
              <button onClick={() => setCurrentIndex(i => i + 1)} className="btn-primary w-full">
                Next Question →
              </button>
            )
          )}
        </div>

        {allAnswered && !evaluated && (
          <div className="mt-3 text-center">
            <button onClick={handleFinish} disabled={completing} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 text-sm font-medium">
              All answered — view final report →
            </button>
          </div>
        )}
      </QuestionCard>

      {/* Tips */}
      <div className="mt-6 card bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800/30">
        <p className="text-yellow-600 dark:text-yellow-400 text-sm font-semibold mb-1">💡 Interview Tip</p>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {currentQuestion.category === 'coding'
            ? 'Explain your thought process aloud. Walk through examples, discuss time/space complexity, and mention edge cases.'
            : currentQuestion.category === 'hr'
            ? 'Use the STAR method: Situation, Task, Action, Result. Be specific with real examples from your experience.'
            : 'Show depth of knowledge. Mention trade-offs, best practices, and real-world applications.'}
        </p>
      </div>
    </div>
  );
}
