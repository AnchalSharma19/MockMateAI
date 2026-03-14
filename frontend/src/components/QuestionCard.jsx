export default function QuestionCard({ question, category, index, total, children }) {
  const categoryConfig = {
    technical: { label: 'Technical', className: 'badge-technical', icon: '⚙️' },
    hr: { label: 'HR / Behavioral', className: 'badge-hr', icon: '👥' },
    coding: { label: 'Coding Challenge', className: 'badge-coding', icon: '💻' },
  };
  const config = categoryConfig[category] || categoryConfig.technical;

  return (
    <div className="card animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <span className={config.className}>
          {config.icon} {config.label}
        </span>
        <span className="text-gray-400 dark:text-gray-500 text-sm">Question {index} of {total}</span>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 leading-relaxed mb-6">
        {question}
      </h3>
      {children}
    </div>
  );
}
