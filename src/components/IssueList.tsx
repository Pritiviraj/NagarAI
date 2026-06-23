import React, { useState } from 'react';
import { Search, SlidersHorizontal, ArrowUp, MessageSquare, ArrowUpDown, Clock } from 'lucide-react';
import { CivicIssue, IssueType, IssueSeverity, IssueStatus } from '../types';
import { clusterIssues } from '../utils/clustering';

interface IssueListProps {
  issues: CivicIssue[];
  selectedIssueId: string | null;
  onSelectIssue: (id: string) => void;
  onUpvoteIssue: (id: string) => void;
  onStatusChange: (id: string, status: IssueStatus) => void;
}

const getIssueEmoji = (type: string) => {
  switch (type) {
    case 'Pothole': return '🕳️';
    case 'Broken Streetlight': return '💡';
    case 'Water Leakage': return '💧';
    case 'Graffiti': return '🎨';
    case 'Trash/Illegal Dumping': return '🗑️';
    case 'Damaged Sidewalk': return '🚧';
    default: return '⚠️';
  }
};

const getSeverityStyles = (severity: IssueSeverity) => {
  switch (severity) {
    case 'High':
      return 'bg-red-50 text-red-700 border-red-100';
    case 'Medium':
      return 'bg-amber-50 text-amber-700 border-amber-100';
    case 'Low':
      return 'bg-blue-50 text-blue-700 border-blue-100';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-100';
  }
};

