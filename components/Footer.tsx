
import React, { useRef, useMemo, useState } from 'react';
import type { ChatMessage, VoiceSettings } from '../types';
import { availableImageApis } from '../services/externalApiService';
import { renderSimpleMarkdown } from '../utils/markdownRenderer';

interface FooterProps {
    inputValue: string;
    onInputChange: (value: string) => void;
    onSendMessage: () => void;
    isLoading: boolean;
    isStreaming: boolean;
    startNewChat: () => void;
    onHistoryOpen: () => void;
    onSettingsOpen: () => void;
    isDuringCall: boolean;
    isMemoryConfirmationPending: boolean;
    selectedApi: string;
    onApiChange: (apiName: string) => void;
    isListening: boolean;
    voiceSettings: VoiceSettings;
    micError: string | null;
    toggleMic: () => void;
    toggleTts: () => void;
    isCommandMode: boolean;
    stagedImage: File | null;
    onStageImage: (file: File | null) => void;
    stagedFile: File | null;
    onStageFile: (file: File | null) => void;
    isLive: boolean;
    isConnectingLive: boolean;
    onToggleLive: () => void;
    stopGeneration: () => void;
    isThinkingModeEnabled: boolean;
    onToggleThinkingMode: () => void;
    onPromptLibraryOpen: () => void;
}

const imageKeywords = ['create', 'draw', 'paint', 'generate', 'design', 'show me a picture of', 'an image of', 'render', 'illustrate', 'logo'];
const imageKeywordRegex = new RegExp(`\\b(${imageKeywords.join('|')})\\b`, 'i');

