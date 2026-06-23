import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, Building, MapPin, Clock, ShieldAlert, RefreshCw, Landmark } from 'lucide-react';
import { CivicIssue, EscalationNotice } from '../types';

interface EscalationAlertsProps {
  issues: CivicIssue[];
}

export default function EscalationAlerts({ issues }: EscalationAlertsProps) {
  const [escalations, setEscalations] = useState<EscalationNotice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEscalations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/escalations');
      if (!response.ok) {
        throw new Error('Failed to retrieve active escalated notifications panel.');
      }
      const data = await response.json();
      setEscalations(data);
    } catch (err: any) {
      console.info("Administrative dispatch pull details:", err?.message || err);
      setError(err.message || 'Error pulling administrative escalations.');
    } finally {
      setIsLoading(false);
    }
  };

  // Live synchrony with issue submissions/modifications
  useEffect(() => {
    fetchEscalations();
  }, [issues]);

  return (
    <div id="escalation-alerts-container" className="bg-white rounded-2xl border border-red-100 shadow-md p-5 flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-rose-50 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="bg-rose-50 text-rose-600 p-2 rounded-xl border border-rose-100 animate-pulse">
            <ShieldAlert className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-display font-bold text-slate-900 leading-none">Automated Escalation System</h3>
              <span className="text-[10px] bg-rose-500 text-white font-extrabold px-1.5 py-0.5 rounded-full animate-bounce">
                CRITICAL
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Formal warnings routed automatically to Metropolitan authorities</p>
          </div>
        </div>
        <button
          onClick={fetchEscalations}
          disabled={isLoading}
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-rose-600 hover:text-rose-800 disabled:text-slate-400 transition cursor-pointer"
          title="Refresh real-time warnings"
        >
          <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Sync Live</span>
        </button>
      </div>

      {isLoading && escalations.length === 0 ? (
        <div className="py-8 flex flex-col items-center justify-center text-slate-450 space-y-2">
          <RefreshCw className="h-6 w-6 animate-spin text-rose-500" />
          <p className="text-xs font-semibold font-display animate-pulse text-slate-500">Scanning priorities for urgent escalation...</p>
        </div>
      ) : error ? (
        <div className="text-xs text-rose-700 bg-rose-50 rounded-xl p-3 border border-rose-100 flex items-start gap-1.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{error}</span>
        </div>
      ) : escalations.length === 0 ? (
        <div className="py-6 px-4 bg-slate-50 border border-slate-100 rounded-xl text-center flex flex-col items-center justify-center space-y-2">
          <Landmark className="h-7 w-7 text-slate-300" />
          <p className="text-xs font-bold text-slate-700">No High Severity 'Reported' Hazards Active</p>
          <p className="text-[10px] text-slate-400 max-w-xs leading-normal">
            New High severity issues are automatically escalated to their respective metropolitan departments using our integrated Gemini system. All systems nominal.
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {escalations.map((notice, idx) => (
              <motion.div
                key={notice.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: idx * 0.05 }}
                className="group relative bg-rose-50/10 hover:bg-rose-50/30 border border-slate-100 rounded-xl p-4 transition-all duration-300 flex flex-col space-y-3 shadow-sm"
              >
                {/* Accent side border */}
                <span className="absolute left-0 top-0 bottom-0 w-1 bg-rose-500 rounded-l-xl" />

                {/* Notice Top Metadata */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pl-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="bg-indigo-600 text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded leading-none flex items-center gap-1 uppercase tracking-wider">
                      <Building className="h-2.5 w-2.5" />
                      {notice.department}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1 leading-none">
                    <Clock className="h-3 w-3 text-slate-350" />
                    {new Date(notice.createdAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                {/* Title and Address Context */}
                <div className="space-y-1 pl-1.5">
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition">
                    🚨 ESCALATED: {notice.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1 shrink-0">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{notice.locationText}</span>
                  </p>
                </div>

                {/* Formal Urgent Generated message block */}
                <div className="bg-white border border-rose-100/40 rounded-xl p-3 shadow-sm">
                  <p className="text-xs font-mono font-medium text-slate-700 leading-relaxed whitespace-pre-line border-l-2 border-slate-200 pl-2.5">
                    {notice.message}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
