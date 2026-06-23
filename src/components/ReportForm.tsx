import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, UploadCloud, Sparkles, MapPin, AlertCircle, HelpCircle, Check, Loader2, RefreshCw, Mic, MicOff } from 'lucide-react';
import { IssueType, IssueSeverity } from '../types';

interface ReportFormProps {
  onReportCreated: (newIssue: any) => void;
  pinnedLocation: { lat: number; lng: number; address?: string } | null;
  onClearPinnedLocation: () => void;
  userEmail: string;
}

const ISSUE_TYPES: IssueType[] = [
  'Pothole',
  'Broken Streetlight',
  'Water Leakage',
  'Graffiti',
  'Trash/Illegal Dumping',
  'Damaged Sidewalk',
  'Other'
];

const SEVERITIES: IssueSeverity[] = ['Low', 'Medium', 'High'];

export default function ReportForm({
  onReportCreated,
  pinnedLocation,
  onClearPinnedLocation,
  userEmail,
}: ReportFormProps) {
  // Image states
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuccess, setAiSuccess] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationText, setLocationText] = useState('');
  const [latitude, setLatitude] = useState<number | ''>('');
  const [longitude, setLongitude] = useState<number | ''>('');
  const [issueType, setIssueType] = useState<IssueType>('Other');
  const [severity, setSeverity] = useState<IssueSeverity>('Medium');
  const [department, setDepartment] = useState('');
  const [estimatedRepairTime, setEstimatedRepairTime] = useState('');
  const [citizenEmail, setCitizenEmail] = useState('');
  
  // Interaction states
  const [isDragActive, setIsDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Voice dictation states
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setSpeechSupported(false);
    }
  }, []);

  const handleVoiceInput = () => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setSpeechSupported(false);
      setAiError("Web Speech API is not supported in this browser environment. Direct keyboard entry is ready.");
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.info("Speech recognition stop details:", e);
        }
      }
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onerror = (event: any) => {
        console.info('Speech recognition inactive or interrupted:', event?.error || event);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          const sentences = transcript.split(/[.!?]+/);
          const firstSentence = sentences[0]?.trim() || '';
          
          if (firstSentence.length > 55) {
            const words = firstSentence.split(/\s+/);
            const titlePart = words.slice(0, 7).join(' ') + '...';
            setTitle(titlePart);
          } else {
            setTitle(firstSentence);
          }
          
          setDescription(transcript);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.info('Speech recognition start note:', e);
      setIsRecording(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync pinned map location into form
  useEffect(() => {
    if (pinnedLocation) {
      setLatitude(pinnedLocation.lat);
      setLongitude(pinnedLocation.lng);
      if (pinnedLocation.address) {
        setLocationText(pinnedLocation.address);
      } else {
        // Fallback placeholder address
        setLocationText(`${pinnedLocation.lat.toFixed(5)}, ${pinnedLocation.lng.toFixed(5)} (Pinned on Map)`);
      }
    }
  }, [pinnedLocation]);

  // Compress and convert file to base64
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setAiError('Unsupported file format. Please drop or tap a valid image photo file (JPG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const result = e.target?.result as string;
      // Compressing client-side to keep base64 payloads lightweight (max 800px width)
      const img = new Image();
      img.src = result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDimension = 800;
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height *= maxDimension / width;
            width = maxDimension;
          } else {
            width *= maxDimension / height;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        // Compress at 80% JPEG quality
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
        setImagePreview(compressedBase64);
        triggerGeminiVisionAnalysis(compressedBase64);
      };
    };
  };

  // Trigger server-side Vision API
  const triggerGeminiVisionAnalysis = async (base64Image: string) => {
    setIsAiAnalyzing(true);
    setAiError(null);
    setAiSuccess(false);

    try {
      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server rejected vision parsing.');
      }

      const analyzed = await response.json();

      // Autofill fields dynamically with AI recommendations
      if (analyzed.title) setTitle(analyzed.title);
      if (analyzed.description) setDescription(analyzed.description);
      if (analyzed.issueType && ISSUE_TYPES.includes(analyzed.issueType)) {
        setIssueType(analyzed.issueType);
      }
      if (analyzed.severity && SEVERITIES.includes(analyzed.severity)) {
        setSeverity(analyzed.severity);
      }
      if (analyzed.department) setDepartment(analyzed.department);
      if (analyzed.estimatedRepairTime) setEstimatedRepairTime(analyzed.estimatedRepairTime);

      setAiSuccess(true);
    } catch (err: any) {
      console.info("Image classification service is temporarily busy/offline. Handled gracefully. Fallback initiated.");
      setAiError(err.message || 'Gemini couldn\'t read the image. Feel free to fill in details manually.');
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview) {
      setSubmitError('An image/photo of the issue is required.');
      return;
    }
    if (!title || !locationText) {
      setSubmitError('Please supply a title and location coordinates.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const payload = {
      title,
      description,
      locationText,
      latitude: latitude || 37.7749,
      longitude: longitude || -122.4194,
      imageUrl: imagePreview,
      issueType,
      severity,
      department: department || 'Department of Public Works',
      estimatedRepairTime: estimatedRepairTime || '3-5 Business Days',
      userEmail: citizenEmail
    };

    try {
      const response = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || 'Failed to submit report to city server.');
      }

      const createdIssue = await response.json();
      setSubmitSuccess(true);
      
      // Post-success short timeout to flush values
      setTimeout(() => {
        onReportCreated(createdIssue);
        resetForm();
      }, 1000);

    } catch (err: any) {
      setSubmitError(err.message || 'An error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setImagePreview(null);
    setTitle('');
    setDescription('');
    setLocationText('');
    setLatitude('');
    setLongitude('');
    setIssueType('Other');
    setSeverity('Medium');
    setDepartment('');
    setEstimatedRepairTime('');
    setSubmitSuccess(false);
    setAiSuccess(false);
    setAiError(null);
    onClearPinnedLocation();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-6 h-full overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div>
          <h2 className="text-xl font-display font-semibold text-slate-900 tracking-tight">Report Public Complaint</h2>
          <p className="text-sm text-slate-500 mt-0.5">Submit safety hazards directly to municipal offices</p>
        </div>
        <div className="bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-xs text-indigo-700 font-semibold font-display">
          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
          <span>Gemini Vision</span>
        </div>
      </div>

      <div className="bg-indigo-50/60 border border-indigo-100/50 rounded-xl p-3.5 px-4 mb-6 text-xs text-indigo-900 font-medium flex items-center gap-2.5 shadow-sm">
        <span className="text-base select-none">📌</span>
        <span>Click on the map to pin your location, then upload a photo to get started.</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Visual drag and drop container */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Issue Snapshot Photograph</label>
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative rounded-xl border-2 border-dashed aspect-video flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 ${
              isDragActive
                ? 'border-indigo-500 bg-indigo-50/50 scale-[0.98]'
                : imagePreview
                ? 'border-emerald-200 bg-slate-50'
                : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {imagePreview ? (
              <>
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-slate-900/70 backdrop-blur-sm p-3 flex items-center justify-between text-white text-xs">
                  <div className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span>Photo Attached</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImagePreview(null);
                      setAiSuccess(false);
                      setAiError(null);
                    }}
                    className="hover:text-red-300 font-semibold transition"
                  >
                    Replace Photo
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center p-6 flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mb-3 shadow-sm">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-slate-700">Drag & drop your photo here</p>
                <p className="text-xs text-slate-400 mt-1">or click to browse local files (PNG, JPG)</p>
              </div>
            )}

            {/* Micro loaders for server-side AI Vision extraction */}
            <AnimatePresence>
              {isAiAnalyzing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-indigo-900/80 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 text-white"
                >
                  <Loader2 className="h-10 w-10 animate-spin text-indigo-300 mb-4" />
                  <motion.p
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 1.8 }}
                    className="text-sm font-semibold font-display tracking-wide"
                  >
                    AI Vision Analysis Active...
                  </motion.p>
                  <p className="text-xs text-indigo-200 mt-1.5 max-w-xs leading-relaxed">
                    Gemini is scanning for structural potholes, broken fixtures, and evaluating safety severities...
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* AI Info feedback */}
          {aiError && (
            <div className="mt-2.5 bg-amber-50 border border-amber-200 p-2.5 rounded-lg flex items-start gap-2 text-xs text-amber-800 leading-normal">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <span>{aiError}</span>
            </div>
          )}

          {aiSuccess && (
            <div className="mt-2.5 bg-emerald-50 border border-emerald-100 p-2.5 rounded-lg flex items-center justify-between text-xs text-emerald-800">
              <span className="flex items-center gap-1.5 font-semibold">
                <Check className="h-4 w-4 text-emerald-600" />
                Details auto-filled with Gemini AI Vision!
              </span>
              {imagePreview && (
                <button
                  type="button"
                  onClick={() => triggerGeminiVisionAnalysis(imagePreview)}
                  className="text-[10px] bg-white border border-emerald-200 px-2 py-0.5 rounded text-emerald-700 font-semibold flex items-center gap-1 hover:bg-emerald-100 transition"
                >
                  <RefreshCw className="h-2.5 w-2.5" /> Re-Scan
                </button>
              )}
            </div>
          )}
        </div>

        {/* Civic location and pin locator */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-indigo-600" /> Geolocation Pin
            </span>
            {pinnedLocation ? (
              <button
                type="button"
                onClick={onClearPinnedLocation}
                className="text-[11px] underline text-indigo-600 font-semibold"
              >
                Reset Map Pin
              </button>
            ) : (
              <span className="text-[10px] text-slate-400 italic">Select on map to auto-coordinate</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-1">Latitude</label>
              <input
                type="number"
                step="any"
                required
                value={latitude}
                onChange={(e) => setLatitude(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 17.3850"
                className="w-full text-xs font-mono bg-white border border-slate-200 focus:outline-none focus:border-indigo-400 p-2 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-1">Longitude</label>
              <input
                type="number"
                step="any"
                required
                value={longitude}
                onChange={(e) => setLongitude(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 78.4867"
                className="w-full text-xs font-mono bg-white border border-slate-200 focus:outline-none focus:border-indigo-400 p-2 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-1">Location / Closest Address</label>
            <input
              type="text"
              required
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
              placeholder="e.g. Near Gachibowli Flyover, Hyderabad"
              className="w-full text-sm bg-white border border-slate-200 focus:outline-none focus:border-indigo-400 p-2.5 rounded-lg"
            />
          </div>
        </div>

        {/* Dynamic Complaint Details */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-semibold text-slate-700">Report Title</label>
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all shadow-sm ${
                    isRecording
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700'
                  }`}
                  title={isRecording ? 'Stop recording voice' : 'Click to dictate report details by voice'}
                >
                  {isRecording ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" />
                      <span>Recording... (Click to Stop)</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5" />
                      <span>Dictate by Voice</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="relative flex items-center">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give this complaint a clear name"
                className="w-full text-sm border border-slate-200 focus:outline-none focus:border-indigo-400 pl-3.5 pr-10 py-2.5 rounded-xl border-slate-200"
              />
              {isRecording && (
                <span className="absolute right-3.5 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Extra Descriptions & Hazards (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Help our city crews with further hazard, structural, or size details..."
              rows={3}
              className="w-full text-sm border border-slate-200 focus:outline-none focus:border-indigo-400 px-3.5 py-2.5 rounded-xl resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Detected Issue Category</label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as IssueType)}
                className="w-full text-sm border border-slate-200 focus:outline-none focus:border-indigo-400 px-3.5 py-2.5 rounded-xl bg-white"
              >
                {ISSUE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Severity Priority</label>
              <div className="grid grid-cols-3 gap-2">
                {SEVERITIES.map((s) => {
                  const colors = {
                    Low: 'border-blue-200 active:bg-blue-150 text-blue-800 bg-blue-50/20 checked:bg-blue-500 hover:border-blue-500',
                    Medium: 'border-amber-200 text-amber-800 bg-amber-50/20 hover:border-amber-500',
                    High: 'border-red-200 text-red-800 bg-red-50/20 hover:border-red-500'
                  };
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSeverity(s)}
                      className={`py-2 text-xs font-semibold border-2 rounded-xl transition ${
                        severity === s
                          ? s === 'High'
                            ? 'border-red-500 bg-red-500 text-white'
                            : s === 'Medium'
                            ? 'border-amber-500 bg-amber-500 text-white'
                            : 'border-indigo-500 bg-indigo-500 text-white'
                          : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Governing Agency Dept.</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Greater Hyderabad Municipal Corporation (GHMC)"
                className="w-full text-sm border border-slate-200 focus:outline-none focus:border-indigo-400 px-3.5 py-2.5 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Estimated Repair Duration</label>
              <input
                type="text"
                value={estimatedRepairTime}
                onChange={(e) => setEstimatedRepairTime(e.target.value)}
                placeholder="e.g. 3-5 Business Days"
                className="w-full text-sm border border-slate-200 focus:outline-none focus:border-indigo-400 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Citizen Submitter Email</label>
            <input
              type="email"
              required
              value={citizenEmail}
              onChange={(e) => setCitizenEmail(e.target.value)}
              placeholder="jane.doe@hyderabadmail.in"
              className="w-full text-xs font-mono border border-slate-200 focus:outline-none focus:border-indigo-400 px-3 py-2 rounded-lg text-slate-600"
            />
          </div>
        </div>

        {submitError && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-xl flex items-start gap-2.5 text-xs text-red-800">
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-500" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || submitSuccess || isAiAnalyzing}
          className={`w-full py-3.5 rounded-xl text-sm font-semibold tracking-wide font-display text-white transition-all shadow-md active:scale-[0.99] flex items-center justify-center gap-2 ${
            submitSuccess
              ? 'bg-emerald-500'
              : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-100 focus:ring-4 focus:ring-indigo-200'
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Transmitting Complaint to City...</span>
            </>
          ) : submitSuccess ? (
            <>
              <Check className="h-4 w-4 text-white" />
              <span>Complaint Logged Successfully!</span>
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />
              <span>Submit Case to Municipal Office</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