const Footer: React.FC<FooterProps> = ({ 
    inputValue, onInputChange, onSendMessage, 
    isLoading, isStreaming, startNewChat, onHistoryOpen, onSettingsOpen,
    isDuringCall, isMemoryConfirmationPending, selectedApi, onApiChange,
    isListening, voiceSettings, micError, toggleMic, toggleTts, isCommandMode,
    stagedImage, onStageImage, stagedFile, onStageFile,
    isLive, isConnectingLive, onToggleLive, stopGeneration,
    isThinkingModeEnabled, onToggleThinkingMode, onPromptLibraryOpen
}) => {
    const imageInputRef = useRef<HTMLInputElement>(null);
    const fileAnalysisInputRef = useRef<HTMLInputElement>(null);
    const [isMenuOpen, setMenuOpen] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    
    const { isTtsEnabled, isWakeWordEnabled } = voiceSettings;
    const isDictationActive = isListening && !isWakeWordEnabled;

    const stagedImageUrl = useMemo(() => {
        if (stagedImage) {
            return URL.createObjectURL(stagedImage);
        }
        return null;
    }, [stagedImage]);

    const handleSend = () => {
        if (inputValue.trim() || stagedImage || stagedFile) {
            onSendMessage();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onStageImage(file);
        }
        if(e.target) e.target.value = '';
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onStageFile(file);
        }
        if(e.target) e.target.value = '';
    };
    
    const isDisabled = isLoading || isStreaming || isDuringCall || isMemoryConfirmationPending || isLive || isConnectingLive;
    const isImagePrompt = imageKeywordRegex.test(inputValue);
    
    // --- Styles ---
    const footerBtnBaseClass = `relative flex-shrink-0 w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full 
                     transition-all duration-300
                     hover:transform hover:-translate-y-1 
                     disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none focus:outline-none focus:ring-2 focus:ring-cyan-500/50`;

    const getPlaceholder = () => {
        if (isLive) return "Live conversation active...";
        if (isCommandMode) return "Listening for command...";
        if (isListening) return "Listening...";
        if (stagedImage) return "Describe how to edit...";
        if (stagedFile) return `Ask about ${stagedFile.name}...`;
        return "Message Jiam...";
    };
    
    const micTitle = useMemo(() => {
        if (micError) return `Mic Error: ${micError}`;
        if (isListening) {
            if (isCommandMode) return "Command Mode Active";
            return "Dictation Active";
        }
        return "Voice Input";
    }, [isListening, isCommandMode, micError]);
    
    return (
        <footer className="absolute bottom-4 left-0 right-0 flex justify-center z-50 pointer-events-none px-2 sm:px-4">
            
            {/* The Floating Capsule Container */}
            <div className={`
                pointer-events-auto
                w-full max-w-3xl 
                bg-white/80 dark:bg-[#0a0f18]/80 backdrop-blur-xl 
                border border-white/40 dark:border-white/10 
                rounded-[2rem] 
                shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)]
                p-2 sm:p-2.5
                flex items-center gap-2
                transition-all duration-500
                ${isCommandMode ? 'shadow-[0_0_30px_rgba(250,204,21,0.3)] border-yellow-500/30' : ''}
                ${isDictationActive ? 'shadow-[0_0_30px_rgba(0,217,255,0.2)] border-cyan-500/30' : ''}
            `}>

            {/* Markdown Preview Overlay */}
            {showPreview && inputValue && (
                <div className="absolute bottom-full left-0 right-0 mb-4 mx-4 p-4 max-h-60 overflow-y-auto bg-white/95 dark:bg-[#0a0f18]/95 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl animate-scale-in text-sm text-gray-800 dark:text-gray-200 leading-relaxed z-50">
                    <div className="flex justify-between items-center mb-2 border-b border-gray-200 dark:border-white/10 pb-2">
                        <span className="text-xs font-bold text-gray-500 uppercase">Preview</span>
                        <button onClick={() => setShowPreview(false)} className="text-gray-500 hover:text-black dark:hover:text-white">&times;</button>
                    </div>
                    <div
                        className="whitespace-pre-wrap break-words markdown-content"
                        dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(inputValue) }}
                    />
                </div>
            )}

            {/* --- Left Actions (Menu + Command) --- */}
            <div className="flex items-center gap-1 pl-1">
                 <div className="relative">
                    <button 
                        onClick={() => setMenuOpen(!isMenuOpen)} 
                        disabled={isDisabled} 
                        title="Tools & Settings" 
                        aria-label="Open Tools Menu"
                        aria-expanded={isMenuOpen}
                        aria-controls="tools-menu"
                        className={`${footerBtnBaseClass} text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10`}
                    >
                        <svg className={`w-6 h-6 transition-transform duration-300 ${isMenuOpen ? 'rotate-45' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    </button>
                    
                    {/* Floating Menu */}
                    <div id="tools-menu" className={`absolute bottom-16 left-0 w-60 bg-white/95 dark:bg-[#0c121e]/95 backdrop-blur-2xl border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 origin-bottom-left z-50 ${isMenuOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-4 pointer-events-none'}`}>
                        <div className="p-2 space-y-1">
                             <button onClick={() => { imageInputRef.current?.click(); setMenuOpen(false); }} className="w-full text-left px-3 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors">
                                <span className="p-1.5 rounded-lg bg-purple-500/20 text-purple-600 dark:text-purple-400"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></span>
                                Upload Image
                            </button>
                             <button onClick={() => { fileAnalysisInputRef.current?.click(); setMenuOpen(false); }} className="w-full text-left px-3 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors">
                                <span className="p-1.5 rounded-lg bg-blue-500/20 text-blue-600 dark:text-blue-400"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></span>
                                Analyze File
                            </button>
                            <div className="h-px bg-gray-200 dark:bg-white/10 my-1 mx-2"></div>
                            <button onClick={() => { startNewChat(); setMenuOpen(false); }} className="w-full text-left px-3 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors">
                                🆕 New Chat
                            </button>
                            <button onClick={() => { onHistoryOpen(); setMenuOpen(false); }} className="w-full text-left px-3 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors">
                                📜 History
                            </button>
                            <button onClick={() => { onSettingsOpen(); setMenuOpen(false); }} className="w-full text-left px-3 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors">
                                ⚙️ Settings
                            </button>
                             <button 
                                onClick={() => { onToggleThinkingMode(); setMenuOpen(false); }} 
                                className={`w-full text-left px-3 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl flex items-center gap-3 text-sm transition-colors ${isThinkingModeEnabled ? 'text-cyan-600 dark:text-cyan-300 bg-cyan-100/50 dark:bg-cyan-900/10' : 'text-gray-700 dark:text-gray-300'}`}
                             >
                                <span className={`p-1.5 rounded-lg ${isThinkingModeEnabled ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400' : 'bg-gray-200 dark:bg-gray-700/30 text-gray-500 dark:text-gray-400'}`}>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                                </span>
                                Thinking Mode {isThinkingModeEnabled ? 'ON' : 'OFF'}
                            </button>
                        </div>
                    </div>
                </div>

                <button 
                    onClick={onPromptLibraryOpen}
                    disabled={isDisabled}
                    title="Command Center"
                    aria-label="Open Command Center"
                    className={`${footerBtnBaseClass} text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-200 hover:bg-cyan-500/10 dark:hover:bg-cyan-900/20`}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                </button>
            </div>

            {/* Hidden Inputs */}
            <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" aria-hidden="true" tabIndex={-1} />
            <input type="file" ref={fileAnalysisInputRef} onChange={handleFileUpload} className="hidden" aria-hidden="true" tabIndex={-1} />

            {/* --- Input Field --- */}
            <div className="flex-grow relative h-full flex items-center">
                
                {/* Staged Content Indicators */}
                {(stagedImageUrl || stagedFile) && (
                    <div className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex items-center gap-2 animate-scale-in">
                        {stagedImageUrl && (
                            <div className="relative group">
                                <img src={stagedImageUrl} alt="Staged" className="w-8 h-8 rounded-lg object-cover border border-white/20" />
                                <button onClick={() => onStageImage(null)} aria-label="Remove Image" className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-white flex items-center justify-center text-[10px] shadow-sm">&times;</button>
                            </div>
                        )}
                        {stagedFile && (
                            <div className="relative flex items-center gap-2 bg-gray-100 dark:bg-white/10 px-2 py-1 rounded-lg border border-gray-200 dark:border-white/10">
                                <span className="text-cyan-700 dark:text-cyan-300 text-xs truncate max-w-[80px]">{stagedFile.name}</span>
                                <button onClick={() => onStageFile(null)} aria-label="Remove File" className="text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white text-xs">&times;</button>
                            </div>
                        )}
                    </div>
                )}

                {/* API Selector */}
                <div className={`absolute left-0 top-0 h-full flex items-center transition-all duration-300 ${isImagePrompt && !stagedImage && !stagedFile ? 'w-24 opacity-100 z-20' : 'w-0 opacity-0 pointer-events-none'}`}>
                     <select
                        value={selectedApi}
                        onChange={(e) => onApiChange(e.target.value)}
                        disabled={isDisabled}
                        aria-label="Select Image Generation API"
                        className="w-full h-full bg-transparent text-cyan-600 dark:text-cyan-300 text-xs font-bold outline-none appearance-none cursor-pointer pl-3"
                    >
                        <option value="All" className="bg-white dark:bg-gray-900 text-black dark:text-white">All APIs</option>
                        {availableImageApis.map(api => (
                            <option key={api} value={api} className="bg-white dark:bg-gray-900 text-black dark:text-white">{api}</option>
                        ))}
                    </select>
                </div>

                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => onInputChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={getPlaceholder()}
                    disabled={isDisabled}
                    aria-label="Message Input"
                    className={`w-full bg-transparent text-gray-900 dark:text-white placeholder-gray-500 text-[15px] outline-none px-3
                        ${(stagedImage || stagedFile) ? 'pl-24' : ''}
                        ${isImagePrompt && !stagedImage && !stagedFile ? 'pl-20' : ''}
                    `}
                />

                <button
                    onClick={() => setShowPreview(!showPreview)}
                    disabled={!inputValue}
                    aria-label="Toggle Markdown Preview"
                    aria-pressed={showPreview}
                    className="absolute right-0 p-2 text-gray-400 hover:text-black dark:hover:text-white transition-colors disabled:opacity-0"
                    title="Markdown Preview"
                >
                     <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                </button>
            </div>

            {/* --- Right Actions (Mic, Send, Stop) --- */}
            <div className="flex items-center gap-2 pr-1 border-l border-gray-200 dark:border-white/5 pl-2">
                 
                 {/* Live Mode Toggle */}
                 <button 
                  onClick={onToggleLive} 
                  disabled={isDisabled || isDuringCall || isListening} 
                  title="Start Live Conversation"
                  aria-label="Start Live Conversation"
                  aria-pressed={isLive || isConnectingLive}
                  className={`${footerBtnBaseClass} text-gray-500 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 ${isConnectingLive ? 'animate-pulse' : ''}`}
                >
                    {isConnectingLive ? (
                        <div className="w-4 h-4 border-2 border-gray-400 dark:border-white/50 border-t-gray-800 dark:border-t-white rounded-full animate-spin"></div>
                    ) : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                    )}
                </button>

                {isLoading || isStreaming ? (
                    <button 
                        onClick={stopGeneration} 
                        title="Stop Generating" 
                        aria-label="Stop Generating"
                        className={`${footerBtnBaseClass} bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/30`}
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"></path></svg>
                    </button>
                ) : (inputValue.trim().length === 0 && !stagedImage && !stagedFile) ? (
                    <button 
                        onClick={toggleMic} 
                        disabled={isDisabled} 
                        title={micTitle} 
                        aria-label={isListening ? "Stop Listening" : "Start Voice Input"}
                        aria-pressed={isListening}
                        className={`${footerBtnBaseClass} relative overflow-hidden ${isListening ? 'text-white' : 'text-cyan-500 dark:text-cyan-400 hover:bg-cyan-500/10 dark:hover:bg-cyan-400/10'}`}
                    >
                        {isListening && (
                            <span className="absolute inset-0 rounded-full bg-red-500/80 animate-ping opacity-75"></span>
                        )}
                         <span className={`relative z-10 ${isListening ? 'text-red-500' : ''}`}>
                            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.49 6-3.31 6-6.72h-1.7z"></path></svg>
                         </span>
                    </button>
                ) : (
                    <button 
                        onClick={handleSend} 
                        disabled={isDisabled} 
                        title="Send Message" 
                        aria-label="Send Message"
                        className={`${footerBtnBaseClass} bg-[#00d9ff] text-black shadow-[0_0_15px_rgba(0,217,255,0.4)] hover:shadow-[0_0_25px_rgba(0,217,255,0.6)] hover:bg-white`}
                    >
                        <svg className="w-5 h-5 ml-0.5" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>
                    </button>
                )}
            </div>
            </div>
            
             {/* Mic Error Toast - Positioned above footer */}
             {micError && (
                 <div role="alert" className="absolute bottom-20 bg-red-500/90 text-white text-xs px-3 py-1.5 rounded-full shadow-lg animate-fade-in pointer-events-none">
                     {micError}
                 </div>
             )}
             {isDuringCall && (
                  <div role="status" className="absolute bottom-20 bg-yellow-500/90 text-black text-xs px-3 py-1.5 rounded-full shadow-lg animate-fade-in pointer-events-none font-bold">
                     Messaging disabled during call
                 </div>
             )}
        </footer>
    );
};

export default Footer;