const getStatusBadge = (status: IssueStatus) => {
  switch (status) {
    case 'Resolved':
      return { text: 'Resolved', styles: 'bg-emerald-50 text-emerald-800 border-emerald-100', dot: 'bg-emerald-500' };
    case 'In Progress':
      return { text: 'In Progress', styles: 'bg-orange-50 text-orange-800 border-orange-100 animate-pulse', dot: 'bg-orange-500' };
    case 'Under Review':
      return { text: 'Under Review', styles: 'bg-blue-50 text-blue-800 border-blue-100', dot: 'bg-blue-500' };
    default:
      return { text: 'Reported', styles: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-400' };
  }
};

export default function IssueList({
  issues,
  selectedIssueId,
  onSelectIssue,
  onUpvoteIssue,
  onStatusChange,
}: IssueListProps) {
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'Date' | 'Upvotes'>('Date');

  // Static options
  const TYPES = ['All', 'Pothole', 'Broken Streetlight', 'Water Leakage', 'Graffiti', 'Trash/Illegal Dumping', 'Damaged Sidewalk', 'Other'];
  const STATUSES = ['All', 'Reported', 'Under Review', 'In Progress', 'Resolved'];
  const SEVERITIES = ['All', 'Low', 'Medium', 'High'];

  // Handle upvote call
  const handleUpvoteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onUpvoteIssue(id);
  };

  // Filter & Sort logic
  const filteredIssues = issues
    .filter((issue) => {
      const matchesSearch =
        issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.locationText.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = selectedType === 'All' || issue.issueType === selectedType;
      const matchesStatus = selectedStatus === 'All' || issue.status === selectedStatus;
      const matchesSeverity = selectedSeverity === 'All' || issue.severity === selectedSeverity;

      return matchesSearch && matchesType && matchesStatus && matchesSeverity;
    })
    .sort((a, b) => {
      if (sortBy === 'Upvotes') {
        return (b.upvotes || 0) - (a.upvotes || 0);
      }
      // Date newest first
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200/80 shadow-md">
      {/* List Header and Filter panel */}
      <div className="p-5 border-b border-slate-100 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-display font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Report Dashboard</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-sans font-medium">
              {filteredIssues.length} active
            </span>
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Refine Criteria</span>
          </div>
        </div>

        {/* Text Filter */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search keywords, street details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-sm font-sans pl-9.5 pr-4 py-2 bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200/80 focus:border-indigo-400 focus:outline-none rounded-xl transition"
          />
        </div>

        {/* Dropdowns panel */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Issue Category</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-lg font-medium text-slate-700 cursor-pointer"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Severity Priority</label>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-lg font-medium text-slate-700 cursor-pointer"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status Phase</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-lg font-medium text-slate-700 cursor-pointer"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>{st === 'All' ? 'All' : st}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Sorters and order toggle */}
        <div className="flex items-center justify-between border-t border-slate-50 pt-3">
          <span className="text-[11px] text-slate-400 font-medium">Sorting preferences:</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSortBy('Date')}
              className={`px-2.5 py-1 text-xs rounded-md font-semibold transition flex items-center gap-1 ${
                sortBy === 'Date'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Clock className="h-3 w-3" />
              <span>Newest</span>
            </button>
            <button
              onClick={() => setSortBy('Upvotes')}
              className={`px-2.5 py-1 text-xs rounded-md font-semibold transition flex items-center gap-1 ${
                sortBy === 'Upvotes'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <ArrowUp className="h-3 w-3" />
              <span>Upvotes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cards Scrollbox */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {issues.length === 0 ? (
          <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center h-full min-h-[220px]">
            <div className="bg-indigo-50 h-14 w-14 text-indigo-600 border border-indigo-100 rounded-full flex items-center justify-center text-2xl mb-4 animate-bounce">
              📢
            </div>
            <p className="text-sm font-bold text-slate-850">Be the first to report a civic issue in your area!</p>
            <p className="text-xs text-slate-400 mt-1.5 max-w-xs px-4">
              Your community depends on you. Help us identify city hazards, potholes, or lighting disruptions.
            </p>
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center h-full">
            <div className="bg-slate-50 h-10 w-10 text-slate-400 border border-slate-100 rounded-full flex items-center justify-center text-base mb-3 font-display">
              🔍
            </div>
            <p className="text-sm font-semibold text-slate-700">No complaints match filters</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">Try selecting 'All' in categories or refining your keyword keywords</p>
          </div>
        ) : (
          clusterIssues(filteredIssues).map((cluster) => {
            const hasMultiple = cluster.issues.length > 1;
            const issue = cluster.mainIssue;
            const isSelected = selectedIssueId ? cluster.issues.some((img) => img.id === selectedIssueId) : false;
            const badge = getStatusBadge(issue.status);

            const totalUpvotes = cluster.issues.reduce((sum, item) => sum + (item.upvotes || 0), 0);
            const totalComments = cluster.issues.reduce((sum, item) => sum + (item.comments ? item.comments.length : 0), 0);

            if (hasMultiple) {
              return (
                <div
                  key={cluster.id}
                  onClick={() => onSelectIssue(issue.id)}
                  className={`p-4 flex flex-col gap-3.5 cursor-pointer transition relative group ${
                    isSelected 
                      ? 'bg-indigo-50/50 border-l-4 border-l-indigo-500 pl-3' 
                      : 'hover:bg-slate-50/50 border-l-4 border-l-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-display font-bold text-indigo-600 bg-indigo-50/80 border border-indigo-100 rounded-lg px-2.5 py-0.5 shadow-sm animate-pulse flex items-center gap-1">
                        👥 {cluster.issues.length} citizens reported this issue
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(issue.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="relative h-16 w-16 shrink-0">
                      <div className="absolute top-1 left-1 inset-y-0 h-14 w-14 rounded-xl bg-slate-300 border border-slate-300/50 rotate-3 z-0 animate-pulse" />
                      <div className="absolute top-0.5 left-0.5 inset-y-0 h-15 w-15 rounded-xl bg-slate-200 border border-slate-200/50 -rotate-3 z-10 animate-pulse" />
                      <div className="relative h-16 w-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shadow z-20 group">
                        <img
                          src={issue.imageUrl}
                          alt={issue.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <div className="absolute top-1 left-1 bg-white/95 rounded-md px-1 py-0.5 text-[11px] shadow-sm font-sans flex items-center justify-center leading-none">
                          {getIssueEmoji(issue.issueType)}
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-semibold text-slate-500">
                          {issue.issueType}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 leading-snug truncate">
                        {issue.title}
                      </h3>

                      <p className="text-xs text-slate-500 leading-normal truncate">
                        📍 {issue.locationText} (+ {cluster.issues.length - 1} nearby coordinates)
                      </p>

                      <div className="flex items-center gap-2 pt-1">
                        <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full border font-semibold ${getSeverityStyles(issue.severity)}`}>
                          {issue.severity} priority
                        </span>

                        <div className="relative inline-flex items-center" onClick={(e) => e.stopPropagation()}>
                          <span className={`absolute left-2 h-1.5 w-1.5 rounded-full ${badge.dot} pointer-events-none`} />
                          <select
                            value={issue.status}
                            onChange={(e) => {
                              e.stopPropagation();
                              onStatusChange(issue.id, e.target.value as IssueStatus);
                            }}
                            className={`text-[10px] pl-4.5 pr-2.5 py-0.5 rounded-full border-2 font-semibold cursor-pointer outline-none bg-white/50 hover:bg-white transition ${badge.styles}`}
                          >
                            <option value="Reported" className="bg-white text-slate-850">Reported</option>
                            <option value="Under Review" className="bg-white text-slate-850">Under Review</option>
                            <option value="In Progress" className="bg-white text-slate-850">In Progress</option>
                            <option value="Resolved" className="bg-white text-slate-850">Resolved</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-between py-1 shrink-0">
                      <button
                        onClick={(e) => handleUpvoteClick(e, issue.id)}
                        className="flex flex-col items-center transition hover:text-indigo-600 bg-slate-50 hover:bg-slate-100 border border-slate-100 p-1.5 rounded-xl text-slate-500 active:scale-95 shadow-sm"
                        title="Signify civic urgency of all grouped reports"
                      >
                        <ArrowUp className="h-4.5 w-4.5" />
                        <span className="text-[11px] font-mono font-bold mt-0.5">
                          {totalUpvotes}
                        </span>
                      </button>

                      {totalComments > 0 && (
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400 mt-2">
                          <MessageSquare className="h-3 w-3" />
                          <span>{totalComments}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5" onClick={(e) => e.stopPropagation()}>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Complainant Photo Proof Panel</p>
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                      {cluster.issues.map((chIssue) => (
                        <div
                          key={chIssue.id}
                          onClick={() => onSelectIssue(chIssue.id)}
                          className="relative h-14 w-14 rounded-lg overflow-hidden shrink-0 bg-slate-200 border border-white hover:border-indigo-400 cursor-pointer shadow-sm transition-all hover:scale-105 active:scale-95 group/photo"
                          title="Click to view details of this specific report"
                        >
                          <img
                            src={chIssue.imageUrl}
                            alt={chIssue.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute top-0.5 right-0.5 bg-black/65 text-white text-[8px] font-mono px-1 rounded">
                            {new Date(chIssue.createdAt).toLocaleDateString(undefined, {month: 'numeric', day: 'numeric'})}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={issue.id}
                onClick={() => onSelectIssue(issue.id)}
                className={`p-4 flex gap-4 cursor-pointer transition relative group ${
                  isSelected 
                    ? 'bg-indigo-50/50 border-l-4 border-l-indigo-500 pl-3' 
                    : 'hover:bg-slate-50/50 border-l-4 border-l-transparent'
                }`}
              >
                <div className="relative h-16 w-16 rounded-xl overflow-hidden shrink-0 bg-slate-100 border border-slate-200">
                  <img
                    src={issue.imageUrl}
                    alt={issue.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute top-1 left-1 bg-white/95 rounded-md px-1 py-0.5 text-[11px] shadow-sm font-sans flex items-center justify-center leading-none">
                    {getIssueEmoji(issue.issueType)}
                  </div>
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-semibold text-slate-500">
                      {issue.issueType}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(issue.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-800 leading-snug truncate">
                    {issue.title}
                  </h3>

                  <p className="text-xs text-slate-500 leading-normal truncate">
                    📍 {issue.locationText}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full border font-semibold ${getSeverityStyles(issue.severity)}`}>
                      {issue.severity} priority
                    </span>

                    <div className="relative inline-flex items-center" onClick={(e) => e.stopPropagation()}>
                      <span className={`absolute left-2 h-1.5 w-1.5 rounded-full ${badge.dot} pointer-events-none`} />
                      <select
                        value={issue.status}
                        onChange={(e) => {
                          e.stopPropagation();
                          onStatusChange(issue.id, e.target.value as IssueStatus);
                        }}
                        className={`text-[10px] pl-4.5 pr-2.5 py-0.5 rounded-full border-2 font-semibold cursor-pointer outline-none bg-white/50 hover:bg-white transition ${badge.styles}`}
                      >
                        <option value="Reported" className="bg-white text-slate-850">Reported</option>
                        <option value="Under Review" className="bg-white text-slate-850">Under Review</option>
                        <option value="In Progress" className="bg-white text-slate-850">In Progress</option>
                        <option value="Resolved" className="bg-white text-slate-850">Resolved</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-between py-1 shrink-0">
                  <button
                    onClick={(e) => handleUpvoteClick(e, issue.id)}
                    className="flex flex-col items-center transition hover:text-indigo-600 bg-slate-50 hover:bg-slate-100 border border-slate-100 p-1.5 rounded-xl text-slate-500 active:scale-95"
                    title="Signify civic urgency (Upvote)"
                  >
                    <ArrowUp className="h-4.5 w-4.5" />
                    <span className="text-[11px] font-mono font-bold mt-0.5">
                      {issue.upvotes || 0}
                    </span>
                  </button>

                  {issue.comments && issue.comments.length > 0 && (
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <MessageSquare className="h-3 w-3" />
                      <span>{issue.comments.length}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
