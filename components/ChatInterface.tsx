import React, { useEffect, useRef, useState, useCallback } from 'react';
import Header from './Header';
import Footer from './Footer';
import ChatWindow from './ChatWindow';
import type { User, ChatMessage, VoiceSettings } from '../types';
import MessageAvatar from './MessageAvatar';
import { useSpeech } from '../hooks/useSpeech';
import { useLiveConversation } from '../hooks/useLiveConversation';

interface LiveConversationModalProps {
  isVisible: boolean;
  onClose: () => void;
  isConnecting: boolean;
  isSpeaking: 'user' | 'ai' | 'none';
  transcript: { user: string; ai: string };
  isMuted: boolean;
  onToggleMute: () => void;
  isVideoOn: boolean;
  onToggleVideo: () => void;
  videoStream: MediaStream | null;
  onSendText: (text: string) => void;
}

interface ChatInterfaceProps {
  currentUser: User;
  onAdminOpen: () => void;
  onProfileOpen: () => void;
  onHistoryOpen: () => void;
  onSettingsOpen: () => void;
  onPromptLibraryOpen: () => void;
  onImageClick: (url: string) => void;
  initiateCall: (targetUsername: string) => void;
  isDuringCall: boolean;
  messages: ChatMessage[];
  isLoading: boolean;
  isStreaming: boolean;
  loadingTask: 'text' | 'tool-image' | 'tool-lyrics' | 'tool-search' | 'tool-video' | null;
  sendMessage: (prompt: string, apiName?: string, imageFile?: File | null, analysisFile?: File | null) => Promise<void>;
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => ChatMessage;
  updateMessage: (messageId: string, updates: Partial<ChatMessage>) => void;
  startNewChat: () => void;
  memoryConfirmation: { fact: string; messageId: string } | null;
  confirmMemory: () => void;
  rejectMemory: () => void;
  voiceSettings: VoiceSettings;
  onToggleTts: () => void;
  stopGeneration: () => void;
  regenerateLastResponse: () => void;
  isThinkingModeEnabled: boolean;
  onToggleThinkingMode: () => void;
}

// --- Alien Tech Sidebar Component ---
const AlienSidebar: React.FC<{ side: 'left' | 'right' }> = ({ side }) => {
    return (
        <div className={`
            hidden lg:flex flex-col items-center justify-between py-10 w-12 h-full 
            absolute top-0 ${side === 'left' ? 'left-[-40px]' : 'right-[-40px]'} z-0
            bg-[#050b14]/40 border-${side === 'left' ? 'r' : 'l'} border-cyan-500/10 backdrop-blur-sm
            transition-transform duration-500 hover:w-16 hover:bg-[#050b14]/60
        `}>
            {/* Top Node */}
            <div className="w-1.5 h-16 bg-gradient-to-b from-transparent via-cyan-500/50 to-transparent rounded-full animate-pulse"></div>
            
            {/* Alien Runes / Data Stream */}
            <div className="flex-grow flex flex-col items-center justify-center overflow-hidden py-4 opacity-30 hover:opacity-80 transition-opacity">
                <div className="alien-rune-text text-[10px] text-cyan-400 font-bold whitespace-nowrap animate-alien-scan" style={{ textShadow: '0 0 5px rgba(0,255,255,0.5)' }}>
                    {side === 'left' 
                        ? 'X7-ALPHA 00101 CONNECTED LINK-SECURE SYS-RDY' 
                        : 'BETA-9 PROT OBSERVE 11011 STREAM-ACT'}
                </div>
            </div>

            {/* Bottom Status Lights */}
            <div className="flex flex-col gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e] animate-ping"></div>
                <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]"></div>
                <div className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_10px_#a855f7] opacity-50"></div>
            </div>
        </div>
    );
};

