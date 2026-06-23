import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Eye, ListFilter, Sparkles, PlusCircle, Volume2, HardDrive, Phone, ExternalLink, Trophy } from 'lucide-react';
import { CivicIssue, IssueStatus } from './types';
import CivicMap from './components/CivicMap';
import ReportForm from './components/ReportForm';
import IssueList from './components/IssueList';
import IssueDetailDrawer from './components/IssueDetailDrawer';
import CivicInsights from './components/CivicInsights';
import EscalationAlerts from './components/EscalationAlerts';

// Personal ID returned by system credentials
const DEFAULT_USER_EMAIL = 'lordpritiviraj89@gmail.com';

const mockGeocode = (lat: number, lng: number): string => {
  const avenues = [
    'Road No. 36, Jubilee Hills', 
    'Road No. 1, Banjara Hills', 
    'HITEC City Main Rd',
    'Gachibowli Flyover', 
    'Charminar Rd', 
    'Begumpet Rd', 
    'Abids Road', 
    'NTR Marg', 
    'Somajiguda Rd'
  ];
  const index = Math.floor(Math.abs(lat + lng) * 10000) % avenues.length;
  const streetName = avenues[index];
  const houseNum = Math.floor(Math.abs(lat) * 10000) % 2900 + 100;
  return `${houseNum}, ${streetName}, Hyderabad, Telangana 500001`;
};

