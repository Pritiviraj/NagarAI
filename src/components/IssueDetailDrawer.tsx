import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, ArrowUp, Send, CheckCircle, Clock, AlertTriangle, Building, ShieldCheck, Mail, Calendar, Users } from 'lucide-react';
import { CivicIssue, IssueStatus } from '../types';
import { clusterIssues } from '../utils/clustering';

interface IssueDetailDrawerProps {
  issue: CivicIssue | null;
  issues?: CivicIssue[];
  onSelectIssue?: (id: string) => void;
  onClose: () => void;
  onUpvote: (id: string) => void;
  onStatusChange: (id: string, status: IssueStatus) => void;
  onAddComment: (id: string, userEmail: string, text: string) => void;
  userEmail: string;
}

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'High': return '#ef4444'; // Red
    case 'Medium': return '#f59e0b'; // Amber
    case 'Low': return '#3b82f6'; // Blue
    default: return '#64748b'; // Slate
  }
};

export default function IssueDetailDrawer({
  issue,
  issues = [],
  onSelectIssue,
  onClose,
  onUpvote,
  onStatusChange,
  onAddComment,
  userEmail,
}: IssueDetailDrawerProps) {
  const [newComment, setNewComment] = useState('');
  const [commenterEmail, setCommenterEmail] = useState('');
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);

  if (!issue) return null;

  const cluster = issues.length > 0 ? clusterIssues(issues).find((c) => c.issues.some((item) => item.id === issue.id)) : null;
  const clusteredIssues = cluster ? cluster.issues.filter((i) => i.id !== issue.id) : [];

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsCommentSubmitting(true);
    try {
      await onAddComment(issue.id, commenterEmail, newComment.trim());
      setNewComment('');
    } catch (err: any) {
      console.info("Comment submission details:", err?.message || err);
    } finally {
      setIsCommentSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md flex flex-col h-full overflow-hidden">
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1">
          <ShieldCheck className="h-4 w-4" /> Issue Case Profile
        </span>
        <button
          onClick={onClose}
          className="h-8 w-8 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-500 transition active:scale-90"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Drawer Body Scroll */}
      <div className="flex-1 overflow-y-auto">
        {/* Full Image */}
        <div className="relative aspect-video w-full bg-slate-100 border-b border-slate-100 overflow-hidden">
          <img
            src={issue.imageUrl}
            alt={issue.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 right-4 bg-slate-900/85 backdrop-blur-md text-white font-mono text-xs font-semibold px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1">
            <span>#{issue.id.slice(0, 8)}</span>
          </div>

          <div
            className="absolute bottom-4 left-4 text-xs font-semibold text-white px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md"
            style={{ backgroundColor: getSeverityColor(issue.severity) }}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{issue.severity} Priority</span>
          </div>
        </div>

        <div className="p-5 space-y-6">
          {/* Main Titles */}
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-xl font-display font-bold text-slate-900 leading-snug">
                {issue.title}
              </h1>
              <button
                onClick={() => onUpvote(issue.id)}
                className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 font-bold px-3 py-1.5 rounded-xl transition text-xs shrink-0 active:scale-95 shadow-sm"
              >
                <ArrowUp className="h-4 w-4" />
                <span>{issue.upvotes || 0} Upvotes</span>
              </button>
            </div>

            <p className="text-sm text-slate-500 flex items-center gap-1.5">
              <span>📍</span>
              <span>{issue.locationText}</span>
            </p>
          </div>

          {/* Core Info Cards Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-slate-100 bg-slate-50/50 rounded-xl p-3 flex items-start gap-2.5">
              <Building className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assigned Department</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5 leading-snug">{issue.department || 'Awaiting dispatch'}</p>
              </div>
            </div>

            <div className="border border-slate-100 bg-slate-50/50 rounded-xl p-3 flex items-start gap-2.5">
              <Clock className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Repair Pipeline Estimate</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5 leading-snug">{issue.estimatedRepairTime || 'To be scheduled'}</p>
              </div>
            </div>
          </div>

          {/* Case Description */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Case Details</h3>
            <p className="text-sm text-slate-600 leading-relaxed font-sans">{issue.description}</p>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-sans mt-3.5 pt-3.5 border-t border-slate-200/50">
              <Calendar className="h-3.5 w-3.5" />
              <span>Reported on {new Date(issue.createdAt).toLocaleString()}</span>
            </div>
          </div>

          {/* SPATIAL CLUSTER GROUPING VIEW */}
          {clusteredIssues.length > 0 && (
            <div className="border border-indigo-100 bg-indigo-50/20 rounded-xl p-4.5 space-y-3">
              <div className="flex items-center gap-1.5 text-indigo-700">
                <Users className="h-4.5 w-4.5 animate-pulse" />
                <h4 className="text-xs font-bold uppercase tracking-wider font-display">
                  👥 Grouped Cluster ({clusteredIssues.length + 1} Citizen Reports)
                </h4>
              </div>
              <p className="text-xs text-slate-600 leading-normal">
                This report is grouped with <strong className="text-indigo-600">{clusteredIssues.length} other</strong> nearby report(s) of the same category (within 100 meters).
              </p>
              <div className="space-y-2 mt-2 pt-2 border-t border-indigo-100/40">
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Other Reports In Cluster:</p>
                <div className="grid grid-cols-1 gap-2.5 max-h-36 overflow-y-auto pr-1">
                  {clusteredIssues.map((oth) => (
                    <div
                      key={oth.id}
                      onClick={() => onSelectIssue && onSelectIssue(oth.id)}
                      className="flex items-center gap-3 bg-white hover:bg-indigo-50/40 border border-slate-100 hover:border-indigo-200 rounded-lg p-2.5 cursor-pointer transition shadow-sm"
                    >
                      <img
                        src={oth.imageUrl}
                        alt={oth.title}
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 object-cover rounded-md border border-slate-100 shadow-sm shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">{oth.title}</p>
                        <p className="text-[10px] text-slate-400 shrink-0 font-mono">
                          Reported: {new Date(oth.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded shadow-sm">
                        ▲ {oth.upvotes || 0}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ADMINISTRATIVE CITY CONSOLE */}
          <div className="border border-amber-200/60 bg-amber-50/15 rounded-xl p-4.5 space-y-3.5">
            <div className="flex items-center gap-2">
              <span className="text-sm">🚧</span>
              <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider font-display">Administrative Lifecycle Control</h3>
            </div>
            
            <p className="text-xs text-slate-500 leading-normal">
              Simulate municipal operations by updating the current resolution status. Updates are reflected across listings immediately.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['Reported', 'Under Review', 'In Progress', 'Resolved'] as const).map((statusValue) => {
                const isActive = issue.status === statusValue;
                let activeStyles = '';
                if (isActive) {
                  if (statusValue === 'Resolved') activeStyles = 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-100';
                  else if (statusValue === 'In Progress') activeStyles = 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-100';
                  else if (statusValue === 'Under Review') activeStyles = 'bg-blue-500 text-white border-blue-500 shadow-md shadow-blue-100';
                  else activeStyles = 'bg-slate-700 text-white border-slate-700 shadow-md shadow-slate-100';
                }
                return (
                  <button
                    key={statusValue}
                    type="button"
                    onClick={() => onStatusChange(issue.id, statusValue)}
                    className={`py-2 text-[10px] font-semibold border-2 rounded-lg transition active:scale-95 ${
                      isActive
                        ? activeStyles
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {statusValue}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CITIZEN COMMENTS AREA */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-800 border-b border-slate-100 pb-2">
              Citizen Discussion Feed ({issue.comments?.length || 0})
            </h3>

            {/* Comment boxes scrollbox */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {!issue.comments || issue.comments.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-lg">
                  No public comments posted on this ticket yet. Be the first to share details!
                </p>
              ) : (
                issue.comments.map((comment) => (
                  <div key={comment.id} className="bg-slate-50 border border-slate-100 p-3 rounded-xl space-y-1.5 flex flex-col">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-indigo-700 flex items-center gap-1">
                        <Mail className="h-3 w-3 text-indigo-400" />
                        {comment.userEmail}
                      </span>
                      <span className="text-slate-400 text-[10px]">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed font-sans pr-1">
                      {comment.text}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Post comment form */}
            <form onSubmit={handleCommentSubmit} className="space-y-3 border-t border-slate-100 pt-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Share details, structural threats, or team operations updates..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 text-xs border border-slate-200 focus:outline-none focus:border-indigo-400 px-3 py-2 rounded-xl bg-slate-50/50 hover:bg-slate-50 focus:bg-white transition"
                />
                <button
                  type="submit"
                  disabled={isCommentSubmitting || !newComment.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold rounded-xl px-4 py-2 hover:shadow-md transition active:scale-95 flex items-center justify-center cursor-pointer text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Comment Mail ID</label>
                <input
                  type="email"
                  required
                  value={commenterEmail}
                  onChange={(e) => setCommenterEmail(e.target.value)}
                  placeholder="name@sfmail.org"
                  className="w-full text-[10px] font-mono border border-slate-200 focus:outline-none focus:border-indigo-400 px-2 py-1 rounded text-slate-500 bg-white"
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