// --- Apple-Style Fluid Visualizer (Enhanced with Turquoise Glow & Orbitals) ---
const ModalAudioVisualizer: React.FC<{ status: 'idle' | 'user' | 'ai' | 'connecting' }> = ({ status }) => {
    const isUser = status === 'user';
    const isAi = status === 'ai';
    const isConnecting = status === 'connecting';

    return (
        <div className="relative flex items-center justify-center w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] transition-all duration-1000">
            
            {/* --- USER SPEAKING ORBITALS --- */}
            {/* Container helps centering and opacity transition */}
            <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-700 ${isUser ? 'opacity-100' : 'opacity-0'}`}>
                
                {/* Orbit 1: Large Cyan Ring (Slow Revolve) */}
                <div className="absolute w-[130%] h-[130%] rounded-full border border-cyan-500/10 border-t-cyan-400/60 animate-[spin_10s_linear_infinite]">
                     {/* Satellite */}
                     <div className="absolute top-[14%] right-[14%] w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_15px_#22d3ee] blur-[1px]"></div>
                </div>

                {/* Orbit 2: Flashy Pink Ring (Medium Reverse Revolve) */}
                <div className="absolute w-[110%] h-[110%] rounded-full border border-pink-500/10 border-b-pink-500/60 animate-[spin_6s_linear_infinite_reverse]">
                     {/* Satellite */}
                     <div className="absolute bottom-[5%] left-[50%] w-4 h-4 bg-pink-500 rounded-full shadow-[0_0_20px_#ec4899] blur-[0.5px]"></div>
                </div>

                {/* Orbit 3: Subtle Descending/Expanding Ring */}
                <div className="absolute w-full h-full rounded-full border border-white/5 animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
            </div>


            {/* Outer Glow - Turquoise Theme */}
            <div className={`
                absolute inset-0 rounded-full blur-[80px] sm:blur-[100px] transition-all duration-1000
                ${isUser ? 'bg-emerald-500/20 scale-110' : isAi ? 'bg-teal-400/30 scale-125' : 'bg-teal-900/10 scale-90'}
            `}></div>

            {/* Secondary Pulse Ring */}
            <div className={`
                absolute inset-10 rounded-full border border-white/5 blur-sm transition-all duration-700
                ${isAi ? 'scale-110 border-teal-400/30 opacity-100' : 'scale-90 opacity-0'}
            `}></div>

            {/* Core Orb - Liquid Glass Style */}
            <div className={`
                relative z-10 w-48 h-48 sm:w-64 sm:h-64 rounded-full
                flex items-center justify-center
                backdrop-blur-2xl shadow-[inset_0_0_20px_rgba(255,255,255,0.1)]
                border border-white/10
                transition-all duration-700 ease-in-out overflow-hidden
                ${isUser ? 'bg-gradient-to-tr from-emerald-900/80 to-emerald-600/40 scale-105 border-emerald-500/30' : 
                  isAi ? 'bg-gradient-to-tr from-teal-900/80 to-cyan-500/40 scale-110 animate-[pulse_3s_infinite] border-teal-400/40 shadow-[0_0_30px_rgba(45,212,191,0.2)]' : 
                  'bg-gradient-to-tr from-gray-900/90 to-gray-800/90 scale-100'}
            `}>
                {/* Liquid Internal Movement (CSS Animation) */}
                <div className={`absolute inset-[-50%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(45,212,191,0.1)_180deg,transparent_360deg)] animate-[spin_4s_linear_infinite] ${isAi ? 'opacity-100' : 'opacity-0'}`}></div>

                {/* Inner Texture */}
                <div className="absolute inset-0 rounded-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
                
                {/* Spinner for Connecting */}
                {isConnecting && (
                    <div className="absolute inset-0 rounded-full border-t-2 border-teal-400/50 animate-spin"></div>
                )}

                {/* Status Icon/Visualization */}
                <div className={`relative z-20 transition-transform duration-500 ${isAi ? 'scale-110' : 'scale-100'}`}>
                    {isAi ? (
                        <div className="flex gap-1.5 items-end justify-center h-12">
                            {[...Array(5)].map((_, i) => (
                                <div 
                                    key={i} 
                                    className="w-1.5 bg-teal-300 rounded-full animate-[bounce_1s_infinite]" 
                                    style={{ 
                                        height: ['40%', '70%', '100%', '60%', '40%'][i],
                                        animationDelay: `${i * 0.1}s` 
                                    }}
                                ></div>
                            ))}
                        </div>
                    ) : isUser ? (
                        <svg className="w-12 h-12 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                    ) : (
                        <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center">
                            <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse shadow-[0_0_10px_#2dd4bf]"></div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Session Report Summary ---
const SessionReport: React.FC<{ duration: string, onClose: () => void }> = ({ duration, onClose }) => {
    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-3xl animate-fade-in">
            <div className="w-full max-w-sm bg-[#1E1F20] border border-white/10 rounded-[2rem] p-8 text-center shadow-2xl animate-scale-in">
                <div className="w-16 h-16 bg-teal-500/20 rounded-full mx-auto mb-6 flex items-center justify-center text-teal-300 border border-teal-500/30">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Session Complete</h2>
                <p className="text-white/60 mb-8 font-mono">{duration}</p>
                <button onClick={onClose} className="w-full py-4 bg-teal-500 hover:bg-teal-400 text-black font-bold rounded-xl hover:scale-[1.02] transition-transform shadow-[0_0_20px_rgba(45,212,191,0.3)]">
                    Return to Chat
                </button>
            </div>
        </div>
    );
};

const LiveConversationModal: React.FC<LiveConversationModalProps> = ({ 
    isVisible, onClose, isConnecting, isSpeaking, transcript, 
    isMuted, onToggleMute, isVideoOn, onToggleVideo, videoStream, onSendText
}) => {
    const [durationSeconds, setDurationSeconds] = useState(0);
    const [isSessionEnded, setIsSessionEnded] = useState(false);
    const [showKeyboard, setShowKeyboard] = useState(false);
    const [textInput, setTextInput] = useState('');
    const videoRef = useRef<HTMLVideoElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    
    useEffect(() => {
        let interval: number;
        if (isVisible && !isConnecting && !isSessionEnded) {
            interval = window.setInterval(() => {
                setDurationSeconds(prev => prev + 1);
            }, 1000);
        } else if (!isVisible) {
            setDurationSeconds(0);
            setIsSessionEnded(false);
            setShowKeyboard(false);
        }
        return () => clearInterval(interval);
    }, [isVisible, isConnecting, isSessionEnded]);

    useEffect(() => {
        if (videoRef.current && videoStream) {
            videoRef.current.srcObject = videoStream;
        }
    }, [videoStream]);

    useEffect(() => {
        if (showKeyboard && inputRef.current) {
            inputRef.current.focus();
        }
    }, [showKeyboard]);

    const formatTime = (totalSeconds: number) => {
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleTerminate = () => {
        setIsSessionEnded(true);
    };

    const handleFinalClose = () => {
        onClose(); 
        setTimeout(() => {
            setIsSessionEnded(false);
            setDurationSeconds(0);
        }, 500);
    };

    const handleTextSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (textInput.trim()) {
            onSendText(textInput.trim());
            setTextInput('');
            setShowKeyboard(false);
        }
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-[100] flex flex-col bg-[#131314] overflow-hidden font-sans">
            
            {/* Background Ambient Layers */}
            <div className="absolute inset-0 pointer-events-none">
                {videoStream && (
                    <video ref={videoRef} autoPlay muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-40 blur-md scale-110" />
                )}
                
                {/* Radial Glow - Turquoise Tint */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,184,166,0.15)_0%,rgba(19,19,20,1)_70%)]"></div>

                {/* Edge Glow Effect when AI speaks */}
                <div className={`absolute inset-0 transition-opacity duration-1000 ${isSpeaking === 'ai' ? 'opacity-100' : 'opacity-0'}`}
                     style={{ boxShadow: 'inset 0 0 100px rgba(45, 212, 191, 0.1)' }}></div>
            </div>

            {/* Top Timer Area - Liquid Glass */}
            <div className="relative z-20 pt-12 pb-4 px-6 flex justify-center">
                <div className="liquid-glass rounded-full px-6 py-2 flex items-center gap-3 shadow-[0_4px_30px_rgba(0,0,0,0.3)] border border-white/10 backdrop-blur-xl">
                    <div className={`w-2.5 h-2.5 rounded-full transition-colors duration-500 ${isConnecting ? 'bg-yellow-400 animate-pulse' : isSpeaking === 'ai' ? 'bg-teal-400 shadow-[0_0_8px_#2dd4bf]' : 'bg-green-500'}`}></div>
                    <span className="font-mono text-lg text-white/90 tabular-nums tracking-wider drop-shadow-md">{formatTime(durationSeconds)}</span>
                </div>
            </div>

            {/* Main Visualizer Area */}
            <div className="flex-grow relative z-10 flex flex-col items-center justify-center p-6">
                <ModalAudioVisualizer status={isConnecting ? 'connecting' : isSpeaking === 'ai' ? 'ai' : isSpeaking === 'user' ? 'user' : 'idle'} />
                
                {/* Transcript / Status Text */}
                <div className="mt-12 w-full max-w-2xl text-center min-h-[100px] flex flex-col items-center justify-center space-y-4">
                    {isConnecting ? (
                        <p className="text-white/50 text-lg font-light animate-pulse tracking-wide">Establishing Neural Link...</p>
                    ) : (
                        <>
                            {/* User Transcript */}
                            <div className={`transition-all duration-300 transform ${isSpeaking === 'user' ? 'scale-100 opacity-100' : 'scale-95 opacity-50'}`}>
                                {isSpeaking === 'user' && (
                                    <p className="text-xl sm:text-2xl font-medium text-emerald-100 drop-shadow-sm">
                                        {transcript.user || "Listening..."}
                                    </p>
                                )}
                            </div>

                            {/* AI Transcript */}
                            <div className={`transition-all duration-500 transform ${isSpeaking === 'ai' ? 'scale-100 opacity-100' : 'scale-95 opacity-60'}`}>
                                {(isSpeaking === 'ai' || transcript.ai) && (
                                    <p className="text-xl sm:text-3xl font-light text-teal-100 drop-shadow-[0_0_10px_rgba(45,212,191,0.3)]">
                                        {transcript.ai}
                                    </p>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Bottom Controls - Apple Style */}
            <div className="relative z-20 pb-10 sm:pb-14 px-6 flex flex-col items-center gap-6">
                
                {/* Text Input Overlay */}
                {showKeyboard && (
                    <form onSubmit={handleTextSubmit} className="w-full max-w-md animate-slide-up-fade mb-4">
                        <div className="flex gap-2">
                            <input
                                ref={inputRef}
                                type="text"
                                value={textInput}
                                onChange={(e) => setTextInput(e.target.value)}
                                placeholder="Type to Jiam..."
                                className="flex-grow bg-[#2D2E30]/80 backdrop-blur-md border border-white/10 rounded-2xl px-5 py-3 text-white placeholder-white/40 outline-none focus:bg-[#3D3E40] transition-all focus:border-teal-500/50"
                            />
                            <button type="submit" className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center text-white shadow-lg">
                                <svg className="w-5 h-5 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" /></svg>
                            </button>
                        </div>
                    </form>
                )}

                {/* Control Bar - SIMPLIFIED: Only Red Button */}
                <div className="flex items-center justify-center p-2 rounded-[3rem]">
                    
                    {/* End Call Button - Prominent */}
                    <button 
                        onClick={handleTerminate}
                        className="w-20 h-20 sm:w-24 sm:h-24 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center shadow-[0_10px_40px_rgba(239,68,68,0.4)] transform transition-transform hover:scale-105 active:scale-95 border-4 border-red-400/20"
                    >
                        <svg className="w-8 h-8 sm:w-10 sm:h-10 text-white fill-current" viewBox="0 0 24 24">
                            <path d="M12 9c-1.6 0-3.15.25-4.62.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.1-2.66 1.89-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.7c-.18-.18-.29-.43-.29-.71s.11-.53.29-.71c.39-.39 1.02-.39 1.41 0l1.38 1.38c.53-.46 1.12-.86 1.76-1.19.32-.16.53-.49.53-.85V7.22c-1.45.46-2.99.7-4.59.7-1.1 0-2.18-.13-3.23-.38-.23-.06-.48-.03-.68.08L0 8.08V3.06l1.41-1.41c.39-.39 1.02-.39 1.41 0L5.9 4.72c.19.19.22.45.06.68-1.05.74-2.02 1.63-2.88 2.65.24-.04.48-.05.72-.05zM21.71 13c.18-.18.29-.43.29-.71s-.11-.53.29-.71l-2.46-2.46c-.19-.19-.45-.22-.68-.06-1.01.62-1.92 1.35-2.73 2.18-.39.39-.39 1.02 0 1.41l1.38 1.38c.79-.79 1.4-1.68 1.89-2.66.16-.33.51-.56.9-.56h3.1c.47-1.47.72-3.02.72-4.62 0-1.6-.25-3.15-.72-4.62h-3.1c-.39 0-.74.23-.9.56-.49.98-1.1 1.87-1.89 2.66l-1.38-1.38c-.39-.39-1.02-.39-1.41 0l-2.46 2.46c-.18-.18-.29-.43-.29-.71s-.11-.53.29-.71l2.46-2.46C13.51.62 12.78.23 12 0c-1.1 0-2.18.13-3.23-.38L10.2 1.8c.2.11.45.14.68.08 1.15-.27 2.34-.4 3.56-.4.48 0 .95.05 1.41.14l2.46-2.46c.39-.39 1.02-.39 1.41 0l2.12 2.12c.39.39.39 1.02 0 1.41L21.4 3.05c-.63.64-1.2 1.33-1.69 2.08.16.32.49.53.85.53h3.22c.46 1.45.7 2.99.7 4.59s-.23 3.14-.7 4.59h-3.22c-.36 0-.69-.21-.85-.53-.49-.75-1.06-1.44-1.69-2.08l-2.46-2.46c-.39-.39-1.02-.39-1.41 0l-2.12 2.12c-.39.39-.39 1.02 0 1.41l2.46 2.46c.74-1.06 1.63-2.02 2.65-2.88.22-.16.48-.19.72-.06l1.47 1.47c.2.2.45.22.68.06z"></path>
                        </svg>
                    </button>

                </div>
            </div>

            {/* Session Report Overlay */}
            {isSessionEnded && (
                 <SessionReport duration={formatTime(durationSeconds)} onClose={handleFinalClose} />
            )}
        </div>
    );
};

const TypingIndicator: React.FC<{ task: 'text' | 'tool-image' | 'tool-lyrics' | 'tool-search' | 'tool-video' | null }> = ({ task }) => {
    return (
        <div className="flex items-end gap-2 sm:gap-3 justify-start animate-scale-in mt-6 flex-shrink-0">
            <MessageAvatar />
            <div className="w-fit px-5 py-3 liquid-glass rounded-[20px] rounded-bl-[4px]">
                 <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 text-sm font-medium">
                     <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                     <span>{task === 'tool-image' ? 'Generating visuals...' : task === 'tool-search' ? 'Searching web...' : 'Thinking...'}</span>
                 </div>
            </div>
        </div>
    );
};

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  currentUser,
  onAdminOpen,
  onProfileOpen,
  onHistoryOpen,
  onSettingsOpen,
  onPromptLibraryOpen,
  onImageClick,
  initiateCall,
  isDuringCall,
  messages,
  isLoading,
  isStreaming,
  loadingTask,
  sendMessage,
  addMessage,
  updateMessage,
  startNewChat,
  memoryConfirmation,
  confirmMemory,
  rejectMemory,
  voiceSettings,
  onToggleTts,
  stopGeneration,
  regenerateLastResponse,
  isThinkingModeEnabled,
  onToggleThinkingMode
}) => {
    const [inputValue, setInputValue] = useState('');
    const [selectedApi, setSelectedApi] = useState('All');
    const [stagedImage, setStagedImage] = useState<File | null>(null);
    const [stagedFile, setStagedFile] = useState<File | null>(null);
    const [isCommandMode, setIsCommandMode] = useState(false);
    const [isLiveModalVisible, setIsLiveModalVisible] = useState(false);
    
    // --- 3D Illusion State ---
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    
    const chatWindowRef = useRef<HTMLDivElement>(null);

    // --- 3D Mouse Movement Logic ---
    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;
        
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calculate percentage (-1 to 1)
        const xPct = (x / rect.width - 0.5) * 2;
        const yPct = (y / rect.height - 0.5) * 2;
        
        // Max tilt degrees
        const MAX_TILT = 3; 
        
        setTilt({
            x: -yPct * MAX_TILT, // Rotate X is driven by Y movement
            y: xPct * MAX_TILT   // Rotate Y is driven by X movement
        });
    }, []);

    const handleMouseLeave = () => {
        setTilt({ x: 0, y: 0 }); // Reset on leave
    };

    // Auto-scroll logic
    useEffect(() => {
        if (chatWindowRef.current) {
            const scrollContainer = chatWindowRef.current;
            // Scroll to bottom with a slight delay to allow rendering
            setTimeout(() => {
                scrollContainer.scrollTo({
                    top: scrollContainer.scrollHeight,
                    behavior: 'smooth'
                });
            }, 50);
        }
    }, [messages.length, loadingTask, messages]);

    const handleSendMessage = (textOverride?: string) => {
        const text = typeof textOverride === 'string' ? textOverride : inputValue;

        if ((!text.trim() && !stagedImage && !stagedFile) || isLoading || isStreaming) return;
        
        sendMessage(text, selectedApi, stagedImage, stagedFile);
        
        if (typeof textOverride !== 'string') {
            setInputValue('');
        }
        setStagedImage(null);
        setStagedFile(null);
    };

    const { 
        isLive, 
        isConnecting: isConnectingLive, 
        isSpeaking, 
        startLiveSession, 
        stopLiveSession, 
        liveTranscript, 
        isMuted, 
        toggleMute, 
        isVideoOn, 
        toggleVideo, 
        videoStream 
    } = useLiveConversation(addMessage, updateMessage);

    const { isListening, micError, toggleMic, speakText } = useSpeech(
        voiceSettings,
        (transcript) => setInputValue(transcript),
        (command, arg) => {
            if (command === 'send') handleSendMessage();
            else if (command === 'new_chat') startNewChat();
            else if (command === 'show_history') onHistoryOpen();
            else if (command === 'call' && arg) initiateCall(arg); 
        },
        (isActive) => setIsCommandMode(isActive)
    );

    // TTS Effect
    useEffect(() => {
        if (voiceSettings.isTtsEnabled && messages.length > 0) {
            const lastMsg = messages[messages.length - 1];
            // Simple check to ensure we only speak new AI text messages
            if (lastMsg.sender === 'jiam' && lastMsg.type === 'text' && !isLoading && !isStreaming) {
                 if (Date.now() - lastMsg.timestamp < 3000) { 
                     speakText(lastMsg.content as string);
                 }
            }
        }
    }, [messages, voiceSettings.isTtsEnabled, isLoading, isStreaming, speakText]);

    const handleToggleLive = () => {
        setIsLiveModalVisible(true);
    };
  
    const handleCloseLiveModal = () => {
      stopLiveSession();
      setIsLiveModalVisible(false);
    };
  
    useEffect(() => {
      if (isLiveModalVisible) {
          startLiveSession();
      }
    }, [isLiveModalVisible, startLiveSession]);

    // Handle Text Input from Live Modal
    const handleLiveText = (text: string) => {
        handleSendMessage(text);
    };

    return (
        <>
            <div 
                className="perspective-container flex items-center justify-center p-0 sm:p-4"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            >
                {/* 3D Tilt Wrapper */}
                <div 
                    ref={containerRef}
                    className="tilt-layer relative w-full max-w-5xl h-full sm:h-[95vh] flex flex-col"
                    style={{
                        transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                    }}
                >
                    {/* Alien Tech Sidebars (Decorative) */}
                    <AlienSidebar side="left" />
                    <AlienSidebar side="right" />

                    {/* Main Chat Container */}
                    <div className="w-full h-full liquid-glass pixel-container border-0 sm:border rounded-none sm:rounded-[32px] flex flex-col overflow-hidden relative shadow-2xl transition-all duration-500 z-10">
                        <Header 
                            currentUser={currentUser}
                            onAdminOpen={onAdminOpen}
                            onProfileOpen={onProfileOpen}
                            isLoading={isLoading || isStreaming}
                            isThinkingModeEnabled={isThinkingModeEnabled}
                        />
                        
                        <main className="flex-grow flex flex-col overflow-y-auto px-2 sm:px-8 pt-4 pb-24 min-h-0 scroll-smooth relative z-10" ref={chatWindowRef}>
                                <ChatWindow 
                                    messages={messages}
                                    onImageClick={onImageClick}
                                    memoryConfirmation={memoryConfirmation}
                                    onConfirmMemory={confirmMemory}
                                    onRejectMemory={rejectMemory}
                                    onRegenerate={regenerateLastResponse}
                                    isLoading={isLoading}
                                    isStreaming={isStreaming}
                                    currentUser={currentUser}
                                    onSuggestionClick={(prompt) => setInputValue(prompt)}
                                />
                                {loadingTask && <TypingIndicator task={loadingTask} />}
                        </main>
                            
                        <Footer 
                            inputValue={inputValue}
                            onInputChange={setInputValue}
                            onSendMessage={() => handleSendMessage()}
                            isLoading={isLoading}
                            isStreaming={isStreaming}
                            startNewChat={startNewChat}
                            onHistoryOpen={onHistoryOpen}
                            onSettingsOpen={onSettingsOpen}
                            isDuringCall={isDuringCall}
                            isMemoryConfirmationPending={!!memoryConfirmation}
                            selectedApi={selectedApi}
                            onApiChange={setSelectedApi}
                            isListening={isListening}
                            voiceSettings={voiceSettings}
                            micError={micError}
                            toggleMic={toggleMic}
                            toggleTts={onToggleTts}
                            isCommandMode={isCommandMode}
                            stagedImage={stagedImage}
                            onStageImage={setStagedImage}
                            stagedFile={stagedFile}
                            onStageFile={setStagedFile}
                            isLive={isLiveModalVisible}
                            isConnectingLive={isConnectingLive}
                            onToggleLive={handleToggleLive}
                            stopGeneration={stopGeneration}
                            isThinkingModeEnabled={isThinkingModeEnabled}
                            onToggleThinkingMode={onToggleThinkingMode}
                            onPromptLibraryOpen={onPromptLibraryOpen}
                        />
                    </div>
                </div>
            </div>

            <LiveConversationModal
                isVisible={isLiveModalVisible}
                onClose={handleCloseLiveModal}
                isConnecting={isConnectingLive}
                isSpeaking={isSpeaking}
                transcript={liveTranscript}
                isMuted={isMuted}
                onToggleMute={toggleMute}
                isVideoOn={isVideoOn}
                onToggleVideo={toggleVideo}
                videoStream={videoStream}
                onSendText={handleLiveText}
            />
        </>
    );
};

export default ChatInterface;