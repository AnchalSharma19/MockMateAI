export default function ScoreCard({ label, score, maxScore = 10, color = 'indigo' }) {
  const percentage = (score / maxScore) * 100;
  const colorMap = {
    indigo: { ring: 'stroke-indigo-600', text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/30' },
    sky: { ring: 'stroke-sky-500', text: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-900/30' },
    emerald: { ring: 'stroke-indigo-600', text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/30' },
    teal: { ring: 'stroke-sky-500', text: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-900/30' },
    blue: { ring: 'stroke-indigo-600', text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/30' },
    green: { ring: 'stroke-green-500', text: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/30' },
    orange: { ring: 'stroke-orange-500', text: 'text-orange-500 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/30' },
  };
  const c = colorMap[color] || colorMap.indigo;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={`card flex flex-col items-center gap-3 ${c.bg}`}>
      <svg width="96" height="96" className="-rotate-90">
        <circle cx="48" cy="48" r={radius} stroke="#e5e7eb" strokeWidth="8" fill="none" className="dark:stroke-gray-700" />
        <circle
          cx="48" cy="48" r={radius}
          strokeWidth="8" fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={`${c.ring} transition-all duration-700`}
        />
      </svg>
      <div className="text-center -mt-16">
        <div className={`text-3xl font-bold ${c.text}`}>{score.toFixed(1)}</div>
        <div className="text-gray-400 dark:text-gray-500 text-xs">/ {maxScore}</div>
      </div>
      <div className="mt-4 text-center">
        <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">{label}</p>
      </div>
    </div>
  );
}