export default function App() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [pinnedLocation, setPinnedLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [isFetchLoading, setIsFetchLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPointsToast, setShowPointsToast] = useState(false);

  // Civic Points Calculation (10 per report, plus 5 extra per upvote on user's reports)
  const userIssues = issues.filter((issue) => issue.userEmail === DEFAULT_USER_EMAIL);
  const basePoints = userIssues.length * 10;
  const upvotePoints = userIssues.reduce((acc, issue) => {
    const upvotesCount = issue.upvotes || 0;
    const additionalUpvotes = upvotesCount > 1 ? upvotesCount - 1 : 0;
    return acc + (additionalUpvotes * 5);
  }, 0);
  const civicPoints = basePoints + upvotePoints;

  // Load Issues from Database on Mount
  useEffect(() => {
    loadIssues();
  }, []);

  const loadIssues = async () => {
    setIsFetchLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/issues');
      if (response.ok) {
        const data = await response.json();
        setIssues(data);
      } else {
        throw new Error('Could not retrieve civic reports from the county database.');
      }
    } catch (err: any) {
      console.info("Retrieved complaints log detail:", err?.message || err);
      setErrorMessage(err.message || 'An network connection error occurred while querying complaints.');
    } finally {
      setIsFetchLoading(false);
    }
  };

  // Upvote Handler
  const handleUpvote = async (id: string) => {
    try {
      const response = await fetch(`/api/issues/${id}/upvote`, {
        method: 'POST',
      });
      if (response.ok) {
        const updatedIssue = await response.json();
        setIssues((prev) => prev.map((issue) => (issue.id === id ? updatedIssue : issue)));
      }
    } catch (err: any) {
      console.info('Upvote tracking detail:', err?.message || err);
    }
  };

  // Status Change Handler (Administrative simulation)
  const handleStatusChange = async (id: string, status: IssueStatus) => {
    try {
      const response = await fetch(`/api/issues/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        const updatedIssue = await response.json();
        setIssues((prev) => prev.map((issue) => (issue.id === id ? updatedIssue : issue)));
      }
    } catch (err: any) {
      console.info('Ticket status administrative detail:', err?.message || err);
    }
  };

  // Add Comment Handler
  const handleAddComment = async (id: string, userEmail: string, text: string) => {
    try {
      const response = await fetch(`/api/issues/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail, text })
      });
      if (response.ok) {
        const newComment = await response.json();
        setIssues((prev) =>
          prev.map((issue) => {
            if (issue.id === id) {
              return {
                ...issue,
                comments: [...(issue.comments || []), newComment],
              };
            }
            return issue;
          })
        );
      }
    } catch (err: any) {
      console.info('Comment contribution detail:', err?.message || err);
    }
  };

  // Report creation completed callback
  const handleReportCreated = (newIssue: CivicIssue) => {
    setIssues((prev) => [newIssue, ...prev]);
    setSelectedIssueId(newIssue.id); // Fly to the newly submitted report automatically!
    
    // Trigger toast notification for earning 10 Civic Points
    setShowPointsToast(true);
    // Auto collapse notification after 4.5 seconds
    setTimeout(() => {
      setShowPointsToast(false);
    }, 4500);
  };

  // Selecting a spot on the interactive map
  const handleMapClick = (lat: number, lng: number) => {
    const generatedAddress = mockGeocode(lat, lng);
    setPinnedLocation({ lat, lng, address: generatedAddress });
  };

  const handleClearPinnedLocation = () => {
    setPinnedLocation(null);
  };

  // Find currently open issue details
  const currentSelectedIssue = issues.find((issue) => issue.id === selectedIssueId) || null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800">
      {/* Premium Header Design */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-500 shadow-md shadow-indigo-200 flex items-center justify-center text-white">
            <span className="text-xl font-display font-black">N</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-display font-bold text-slate-900 tracking-tight">NagarAI</span>
              <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-1.5 py-0.2 rounded font-semibold whitespace-nowrap">INDIA PORTAL</span>
            </div>
            <p className="text-xs text-slate-500 leading-none">Your complaint, automatically escalated. No more ignored issues.</p>
          </div>
        </div>

        {/* User Badge Details */}
        <div className="flex items-center gap-4 text-xs font-sans">
          {/* Civic Points Badge with Trophy/Star */}
          <div 
            id="civic-points-badge"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold shadow-sm hover:scale-105 transition duration-200 cursor-help"
            title="Earn points by submitting complaints and gaining upvotes"
          >
            <Trophy className="h-4 w-4 text-amber-600 fill-amber-300/20" />
            <span className="font-mono text-xs">{civicPoints}</span>
            <span className="text-[11px] font-sans text-amber-700 font-medium">Civic Points</span>
          </div>

          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Citizen Portal</span>
            <span className="font-semibold text-slate-600 font-sans">Hyderabad District</span>
          </div>
          <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-indigo-600 font-bold text-xs shadow-inner">
            HP
          </div>
        </div>
      </header>

      {/* Main Responsive Grid Workspace */}
      <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto w-full overflow-hidden">
        
        {/* Left Side: Report complaints panel (Col size 4) */}
        <div className="lg:col-span-4 h-[calc(100vh-170px)] min-h-[550px] flex flex-col">
          <ReportForm
            onReportCreated={handleReportCreated}
            pinnedLocation={pinnedLocation}
            onClearPinnedLocation={handleClearPinnedLocation}
            userEmail={DEFAULT_USER_EMAIL}
          />
        </div>

        {/* Center: Leaflet map + search lists (Col size 5 or 8 depending on detail drawer state) */}
        <div className={`${currentSelectedIssue ? 'lg:col-span-4' : 'lg:col-span-8'} h-[calc(100vh-170px)] min-h-[550px] flex flex-col gap-6 transition-all duration-300 overflow-y-auto pr-1.5 pb-6`}>
          {/* Embedded Map segment */}
          <div className="min-h-[300px] h-[300px] shrink-0">
            <CivicMap
              issues={issues}
              selectedIssueId={selectedIssueId}
              onSelectIssue={setSelectedIssueId}
              onMapClick={handleMapClick}
              newIssueLocation={pinnedLocation ? { lat: pinnedLocation.lat, lng: pinnedLocation.lng } : null}
            />
          </div>

          {/* Search table listing segment */}
          <div className="shrink-0">
            <IssueList
              issues={issues}
              selectedIssueId={selectedIssueId}
              onSelectIssue={setSelectedIssueId}
              onUpvoteIssue={handleUpvote}
              onStatusChange={handleStatusChange}
            />
          </div>

          {/* AI Insights & Diagnostics Panel */}
          <div className="shrink-0">
            <CivicInsights issues={issues} />
          </div>

          {/* Automated Escalation System Warnings Panel */}
          <div className="shrink-0">
            <EscalationAlerts issues={issues} />
          </div>
        </div>

        {/* Right Side Drawer: Display metadata card profile (Col size 4) */}
        <AnimatePresence mode="wait">
          {currentSelectedIssue && (
            <motion.div
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 50, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="lg:col-span-4 h-[calc(100vh-170px)] min-h-[550px]"
            >
              <IssueDetailDrawer
                issue={currentSelectedIssue}
                issues={issues}
                onSelectIssue={setSelectedIssueId}
                onClose={() => setSelectedIssueId(null)}
                onUpvote={handleUpvote}
                onStatusChange={handleStatusChange}
                onAddComment={handleAddComment}
                userEmail={DEFAULT_USER_EMAIL}
              />
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Floating System Status Footer */}
      <footer className="bg-white border-t border-slate-200 py-3.5 px-6 flex flex-col sm:flex-row items-center justify-between text-slate-500 gap-2 text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-500" />
          <span>Active integration status: <strong className="text-slate-700">Gemini-3.5-Flash Active (Vision enabled)</strong></span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-mono">
            <span>Server local clock:</span>
            <span className="font-semibold text-slate-700">2026-06-23</span>
          </span>
          <a
            href="https://console.cloud.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-indigo-600 transition flex items-center gap-1 font-semibold"
          >
            County Admin Console <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </footer>

      {/* Toast Notification for Civic Points */}
      <AnimatePresence>
        {showPointsToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-[9999] max-w-sm bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-2xl p-4 shadow-xl flex items-center gap-3.5 border border-amber-400"
          >
            <div className="bg-white/20 p-2.5 rounded-xl border border-white/25 flex items-center justify-center animate-bounce">
              <Trophy className="h-6 w-6 text-yellow-300 fill-yellow-300/20" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold tracking-tight">Congratulations!</p>
              <p className="text-[11px] text-white/95 font-medium leading-normal mt-0.5">
                You earned 10 Civic Points for reporting this issue!
              </p>
            </div>
            <button 
              type="button"
              onClick={() => setShowPointsToast(false)}
              className="text-white/60 hover:text-white font-bold ml-1 text-sm bg-black/10 rounded-full h-6 w-6 flex items-center justify-center cursor-pointer hover:bg-black/20 shrink-0"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
