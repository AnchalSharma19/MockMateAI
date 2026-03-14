import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';
import ResumeUpload from '../components/ResumeUpload';

const JOB_ROLES = [
  { id: 'Frontend Developer', icon: '🎨', desc: 'React, CSS, JavaScript, UI/UX' },
  { id: 'Backend Developer', icon: '⚙️', desc: 'Node.js, APIs, Databases, System Design' },
  { id: 'Full Stack Developer', icon: '🚀', desc: 'End-to-end development, MERN/MEAN stack' },
  { id: 'Data Analyst', icon: '📊', desc: 'SQL, Python, Excel, Data Visualization' },
  { id: 'Data Scientist', icon: '🤖', desc: 'ML, Statistics, Python, TensorFlow/PyTorch' },
  { id: 'DevOps Engineer', icon: '🔧', desc: 'CI/CD, Docker, Kubernetes, AWS/GCP' },
  { id: 'UI/UX Designer', icon: '✏️', desc: 'Figma, User Research, Prototyping' },
  { id: 'Mobile Developer', icon: '📱', desc: 'React Native, Flutter, iOS/Android' },
  { id: 'Cloud Architect', icon: '☁️', desc: 'AWS, Azure, GCP, Microservices' },
  { id: 'Cybersecurity Analyst', icon: '🔒', desc: 'Penetration Testing, SIEM, Threat Analysis' },
];

export default function InterviewSetup() {
  const [selectedRole, setSelectedRole] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  const handleStart = async () => {
    if (!selectedRole) {
      toast.error('Please select a job role');
      return;
    }
    setGenerating(true);
    try {
      const { data } = await api.post('/api/interview/start', {
        jobRole: selectedRole,
        resumeText: resumeText || undefined,
      });
      toast.success('Questions generated! Good luck 🎯');
      navigate(`/interview/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate questions');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">Set Up Your Mock Interview</h1>
        <p className="text-gray-500 dark:text-gray-400">Select your target role and optionally upload your resume for personalized questions</p>
      </div>

      {/* Role Selection */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-xs font-bold text-white">1</span>
          Select Your Target Role
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {JOB_ROLES.map(role => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              className={`text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-start gap-3
                ${selectedRole === role.id
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
            >
              <span className="text-2xl">{role.icon}</span>
              <div>
                <p className={`font-semibold ${selectedRole === role.id ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-800 dark:text-gray-200'}`}>
                  {role.id}
                </p>
                <p className="text-gray-400 dark:text-gray-500 text-xs mt-0.5">{role.desc}</p>
              </div>
              {selectedRole === role.id && (
                <span className="ml-auto text-indigo-600 dark:text-indigo-400">✓</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Resume Upload */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 bg-sky-500 rounded-full flex items-center justify-center text-xs font-bold text-white">2</span>
          Upload Resume
          <span className="text-gray-400 dark:text-gray-500 text-sm font-normal">(Optional but recommended)</span>
        </h2>
        <ResumeUpload onParsed={setResumeText} />
        {resumeText && (
          <div className="mt-3 p-3 bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-400 dark:text-gray-500 font-medium mb-1">Resume Preview ({resumeText.length} chars)</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-3">{resumeText.slice(0, 300)}...</p>
          </div>
        )}
      </div>

      {/* Start Button */}
      <div className="card bg-gradient-to-br from-indigo-50/80 to-sky-50/80 dark:from-indigo-950/30 dark:to-sky-950/30 border-indigo-200 dark:border-indigo-800/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="font-semibold text-gray-900 dark:text-gray-100">Ready to practice?</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {selectedRole
              ? `Generating questions for ${selectedRole}${resumeText ? ' + your resume' : ''}`
              : 'Select a role to continue'}
          </p>
        </div>
        <button
          onClick={handleStart}
          disabled={!selectedRole || generating}
          className="btn-primary whitespace-nowrap"
        >
          {generating ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating with AI...
            </span>
          ) : '🎯 Start Interview'}
        </button>
      </div>
    </div>
  );
}
