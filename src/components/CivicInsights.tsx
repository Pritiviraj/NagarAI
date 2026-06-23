import { useState, useEffect } from 'react';
import { Sparkles, BarChart3, AlertCircle, RefreshCw, Landmark, ThumbsUp, MapPin } from 'lucide-react';
import { CivicIssue, IssueType } from '../types';

interface CivicInsightsProps {
  issues: CivicIssue[];
}

const CATEGORY_LABEL_EMOJI: { [key in IssueType]: string } = {
  'Pothole': '🕳️',
  'Broken Streetlight': '💡',
  'Water Leakage': '💧',
  'Graffiti': '🎨',
  'Trash/Illegal Dumping': '🗑️',
  'Damaged Sidewalk': '🚧',
  'Other': '⚠️'
};

const CATEGORY_COLORS: { [key in IssueType]: string } = {
  'Pothole': 'bg-red-500',
  'Broken Streetlight': 'bg-amber-500',
  'Water Leakage': 'bg-blue-500',
  'Graffiti': 'bg-purple-500',
  'Trash/Illegal Dumping': 'bg-emerald-500',
  'Damaged Sidewalk': 'bg-orange-500',
  'Other': 'bg-slate-500'
};

export default function CivicInsights({ issues }: CivicInsightsProps) {
  const [summary, setSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load Gemini recommendations
  const fetchAiInsights = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/insights');
      if (!response.ok) {
        throw new Error('Our city analytics pipeline is currently busy.');
      }
      const data = await response.json();
      setSummary(data.summary || 'Awaiting municipal administrative report aggregation...');
    } catch (err: any) {
      console.info("Analytics data fetch issue:", err?.message || err);
      setError(err.message || 'Failed to retrieve AI-powered insights summary.');
    } finally {
      setIsLoading(false);
    }
  };

  // Re-fetch insights when issues count changes
  useEffect(() => {
    fetchAiInsights();
  }, [issues.length]);

  // Aggregate category counts
  const categoryCounts: { [key in IssueType]: number } = {
    'Pothole': 0,
    'Broken Streetlight': 0,
    'Water Leakage': 0,
    'Graffiti': 0,
    'Trash/Illegal Dumping': 0,
    'Damaged Sidewalk': 0,
    'Other': 0
  };

  issues.forEach((issue) => {
    if (categoryCounts[issue.issueType] !== undefined) {
      categoryCounts[issue.issueType]++;
    } else {
      categoryCounts['Other']++;
    }
  });

  const activeCategories = (Object.keys(categoryCounts) as IssueType[])
    .map((key) => ({
      name: key,
      count: categoryCounts[key],
      emoji: CATEGORY_LABEL_EMOJI[key] || '⚠️',
      color: CATEGORY_COLORS[key] || 'bg-slate-500'
    }))
    .sort((a, b) => b.count - a.count); // Show categories with reports first

  const maxCount = Math.max(...activeCategories.map((c) => c.count), 1);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 flex flex-col space-y-4">
      {/* Panel Title */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-50 text-indigo-600 p-1.5 rounded-lg">
            <BarChart3 className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-display font-bold text-slate-900 leading-none">AI Analytics & Urban Insights</h3>
            <p className="text-[10px] text-slate-400 mt-1">Real-time hazard diagnostics and priorities</p>
          </div>
        </div>
        <button
          onClick={fetchAiInsights}
          disabled={isLoading}
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-indigo-600 hover:text-indigo-800 disabled:text-slate-400 transition"
          title="Recompute Hyderabad smart indicators"
        >
          <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'Analyzing...' : 'Re-Scan'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Category breakdown bar chart */}
        <div className="space-y-3">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            📋 Categorized Issue Volume
          </span>
          
          <div className="space-y-2.5 max-h-[175px] overflow-y-auto pr-1">
            {issues.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">Awaiting reports to load chart...</p>
            ) : (
              activeCategories.map((cat) => {
                const percentage = Math.round((cat.count / maxCount) * 100);
                return (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <span>{cat.emoji}</span>
                        <span>{cat.name}</span>
                      </span>
                      <span className="font-mono text-slate-500 text-[11px] font-bold">
                        {cat.count} {cat.count === 1 ? 'report' : 'reports'}
                      </span>
                    </div>
                    {/* Track progress bar */}
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${cat.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Gemini Dynamic Text Summary */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100/80 flex flex-col justify-between space-y-3">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              Gemini Urban Action Plan
            </span>
            
            {isLoading ? (
              <div className="py-6 flex flex-col items-center justify-center text-slate-400 space-y-2">
                <RefreshCw className="h-6 w-6 animate-spin text-indigo-500" />
                <p className="text-xs font-medium font-display animate-pulse">Consulting Chief Planner model...</p>
              </div>
            ) : error ? (
              <div className="text-xs text-amber-700 bg-amber-50 rounded-lg p-2.5 border border-amber-200 flex items-start gap-1.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <span>{error}</span>
              </div>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed font-sans font-medium">
                {summary || 'Analyzing district constraints... Click Re-Scan to pull current recommendations.'}
              </p>
            )}
          </div>

          <div className="border-t border-slate-200/60 pt-2.5 flex items-center justify-between text-[10px] text-slate-400 font-medium">
            <span className="flex items-center gap-1">
              <Landmark className="h-3.5 w-3.5 text-slate-400" />
              <span>Hyderabad Municipality</span>
            </span>
            <span className="italic">Updated in real-time</span>
          </div>
        </div>
      </div>
    </div>
  );
}
