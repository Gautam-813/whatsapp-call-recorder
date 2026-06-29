/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Square, 
  Trash2, 
  Share2, 
  Check, 
  Copy, 
  Download, 
  RefreshCw, 
  FileText, 
  Smartphone, 
  X, 
  Info, 
  Volume2, 
  Shield, 
  ExternalLink, 
  Code2, 
  FolderOpen, 
  PhoneCall, 
  PhoneOff, 
  ArrowLeft,
  ChevronRight,
  Sparkles,
  Search,
  CheckCircle2,
  FileCode,
  Database,
  Lock,
  Menu
} from 'lucide-react';
import { androidProjectFiles, AndroidFile } from './androidCode';

// Interfaces for Simulator Recording State
interface MockRecording {
  id: string;
  timestamp: string;
  duration: number;
  micFileName: string;
  submixFileName: string;
  micSizeKb: number;
  submixSizeKb: number;
  dateStr: string;
}

export default function App() {
  // Navigation & UI selections
  const [selectedFile, setSelectedFile] = useState<AndroidFile>(androidProjectFiles[3]); // Default to MainActivity.kt
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [copiedState, setCopiedState] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'permissions' | 'guide'>('preview');

  // Simulator State
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [statusText, setStatusText] = useState<'Ready' | 'Recording' | 'Playing Mic' | 'Playing Speaker'>('Ready');
  
  // Permission Dialog States
  const [showMicPermission, setShowMicPermission] = useState(false);
  const [showProjectionPermission, setShowProjectionPermission] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  
  // Audio Playback Simulation State
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);
  const [currentlyPlayingTrack, setCurrentlyPlayingTrack] = useState<'mic' | 'submix' | null>(null);
  const [playbackTime, setPlaybackTime] = useState(0);
  
  // Notification state
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasNotification, setHasNotification] = useState(false);

  // WhatsApp active call simulation state
  const [showWhatsAppCallSim, setShowWhatsAppCallSim] = useState(false);
  const [whatsappCallTime, setWhatsappCallTime] = useState(0);

  // Lists of mock recordings (saved in react state)
  const [recordings, setRecordings] = useState<MockRecording[]>([
    {
      id: 'rec_1',
      timestamp: '20260628_182045',
      duration: 48,
      micFileName: 'REC_20260628_182045_MIC.m4a',
      submixFileName: 'REC_20260628_182045_SUBMIX.m4a',
      micSizeKb: 768,
      submixSizeKb: 1536,
      dateStr: '2026-06-28 18:20:45'
    },
    {
      id: 'rec_2',
      timestamp: '20260628_141102',
      duration: 115,
      micFileName: 'REC_20260628_141102_MIC.m4a',
      submixFileName: 'REC_20260628_141102_SUBMIX.m4a',
      micSizeKb: 1840,
      submixSizeKb: 3680,
      dateStr: '2026-06-28 14:11:02'
    }
  ]);

  // Simulator screen states
  const [currentScreen, setCurrentScreen] = useState<'home' | 'list'>('home');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Share Dialog States
  const [activeShareFile, setActiveShareFile] = useState<string | null>(null);

  // Web Audio Context for synthesising mock WhatsApp calls & recorded playbacks
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioIntervalRef = useRef<any>(null);

  // Timers Refs
  const recordingTimerRef = useRef<any>(null);
  const whatsappCallTimerRef = useRef<any>(null);
  const playbackTimerRef = useRef<any>(null);

  // Display Toast Message
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Recording Timer Effect
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setDurationSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
    return () => clearInterval(recordingTimerRef.current);
  }, [isRecording]);

  // WhatsApp Call Timer Effect
  useEffect(() => {
    if (showWhatsAppCallSim) {
      whatsappCallTimerRef.current = setInterval(() => {
        setWhatsappCallTime(prev => prev + 1);
      }, 1000);
    } else {
      if (whatsappCallTimerRef.current) {
        clearInterval(whatsappCallTimerRef.current);
      }
      setWhatsappCallTime(0);
    }
    return () => clearInterval(whatsappCallTimerRef.current);
  }, [showWhatsAppCallSim]);

  // Handle Playback Progress Simulation
  useEffect(() => {
    if (currentlyPlayingId && currentlyPlayingTrack) {
      playbackTimerRef.current = setInterval(() => {
        setPlaybackTime(prev => prev + 1);
      }, 1000);
    } else {
      if (playbackTimerRef.current) {
        clearInterval(playbackTimerRef.current);
      }
      setPlaybackTime(0);
    }
    return () => clearInterval(playbackTimerRef.current);
  }, [currentlyPlayingId, currentlyPlayingTrack]);

  // Copy Code Action
  const copyCode = (content: string, path: string) => {
    navigator.clipboard.writeText(content);
    setCopiedFile(path);
    setTimeout(() => {
      setCopiedFile(null);
    }, 2000);
  };

  // Download File Action
  const downloadFile = (file: AndroidFile) => {
    const blob = new Blob([file.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.path.split('/').pop() || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${file.name}`);
  };

  // Start Recording Trigger sequence
  const onStartRecordingClicked = () => {
    if (isRecording) return;
    
    // Step 1: Request Mic permission
    if (!permissionsGranted) {
      setShowMicPermission(true);
    } else {
      setShowProjectionPermission(true);
    }
  };

  // Grant Mic permission
  const handleMicPermissionResult = (granted: boolean) => {
    setShowMicPermission(false);
    if (granted) {
      setPermissionsGranted(true);
      setShowProjectionPermission(true);
    } else {
      showToast("Permission Denied: RECORD_AUDIO is mandatory.");
    }
  };

  // Grant Screen recorder projection
  const handleProjectionPermissionResult = (granted: boolean) => {
    setShowProjectionPermission(false);
    if (granted) {
      // Start Service Recording
      setIsRecording(true);
      setStatusText('Recording');
      setDurationSeconds(0);
      setHasNotification(true);
      showToast("Foreground Recording Service Started");
    } else {
      showToast("Projection Denied: Internal sound cannot be captured.");
    }
  };

  // Stop Service Recording
  const onStopRecordingClicked = () => {
    if (!isRecording) return;

    setIsRecording(false);
    setStatusText('Ready');
    setHasNotification(false);

    // Save mock recording files
    const now = new Date();
    const pad = (num: number) => num.toString().padStart(2, '0');
    const timestampStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const dateFormatted = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const newRecording: MockRecording = {
      id: `rec_${Date.now()}`,
      timestamp: timestampStr,
      duration: durationSeconds,
      micFileName: `REC_${timestampStr}_MIC.m4a`,
      submixFileName: `REC_${timestampStr}_SUBMIX.m4a`,
      micSizeKb: Math.max(32, Math.round(durationSeconds * 16)),
      submixSizeKb: Math.max(64, Math.round(durationSeconds * 32)),
      dateStr: dateFormatted
    };

    setRecordings(prev => [newRecording, ...prev]);
    showToast("Recording Saved (2 tracks: MIC & Speaker)");
  };

  // Delete Mock Recording
  const handleDeleteRecording = (id: string) => {
    setRecordings(prev => prev.filter(rec => rec.id !== id));
    showToast("Recording deleted successfully.");
    if (currentlyPlayingId === id) {
      stopSynthesizer();
    }
  };

  // Share Dialog Mock
  const triggerShare = (fileName: string) => {
    setActiveShareFile(fileName);
  };

  // Sound Synthesizer via Web Audio API (Generates real retro synthesized voice sounds!)
  const startSynthesizer = (trackType: 'mic' | 'submix') => {
    try {
      stopSynthesizer();
      
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      // Play continuous modulated beeps representing speech
      let timeCount = 0;
      audioIntervalRef.current = setInterval(() => {
        timeCount++;
        
        // Setup oscillator
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        if (trackType === 'mic') {
          // "My Voice" - Clean, smooth sine waves (regular speech tone)
          osc.type = 'sine';
          // alternate frequencies to sound like human vocal syllables
          const syllables = [220, 260, 290, 330, 220, 350, 400];
          osc.frequency.setValueAtTime(syllables[timeCount % syllables.length], ctx.currentTime);
          
          gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
          
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        } else {
          // "Speaker (Other Caller)" - Low-pass walkie talkie tone, filtered saw wave, telephone effect
          osc.type = 'sawtooth';
          
          // filter node for telephonic crackle
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 1000; // narrow band telephone frequencies
          filter.Q.value = 4;
          
          osc.disconnect(gainNode);
          osc.connect(filter);
          filter.connect(gainNode);
          gainNode.connect(ctx.destination);
          
          const syllables = [180, 220, 150, 190, 260, 140];
          osc.frequency.setValueAtTime(syllables[timeCount % syllables.length], ctx.currentTime);
          
          // introduce static noise
          gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
          
          osc.start();
          osc.stop(ctx.currentTime + 0.35);
        }
      }, 350);

    } catch (e) {
      console.warn("Web audio playback not supported on your browser session.", e);
    }
  };

  const stopSynthesizer = () => {
    if (audioIntervalRef.current) {
      clearInterval(audioIntervalRef.current);
      audioIntervalRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setCurrentlyPlayingId(null);
    setCurrentlyPlayingTrack(null);
    setPlaybackTime(0);
  };

  // Play audio on list item click
  const togglePlayAudio = (rec: MockRecording, track: 'mic' | 'submix') => {
    if (currentlyPlayingId === rec.id && currentlyPlayingTrack === track) {
      stopSynthesizer();
      setStatusText('Ready');
    } else {
      setCurrentlyPlayingId(rec.id);
      setCurrentlyPlayingTrack(track);
      setPlaybackTime(0);
      setStatusText(track === 'mic' ? 'Playing Mic' : 'Playing Speaker');
      startSynthesizer(track);
      
      // Auto stop after duration
      setTimeout(() => {
        stopSynthesizer();
        setStatusText('Ready');
      }, rec.duration * 1000);
    }
  };

  // Render file tree icons
  const getFileIcon = (lang: string) => {
    if (lang === 'kotlin') return <FileCode className="w-4 h-4 text-purple-600" />;
    if (lang === 'xml') return <FileCode className="w-4 h-4 text-emerald-600" />;
    return <FileCode className="w-4 h-4 text-orange-600" />;
  };

  // Format dynamic timers
  const formatTimer = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] text-[#111b21] flex flex-col font-sans p-4 md:p-8 box-border overflow-x-hidden selection:bg-[#dcf8c6]">
      
      {/* Premium Header following Bento style */}
      <header className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#128c7e] rounded-xl flex items-center justify-center shadow-lg shadow-[#128c7e]/20 text-white font-bold text-xl shrink-0">
            🎙️
          </div>
          <div className="text-left">
            <h1 className="text-2xl font-bold tracking-tight text-[#111b21] flex items-center gap-2">
              WhatsApp Call Recorder 
              <span className="text-xs font-semibold bg-[#dcf8c6] text-[#075e54] px-3 py-1 rounded-full border border-[#c5e4ae]">Android SDK 34</span>
            </h1>
            <p className="text-xs text-[#667781] font-medium">Bento-styled dual-track recording simulator & companion code explorer</p>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              androidProjectFiles.forEach(f => downloadFile(f));
              showToast("All Android source files downloaded!");
            }}
            className="flex items-center gap-2 px-5 py-3 bg-[#128c7e] hover:bg-[#0f7569] text-white rounded-2xl text-sm font-bold shadow-md shadow-[#128c7e]/10 transition-all active:scale-95 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Android ZIP Equivalent
          </button>
        </div>
      </header>

      {/* Main Bento Grid Workspace */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow w-full max-w-7xl mx-auto items-stretch">
        
        {/* Bento Block 1: Status & Controls (Primary Recording Hero Block) */}
        {/* col-span-8, row-span-4 */}
        <div className="col-span-12 lg:col-span-8 bg-white rounded-[32px] p-8 md:p-10 flex flex-col justify-between border border-[#e9edef] shadow-sm relative overflow-hidden min-h-[380px] hover:border-[#128c7e]/30 transition-all duration-350">
          
          {/* Active status indicator top left */}
          <div className="absolute top-6 left-6 flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-emerald-500 animate-ping'}`}></div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#667781]">
              {isRecording ? "System Active (Recording)" : "System Ready"}
            </span>
          </div>

          {/* Quick tips label top right */}
          <div className="absolute top-6 right-6 hidden md:flex items-center gap-1 bg-[#f0f2f5] px-3 py-1 rounded-full text-[11px] font-bold text-[#667781]">
            <Sparkles className="w-3 h-3 text-[#128c7e]" />
            Dual-Track Capture
          </div>

          {/* Main Visualizer Area */}
          <div className="text-center my-auto py-8">
            <div className="text-6xl md:text-8xl font-mono font-medium tracking-tighter text-[#128c7e] select-none">
              {currentlyPlayingId ? (
                `00:00:${playbackTime.toString().padStart(2, '0')}`
              ) : (
                formatTimer(durationSeconds)
              )}
            </div>
            
            <div className="mt-4 py-2 px-6 bg-[#dcf8c6] text-[#075e54] rounded-full text-xs md:text-sm font-bold inline-block uppercase tracking-wider">
              {statusText === 'Ready' ? 'Recorder Service Ready' : 
               statusText === 'Recording' ? 'Recording WhatsApp Call' : 
               `Playing: ${currentlyPlayingTrack === 'mic' ? 'My Local Voice' : 'Caller Speaker Submix'}`}
            </div>

            {/* Audio Wave anim bar */}
            {(isRecording || currentlyPlayingId) && (
              <div className="flex gap-1.5 h-8 items-end justify-center mt-6">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(i => (
                  <div 
                    key={i} 
                    className="w-1.5 bg-[#25d366] rounded-full transition-all duration-300"
                    style={{
                      height: `${Math.floor(Math.random() * (isRecording ? 24 : 32)) + 6}px`,
                      animation: 'bounce 0.7s infinite alternate',
                      animationDelay: `${i * 0.08}s`
                    }}
                  ></div>
                ))}
              </div>
            )}
          </div>

          {/* Control Buttons row (Exactly matching Bento structure with thick bottom borders) */}
          <div className="flex flex-col sm:flex-row gap-4 w-full mt-2">
            <button 
              onClick={onStartRecordingClicked}
              disabled={isRecording}
              className={`flex-1 py-4.5 px-8 text-white rounded-2xl font-bold text-base flex items-center justify-center gap-3 transition-all transform active:translate-y-1 active:border-b-0 cursor-pointer ${
                isRecording 
                ? 'bg-slate-200 border-b-4 border-slate-300 text-slate-400 cursor-not-allowed shadow-none' 
                : 'bg-[#25d366] hover:bg-[#1fbd5a] shadow-lg shadow-[#25d366]/20 border-b-4 border-[#1ea852]'
              }`}
            >
              <Play className="w-5 h-5 fill-current" />
              START RECORDING
            </button>

            <button 
              onClick={onStopRecordingClicked}
              disabled={!isRecording}
              className={`flex-1 py-4.5 px-8 text-white rounded-2xl font-bold text-base flex items-center justify-center gap-3 transition-all transform active:translate-y-1 active:border-b-0 cursor-pointer ${
                !isRecording 
                ? 'bg-slate-200 border-b-4 border-slate-300 text-slate-400 cursor-not-allowed shadow-none' 
                : 'bg-[#ef4444] hover:bg-[#dc2626] shadow-lg shadow-red-200 border-b-4 border-red-700 animate-pulse'
              }`}
            >
              <Square className="w-5 h-5 fill-current" />
              STOP RECORDING
            </button>
          </div>

          {/* Background testing sandbox trigger */}
          <div className="mt-6 pt-4 border-t border-[#f0f2f5] flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-[11px] text-[#667781] text-left leading-normal">
              💡 <strong>System Testing Tip:</strong> Fire up a mock incoming phone conversation to verify how the dual media recorders write sound simultaneously.
            </p>
            <button
              onClick={() => {
                setShowWhatsAppCallSim(true);
                setWhatsappCallTime(0);
                if (!isRecording) {
                  setPermissionsGranted(true);
                  setIsRecording(true);
                  setStatusText('Recording');
                  setDurationSeconds(0);
                  setHasNotification(true);
                }
                showToast("Simulated Call Received & Capture Bound!");
              }}
              className="px-4 py-2 bg-[#f0f2f5] hover:bg-[#e4e7eb] text-[#128c7e] border border-[#e9edef] rounded-xl text-xs font-bold flex items-center gap-2 transition shrink-0 cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#25d366]" />
              Simulate WhatsApp VoIP Call
            </button>
          </div>

        </div>

        {/* Bento Block 2: Interactive Simulator Screen Frame */}
        {/* col-span-4, row-span-6 */}
        <div className="col-span-12 lg:col-span-4 bg-white rounded-[32px] p-6 border border-[#e9edef] shadow-sm flex flex-col items-center justify-between min-h-[500px] hover:border-[#128c7e]/30 transition-all duration-350">
          
          <div className="w-full flex items-center justify-between pb-3 border-b border-[#f0f2f5] mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#128c7e] flex items-center gap-1">
              <Smartphone className="w-4 h-4 text-[#128c7e]" />
              Interactive Phone Sandbox
            </span>
            <div className="flex bg-[#f0f2f5] p-0.5 rounded-lg border border-[#e9edef]">
              <button 
                onClick={() => { setActiveTab('preview'); stopSynthesizer(); }}
                className={`px-2.5 py-1 text-[10px] rounded-md transition font-bold ${activeTab === 'preview' ? 'bg-[#128c7e] text-white' : 'text-[#667781] hover:text-[#111b21]'}`}
              >
                Screen
              </button>
              <button 
                onClick={() => { setActiveTab('permissions'); stopSynthesizer(); }}
                className={`px-2.5 py-1 text-[10px] rounded-md transition font-bold ${activeTab === 'permissions' ? 'bg-[#128c7e] text-white' : 'text-[#667781] hover:text-[#111b21]'}`}
              >
                Specs
              </button>
            </div>
          </div>

          {/* SIMULATOR SCREEN CONTAINER */}
          {activeTab === 'preview' ? (
            <div className="flex-1 w-full flex flex-col items-center justify-center">
              
              {/* Smartphone Outer Shell */}
              <div className="w-[280px] h-[510px] bg-slate-950 rounded-[38px] p-2.5 border-[5px] border-slate-800 shadow-xl relative flex flex-col ring-1 ring-black/10 overflow-hidden shrink-0">
                
                {/* Smartphone Speaker & Lens Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-950 rounded-b-xl z-40 flex items-center justify-center gap-1.5">
                  <div className="w-10 h-0.75 bg-slate-800 rounded-full"></div>
                  <div className="w-2 h-2 bg-slate-900 border border-slate-800 rounded-full"></div>
                </div>

                {/* Simulated Android Status Bar */}
                <div className="h-5 px-4 flex items-center justify-between text-[9px] font-mono text-slate-400 z-30 pt-0.5 select-none">
                  <span>10:24 AM</span>
                  <div className="flex items-center gap-1">
                    {isRecording && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>}
                    <span>5G</span>
                    <div className="w-4 h-2 border border-slate-500 rounded-2xs p-0.25 flex items-center">
                      <div className="h-full w-[85%] bg-slate-400 rounded-3xs"></div>
                    </div>
                  </div>
                </div>

                {/* Phone screen system */}
                <div className="flex-1 bg-[#F0F2F5] rounded-[28px] overflow-hidden flex flex-col relative text-[#111b21] select-none">
                  
                  {/* WhatsApp Active Video Call Overlay */}
                  {showWhatsAppCallSim && (
                    <div className="absolute inset-0 bg-[#0B141A] text-white z-40 flex flex-col justify-between p-5 animate-fade-in text-center">
                      <div className="flex flex-col items-center mt-8 gap-2">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#25D366]">WhatsApp Video Call Sim</span>
                        <div className="w-20 h-20 rounded-full bg-[#128C7E] border border-[#25D366]/30 flex items-center justify-center text-2xl font-bold text-white shadow-lg mt-2">
                          JD
                        </div>
                        <h4 className="text-base font-bold">John Doe (Work)</h4>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                          On Speaker • {Math.floor(whatsappCallTime / 60)}:{(whatsappCallTime % 60).toString().padStart(2, '0')}
                        </span>
                      </div>

                      {/* App active warning in simulator */}
                      {isRecording && (
                        <div className="bg-[#1F2C34] border border-emerald-500/30 rounded-xl p-2.5 flex items-start gap-2 mx-1 text-left">
                          <div className="p-1 bg-[#075E54] rounded text-white text-xs">🎙️</div>
                          <div className="flex-grow">
                            <h5 className="text-[10px] font-bold text-white">Recording Service Active</h5>
                            <p className="text-[8px] text-[#25D366]">Capturing internal audio & microphone</p>
                          </div>
                          <span className="text-[10px] font-mono text-emerald-400">
                            {formatTimer(durationSeconds).replace('00:', '')}
                          </span>
                        </div>
                      )}

                      {/* Call Actions */}
                      <div className="flex flex-col gap-4 items-center mb-4">
                        <div className="flex gap-3">
                          <button className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-xs">🔇</button>
                          <button className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center text-xs">🔊</button>
                          <button className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-xs">📹</button>
                        </div>
                        
                        <button 
                          onClick={() => {
                            setShowWhatsAppCallSim(false);
                            showToast("WhatsApp call simulation ended.");
                          }}
                          className="w-11 h-11 rounded-full bg-red-600 flex items-center justify-center hover:bg-red-500 shadow-md transition-all cursor-pointer"
                        >
                          <PhoneOff className="w-5 h-5 text-white" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Notification Drawer inside Simulator */}
                  {showNotifications && (
                    <div className="absolute inset-x-0 top-0 bg-[#1F2C34] text-white z-45 p-3.5 border-b border-slate-800 shadow-lg text-left">
                      <div className="flex justify-between items-center mb-2">
                        <h6 className="text-[9px] font-bold uppercase tracking-wider text-slate-400 font-mono">System Drawer</h6>
                        <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-white">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {hasNotification ? (
                        <div className="bg-[#2a3942] rounded-lg p-2 flex items-start gap-2 border-l-4 border-[#25D366]">
                          <div className="p-1 bg-[#075E54] rounded text-white text-[10px] shrink-0 mt-0.5">🎙️</div>
                          <div className="flex-grow">
                            <h5 className="text-[10px] font-bold">WhatsApp Call Recorder</h5>
                            <p className="text-[9px] text-slate-300 leading-tight">Dual channel captures enabled</p>
                            <span className="text-[8px] text-[#25D366] font-mono mt-0.5 block">{formatTimer(durationSeconds)}</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-400 italic text-center py-2">No active notifications</p>
                      )}
                    </div>
                  )}

                  {/* Android Permission Popups inside phone */}
                  {showMicPermission && (
                    <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-3">
                      <div className="bg-white rounded-2xl p-4 shadow-xl text-left max-w-[220px]">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#128c7e] flex items-center justify-center text-sm mb-3">🎙️</div>
                        <h4 className="text-xs font-bold leading-tight">Allow WhatsApp Call Recorder to record audio?</h4>
                        <p className="text-[10px] text-slate-500 mt-1.5 leading-normal">Required to capture local mic audio stream.</p>
                        <div className="flex flex-col gap-1 mt-4">
                          <button onClick={() => handleMicPermissionResult(true)} className="w-full py-1.5 bg-[#128c7e] text-white text-[10px] font-bold rounded-lg cursor-pointer">While using app</button>
                          <button onClick={() => handleMicPermissionResult(true)} className="w-full py-1.5 bg-slate-100 text-[#111b21] text-[10px] font-bold rounded-lg cursor-pointer">Only this time</button>
                          <button onClick={() => handleMicPermissionResult(false)} className="w-full py-1.5 text-slate-400 text-[10px] font-bold text-center cursor-pointer">Don't allow</button>
                        </div>
                      </div>
                    </div>
                  )}

                  {showProjectionPermission && (
                    <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-3">
                      <div className="bg-white rounded-2xl p-4 shadow-xl text-left max-w-[220px]">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm mb-3">📱</div>
                        <h4 className="text-xs font-bold leading-tight">Start recording with WhatsApp Call Recorder?</h4>
                        <p className="text-[10px] text-slate-500 mt-1.5 leading-normal">The app will capture downstream audio via MediaProjection.</p>
                        <div className="flex justify-end gap-2 mt-4 text-[10px] font-bold">
                          <button onClick={() => handleProjectionPermissionResult(false)} className="text-slate-400 px-1 py-1 cursor-pointer">Cancel</button>
                          <button onClick={() => handleProjectionPermissionResult(true)} className="text-blue-600 bg-blue-50 px-2.5 py-1.5 rounded-md cursor-pointer">Start now</button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Share sheet simulation inside phone */}
                  {activeShareFile && (
                    <div className="absolute inset-0 bg-black/40 z-50 flex flex-col justify-end">
                      <div className="bg-white rounded-t-2xl p-3 text-left">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-2">
                          <span className="text-[10px] font-bold text-slate-400">Share Audio File</span>
                          <button onClick={() => setActiveShareFile(null)} className="text-slate-400 hover:text-slate-600">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-4 gap-2 pt-2 text-center">
                          <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => { showToast("Shared via WhatsApp"); setActiveShareFile(null); }}>
                            <div className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center text-xs">💬</div>
                            <span className="text-[8px] font-semibold text-slate-700">WhatsApp</span>
                          </div>
                          <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => { showToast("Shared via Email"); setActiveShareFile(null); }}>
                            <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center text-xs">✉️</div>
                            <span className="text-[8px] font-semibold text-slate-700">Gmail</span>
                          </div>
                          <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => { showToast("Saved to Google Drive"); setActiveShareFile(null); }}>
                            <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs">📂</div>
                            <span className="text-[8px] font-semibold text-slate-700">Drive</span>
                          </div>
                          <div className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => { showToast("Audio shared with contacts"); setActiveShareFile(null); }}>
                            <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs">🔗</div>
                            <span className="text-[8px] font-semibold text-slate-700">Nearby</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Simulator alert top bar */}
                  {hasNotification && (
                    <button 
                      onClick={() => setShowNotifications(true)}
                      className="bg-[#128c7e] text-white py-1 px-3 text-[9px] font-bold flex items-center justify-between gap-1"
                    >
                      <span>🎙️ Service active in background</span>
                      <span className="bg-white/20 px-1 rounded">View</span>
                    </button>
                  )}

                  {/* PHONE HOME SCREEN */}
                  {currentScreen === 'home' ? (
                    <div className="flex-1 flex flex-col justify-between">
                      {/* App Inner Header */}
                      <div className="bg-[#128c7e] text-white px-3 py-2 flex items-center justify-between shadow-sm">
                        <span className="text-xs font-bold">WhatsApp Recorder</span>
                        <button onClick={() => setShowNotifications(true)} className="text-white/80 text-xs">🔔</button>
                      </div>

                      {/* App Inner screen status */}
                      <div className="flex-1 p-3 flex flex-col justify-center items-center gap-3">
                        <div className="bg-white rounded-xl p-4 border border-slate-200 text-center w-full">
                          <span className="text-[9px] font-bold text-[#128c7e] uppercase tracking-wider block">Status</span>
                          <span className="text-xl font-mono text-[#111b21] font-bold block mt-1">{formatTimer(durationSeconds)}</span>
                          <span className="text-[8px] text-slate-500 mt-1 block">Speaker Mode Recommended</span>
                        </div>

                        {/* Interactive UI Trigger widgets */}
                        <div className="flex flex-col gap-1.5 w-full">
                          <button 
                            onClick={onStartRecordingClicked}
                            disabled={isRecording}
                            className="py-2.5 px-3 bg-[#128c7e] hover:bg-[#0f7569] text-white font-bold text-xs rounded-lg transition shadow-2xs cursor-pointer disabled:opacity-50"
                          >
                            Start Recording
                          </button>
                          <button 
                            onClick={onStopRecordingClicked}
                            disabled={!isRecording}
                            className="py-2.5 px-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg transition shadow-2xs cursor-pointer disabled:opacity-50"
                          >
                            Stop Recording
                          </button>
                          <button 
                            onClick={() => { stopSynthesizer(); setCurrentScreen('list'); }}
                            className="py-2.5 px-3 bg-white text-[#128c7e] border border-[#128c7e] font-bold text-xs rounded-lg transition cursor-pointer"
                          >
                            📁 View Audio ({recordings.length})
                          </button>
                        </div>
                      </div>

                      {/* Micro Footer inside Simulator screen */}
                      <div className="bg-white/60 text-[8px] text-[#667781] py-1 border-t border-slate-200">
                        Comp. API level 24-34+
                      </div>
                    </div>
                  ) : (
                    // PHONE RECORDINGS LIST SCREEN
                    <div className="flex-1 flex flex-col bg-white">
                      <div className="bg-[#128c7e] text-white px-2.5 py-2 flex items-center gap-2">
                        <button onClick={() => { stopSynthesizer(); setCurrentScreen('home'); }} className="text-white">
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold">Saved Audio Files</span>
                      </div>

                      {/* Scroll items */}
                      <div className="flex-1 p-2 overflow-y-auto flex flex-col gap-1.5 bg-[#f0f2f5]">
                        {recordings.length === 0 ? (
                          <div className="text-center py-8 text-slate-400">
                            <span className="text-lg">📭</span>
                            <p className="text-[10px] font-bold">No files yet</p>
                          </div>
                        ) : (
                          recordings.map(rec => {
                            const isPlaying = currentlyPlayingId === rec.id;
                            return (
                              <div key={rec.id} className="bg-white rounded-lg p-2 text-left text-[9px] relative overflow-hidden border border-slate-200">
                                <div className="flex justify-between items-center font-bold">
                                  <span className="truncate max-w-[100px] text-slate-800">{rec.timestamp}</span>
                                  <span className="text-emerald-600 bg-emerald-50 px-1 rounded">{rec.duration}s</span>
                                </div>
                                <div className="text-[8px] text-slate-500 mt-1 space-y-0.5 truncate">
                                  <div>🎙️ MIC: {rec.micFileName}</div>
                                  <div>🔊 SPK: {rec.submixFileName}</div>
                                </div>
                                <div className="flex justify-between items-center mt-2 pt-1 border-t border-slate-100">
                                  <div className="flex gap-1">
                                    <button 
                                      onClick={() => togglePlayAudio(rec, 'submix')}
                                      className={`px-1 rounded text-[8px] font-bold cursor-pointer ${isPlaying && currentlyPlayingTrack === 'submix' ? 'bg-red-100 text-red-600' : 'bg-emerald-50 text-emerald-800'}`}
                                    >
                                      Spk
                                    </button>
                                    <button 
                                      onClick={() => togglePlayAudio(rec, 'mic')}
                                      className={`px-1 rounded text-[8px] font-bold cursor-pointer ${isPlaying && currentlyPlayingTrack === 'mic' ? 'bg-red-100 text-red-600' : 'bg-emerald-50 text-emerald-800'}`}
                                    >
                                      Mic
                                    </button>
                                  </div>
                                  <button onClick={() => handleDeleteRecording(rec.id)} className="text-red-500 hover:text-red-700">🗑️</button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {/* Android Bottom Actions buttons */}
                  <div className="h-9 bg-slate-950 flex items-center justify-around text-xs text-slate-500 border-t border-slate-900 px-6">
                    <button onClick={() => { stopSynthesizer(); setCurrentScreen('home'); }} className="hover:text-white">◀</button>
                    <div className="w-3.5 h-3.5 border border-slate-600 rounded-full cursor-pointer hover:border-white" onClick={() => { stopSynthesizer(); setCurrentScreen('home'); }}></div>
                    <div className="w-3 h-3 bg-slate-600 rounded-2xs cursor-pointer hover:bg-white" onClick={() => { stopSynthesizer(); setCurrentScreen('list'); }}></div>
                  </div>

                </div>
              </div>

              {/* Notification Drawer Shade toggle for testing */}
              <button 
                onClick={() => {
                  setShowNotifications(prev => !prev);
                  stopSynthesizer();
                }}
                className={`mt-4 px-3 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                  hasNotification 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse' 
                  : 'bg-slate-100 text-[#667781] hover:text-[#111b21] border border-slate-200'
                }`}
              >
                <span>🔔 Simulate Pull Notification Shade</span>
              </button>
            </div>
          ) : (
            // PERMISSIONS & SPECIFICATION SHEET
            <div className="flex-1 w-full text-left overflow-y-auto py-2 pr-1 flex flex-col gap-3">
              <div className="p-3.5 bg-[#f8faf9] rounded-2xl border border-[#e9edef]">
                <h4 className="text-xs font-bold text-[#128c7e] mb-1">Android Permissions Matrix</h4>
                <p className="text-[10px] text-[#667781] leading-relaxed">This companion applet requires configuring 6 security manifests natively within Android Studio.</p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="p-3 bg-[#f0f2f5]/50 rounded-xl border border-[#e9edef] text-[11px]">
                  <div className="flex justify-between items-center mb-1">
                    <code className="text-[#128c7e] font-bold font-mono">RECORD_AUDIO</code>
                    <span className="text-[9px] bg-[#dcf8c6] text-[#075e54] px-1.5 py-0.2 rounded font-bold">Runtime Dialog</span>
                  </div>
                  <p className="text-[#667781] text-[10px]">Captures local microphone stream for outgoing vocal statements.</p>
                </div>

                <div className="p-3 bg-[#f0f2f5]/50 rounded-xl border border-[#e9edef] text-[11px]">
                  <div className="flex justify-between items-center mb-1">
                    <code className="text-[#128c7e] font-bold font-mono">FOREGROUND_SERVICE</code>
                    <span className="text-[9px] bg-[#dcf8c6] text-[#075e54] px-1.5 py-0.2 rounded font-bold">Manifest Only</span>
                  </div>
                  <p className="text-[#667781] text-[10px]">Prevents the OS from murdering the recording process on standby.</p>
                </div>

                <div className="p-3 bg-[#f0f2f5]/50 rounded-xl border border-[#e9edef] text-[11px]">
                  <div className="flex justify-between items-center mb-1">
                    <code className="text-[#128c7e] font-bold font-mono">MEDIA_PROJECTION</code>
                    <span className="text-[9px] bg-[#dcf8c6] text-[#075e54] px-1.5 py-0.2 rounded font-bold">Foreground Type</span>
                  </div>
                  <p className="text-[#667781] text-[10px]">Captures system wide submix audio in high quality (Android 14 rule).</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-4 text-[10px] text-[#667781]">
            Interactive companion simulator sandbox
          </div>
        </div>

        {/* Bento Block 3: Dynamic Live Audio Recordings List */}
        {/* col-span-4, row-span-6 */}
        <div className="col-span-12 lg:col-span-4 bg-white rounded-[32px] p-6 border border-[#e9edef] shadow-sm flex flex-col justify-between hover:border-[#128c7e]/30 transition-all duration-350">
          
          <div>
            <div className="flex items-center justify-between mb-5 px-2">
              <h2 className="text-lg font-bold text-[#111b21] flex items-center gap-1.5">
                <span>📁 Call Logs Cache</span>
              </h2>
              <span className="text-xs font-bold bg-[#f0f2f5] px-3 py-1 rounded-full text-[#667781]">
                {recordings.length} Files
              </span>
            </div>

            {/* Scrollable List matching style of bento recordings template */}
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {recordings.length === 0 ? (
                <div className="text-center py-12 text-[#667781]">
                  <p className="text-sm font-semibold">No call records found yet</p>
                  <p className="text-xs mt-1">Files will automatically save here on Stop Recording</p>
                </div>
              ) : (
                recordings.map(rec => {
                  const isPlayingThis = currentlyPlayingId === rec.id;
                  return (
                    <div 
                      key={rec.id} 
                      className={`p-4 rounded-2xl border flex flex-col gap-2 transition-all duration-250 ${
                        isPlayingThis 
                        ? 'bg-[#f8faf9] border-[#128c7e] shadow-xs' 
                        : 'bg-white border-[#e9edef] hover:border-[#128c7e]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Audio play/status icon inside beautiful bento-style logo */}
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isPlayingThis ? 'bg-[#dcf8c6] text-[#128c7e]' : 'bg-[#f0f2f5] text-[#667781]'}`}>
                          🎙️
                        </div>
                        <div className="flex-grow text-left overflow-hidden">
                          <p className="text-xs font-bold text-[#111b21] truncate">REC_{rec.timestamp}</p>
                          <p className="text-[10px] text-[#667781] font-medium">{rec.dateStr.split(' ')[0]} • {rec.duration} secs</p>
                        </div>
                      </div>

                      {/* Multi track info row */}
                      <div className="text-[9.5px] text-[#667781] text-left bg-[#f8faf9] p-2 rounded-xl border border-[#e9edef]/80 flex flex-col gap-0.5 font-medium">
                        <span className="truncate"><strong>My mic stream:</strong> {rec.micSizeKb} KB</span>
                        <span className="truncate"><strong>Other speaker stream:</strong> {rec.submixSizeKb} KB</span>
                      </div>

                      {/* Playback action items */}
                      <div className="flex items-center justify-between border-t border-[#f0f2f5] pt-2 mt-1">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => togglePlayAudio(rec, 'submix')}
                            className={`px-3 py-1.5 text-[10px] font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                              isPlayingThis && currentlyPlayingTrack === 'submix'
                              ? 'bg-red-100 text-red-700 font-bold'
                              : 'bg-[#dcf8c6] text-[#075e54] hover:bg-[#c5e4ae]'
                            }`}
                          >
                            <Volume2 className="w-3 h-3" />
                            Spk Audio
                          </button>
                          
                          <button 
                            onClick={() => togglePlayAudio(rec, 'mic')}
                            className={`px-3 py-1.5 text-[10px] font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                              isPlayingThis && currentlyPlayingTrack === 'mic'
                              ? 'bg-red-100 text-red-700 font-bold'
                              : 'bg-[#dcf8c6] text-[#075e54] hover:bg-[#c5e4ae]'
                            }`}
                          >
                            <Volume2 className="w-3 h-3" />
                            Mic Audio
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => triggerShare(rec.micFileName)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                            title="Share"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteRecording(rec.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <button 
            onClick={() => {
              setRecordings([]);
              showToast("Local recorded log cache deleted!");
            }}
            className="mt-6 w-full py-3 bg-[#f0f2f5] hover:bg-[#e4e7eb] text-[#128c7e] rounded-2xl font-bold text-xs transition cursor-pointer"
          >
            Clear Log Storage Cache
          </button>
        </div>

        {/* Bento Block 4: Android Permission Status (Solid Teal Card) */}
        {/* col-span-4, row-span-2 */}
        <div className="col-span-12 md:col-span-4 bg-[#128c7e] rounded-[32px] p-6 text-white flex items-center gap-6 shadow-sm hover:opacity-95 transition-all duration-300">
          <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 text-white">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div className="text-left">
            <h3 className="font-bold mb-1 text-white text-base">Manifest Verified</h3>
            <p className="text-xs text-white/80 leading-snug">
              RECORD_AUDIO, MEDIA_PROJECTION & FOREGROUND_SERVICE flags fully compiled for safe background call recordings.
            </p>
          </div>
        </div>

        {/* Bento Block 5: Storage Cache Info (Light Green Card) */}
        {/* col-span-4, row-span-2 */}
        <div className="col-span-12 md:col-span-4 bg-[#dcf8c6] rounded-[32px] p-6 border border-[#c5e4ae] shadow-sm flex items-center gap-6 hover:opacity-95 transition-all duration-300">
          <div className="w-16 h-16 rounded-2xl bg-[#128c7e]/10 flex items-center justify-center shrink-0 text-[#128c7e]">
            <Database className="w-8 h-8 text-[#128c7e]" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-[#075e54] mb-1 text-base">Storage Manager</h3>
            <p className="text-xs text-[#075e54]/70 leading-snug font-medium">
              Utilized ~{recordings.reduce((sum, r) => sum + r.micSizeKb + r.submixSizeKb, 0)} KB out of 512 MB sandbox allocation for dual recording assets.
            </p>
          </div>
        </div>

        {/* Bento Block 6: Security & Isolation (Gray Info Card) */}
        {/* col-span-4, row-span-2 */}
        <div className="col-span-12 md:col-span-4 bg-white rounded-[32px] p-6 border border-[#e9edef] shadow-sm flex items-center gap-6 hover:border-[#128c7e]/30 transition-all duration-300">
          <div className="w-16 h-16 rounded-2xl bg-[#f0f2f5] flex items-center justify-center shrink-0 text-[#128c7e]">
            <Lock className="w-8 h-8 text-[#128c7e]" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-[#111b21] mb-1 text-base">Privacy Shield</h3>
            <p className="text-xs text-[#667781] leading-snug font-medium">
              All recordings remain 100% offline within the device isolated sandbox directory. Zero telemetry is broadcasted.
            </p>
          </div>
        </div>

        {/* Bento Block 7: Complete Source Code Workspace Explorer (Wide Bento block) */}
        {/* col-span-12 */}
        <div id="code-section" className="col-span-12 bg-white rounded-[32px] p-6 md:p-8 border border-[#e9edef] shadow-sm flex flex-col hover:border-[#128c7e]/30 transition-all duration-350 text-left">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#f0f2f5] pb-5 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#dcf8c6] flex items-center justify-center text-[#128c7e]">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#111b21] text-base">Companion Source Code Workspace</h3>
                <p className="text-xs text-[#667781]">Inspect, copy, or download certified Kotlin & XML source files for Android Studio projects.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold bg-[#f0f2f5] text-[#128c7e] px-3 py-1.5 rounded-full border border-[#e9edef]">
                🛠️ Target: API level 34
              </span>
              <button 
                onClick={() => {
                  androidProjectFiles.forEach(f => downloadFile(f));
                  showToast("All Android source files downloaded!");
                }}
                className="text-xs bg-[#128c7e] hover:bg-[#0f7569] text-white px-4 py-2 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Files
              </button>
            </div>
          </div>

          {/* Explorer layout split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left selector menu (col-4) */}
            <div className="lg:col-span-4 flex flex-col gap-1.5 max-h-[220px] lg:max-h-[500px] overflow-y-auto pr-1">
              <span className="text-[10px] font-bold text-[#667781] uppercase tracking-wider mb-2 block px-1">Project Manifest & Core Files</span>
              {androidProjectFiles.map(file => {
                const isSelected = selectedFile.path === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => {
                      setSelectedFile(file);
                      setCopiedState(false);
                    }}
                    className={`w-full p-3 rounded-2xl text-left flex flex-col gap-1 transition-all cursor-pointer ${
                      isSelected 
                      ? 'bg-[#128c7e]/10 border-l-4 border-[#128c7e] text-[#128c7e]' 
                      : 'hover:bg-[#f0f2f5]/60 text-[#667781] hover:text-[#111b21]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {getFileIcon(file.language)}
                      <span className="text-xs font-bold truncate">{file.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 truncate pl-6 font-mono">{file.path}</span>
                  </button>
                );
              })}
            </div>

            {/* Right active code workspace screen (col-8) */}
            <div className="lg:col-span-8 flex flex-col bg-slate-950 rounded-2xl border border-slate-900 overflow-hidden h-[400px] lg:h-[500px] relative">
              
              {/* Toolbar */}
              <div className="bg-slate-900/90 px-4 py-3 flex items-center justify-between border-b border-slate-850">
                <span className="text-xs font-mono text-slate-300 font-bold truncate max-w-[220px] md:max-w-md">{selectedFile.path}</span>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyCode(selectedFile.content, selectedFile.path)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                  >
                    {copiedFile === selectedFile.path ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-bold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => downloadFile(selectedFile)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

              {/* Sub descriptor panel */}
              <div className="bg-slate-900/40 px-4 py-2.5 border-b border-slate-900 text-left text-[10px] text-slate-400 flex items-start gap-2 select-none">
                <Info className="w-3.5 h-3.5 text-[#128c7e] shrink-0 mt-0.5" />
                <p className="leading-relaxed font-medium">{selectedFile.description}</p>
              </div>

              {/* Code viewer text block */}
              <div className="flex-1 p-5 overflow-auto text-left font-mono text-[11px] leading-relaxed text-slate-300 bg-slate-950 selection:bg-[#128c7e]/20">
                <pre className="whitespace-pre">
                  {selectedFile.content}
                </pre>
              </div>

            </div>

          </div>

        </div>

      </main>

      {/* Guide walk-through blocks */}
      <section className="bg-white border-t border-[#e9edef] py-16 px-6 mt-12 -mx-4 md:-mx-8">
        <div className="max-w-7xl w-full mx-auto text-left">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#dcf8c6] flex items-center justify-center text-[#128c7e]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#111b21]">Dual-Track Recording Architecture Explained</h3>
              <p className="text-xs text-[#667781]">Why and how our companion code solves Android VoIP limits elegantly</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#f8faf9] border border-[#e9edef] rounded-3xl p-6 hover:border-[#128c7e]/20 transition-all">
              <div className="w-8 h-8 rounded-full bg-[#128c7e]/10 text-[#128c7e] flex items-center justify-center font-bold text-sm mb-4">1</div>
              <h4 className="font-bold text-[#111b21] mb-2">Internal Audio Capture Bypass</h4>
              <p className="text-xs text-[#667781] leading-relaxed">
                Android restricts generic applications from recording downstream speaker call lines to protect caller privacy. Our code bridges this natively using <code className="text-[#128c7e] bg-[#f0f2f5] px-1 py-0.5 rounded font-mono font-bold text-[10px]">AudioPlaybackCaptureConfiguration</code> (added in Android 10 API 29) combined with a valid user-approved <code className="text-[#128c7e] bg-[#f0f2f5] px-1 py-0.5 rounded font-mono font-bold text-[10px]">MediaProjection</code>.
              </p>
            </div>

            <div className="bg-[#f8faf9] border border-[#e9edef] rounded-3xl p-6 hover:border-[#128c7e]/20 transition-all">
              <div className="w-8 h-8 rounded-full bg-[#128c7e]/10 text-[#128c7e] flex items-center justify-center font-bold text-sm mb-4">2</div>
              <h4 className="font-bold text-[#111b21] mb-2">Double Concurrent Recorders</h4>
              <p className="text-xs text-[#667781] leading-relaxed">
                Because Android hardware layers do not permit recording microphone inputs and high-fidelity speaker submix arrays onto a single file concurrently, our service initializes **two parallel capture engines**:
                <br />
                • **MIC line**: Captures your local speaking voice via standard mic hardware.
                <br />
                • **SUBMIX line**: Captures downstream VoIP conversation audio via MediaProjection.
              </p>
            </div>

            <div className="bg-[#f8faf9] border border-[#e9edef] rounded-3xl p-6 hover:border-[#128c7e]/20 transition-all">
              <div className="w-8 h-8 rounded-full bg-[#128c7e]/10 text-[#128c7e] flex items-center justify-center font-bold text-sm mb-4">3</div>
              <h4 className="font-bold text-[#111b21] mb-2">Android 14 API 34 Foreground Security</h4>
              <p className="text-xs text-[#667781] leading-relaxed">
                To run audio captures under target SDK 34, Android forces the application service to stay bound as a visible Foreground Service. Our service configures this perfectly using a continuous sticky notification overlay of type <code className="text-[#128c7e] bg-[#f0f2f5] px-1 py-0.5 rounded font-mono font-bold text-[10px]">mediaProjection</code>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Floating System-level Toast alert feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-emerald-500/30 text-white text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-2xl animate-fade-in-up z-50">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-[#e9edef] py-8 text-center text-xs text-[#667781] w-full max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© 2026 WhatsApp Call Recorder Companion Studio. Ready for native Android copy-pasting.</p>
        <div className="flex gap-4">
          <span className="font-bold text-[#128c7e] hover:underline">Clean Architecture</span>
          <span className="font-bold text-[#128c7e] hover:underline">Offline First</span>
        </div>
      </footer>

    </div>
  );
}
