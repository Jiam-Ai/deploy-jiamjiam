import React, { useState, useEffect } from 'react';
import type { VideoContent } from '../types';

interface VideoDisplayProps {
  data: VideoContent;
}

const loadingSteps = [
    { label: "Scripting Scene", subtext: "Analyzing prompt & style..." },
    { label: "Virtual Cinematography", subtext: "Setting up camera & lighting..." },
    { label: "Generating Frames", subtext: "Diffusion model active..." },
    { label: "Enhancing Motion", subtext: "Interpolating physics..." },
    { label: "Compositing", subtext: "Finalizing render..." },
    { label: "Encoding", subtext: "Preparing stream..." },
];

const VideoDisplay: React.FC<VideoDisplayProps> = ({ data }) => {
    const [stepIndex, setStepIndex] = useState(0);
    const [showFullPrompt, setShowFullPrompt] = useState(false);

    useEffect(() => {
        if (data.state === 'loading') {
            const interval = setInterval(() => {
                setStepIndex(prev => (prev + 1) % loadingSteps.length);
            }, 4000);
            return () => clearInterval(interval);
        }
    }, [data.state]);

    const handleDownload = () => {
        if (!data.videoUrl) return;
        const a = document.createElement('a');
        a.href = data.videoUrl;
        a.download = `jiam-cinema-${Date.now()}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    if (data.state === 'error') {
        return (
             <div className="w-full max-w-md p-6 bg-[#1a0505] border border-red-500/50 rounded-xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,0,0,0.05)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shine_2s_linear_infinite] pointer-events-none"></div>
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-red-900/50 flex items-center justify-center border border-red-500">
                         <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <h3 className="font-title text-lg text-red-200 tracking-wide">Production Halted</h3>
                </div>
                <div className="pl-11">
                    <p className="text-xs text-red-300/70 font-mono mb-2">ERROR_CODE: RENDER_FAIL</p>
                    <div className="bg-black/40 p-3 rounded-lg border border-red-500/20">
                         <p className="text-sm text-red-100 font-mono leading-relaxed">{data.error || "Unknown production error occurred."}</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full max-w-lg bg-[#050a10] rounded-2xl overflow-hidden border border-cyan-500/20 shadow-[0_0_40px_-10px_rgba(0,217,255,0.15)] relative group">
            
            {/* Holographic Header Bar */}
            <div className="h-8 bg-gradient-to-r from-cyan-900/20 to-transparent border-b border-cyan-500/10 flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${data.state === 'loading' ? 'bg-yellow-400 animate-pulse' : 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]'}`}></div>
                    <span className="text-[10px] font-mono text-cyan-400 tracking-[0.2em] uppercase">
                        {data.state === 'loading' ? 'JIAM_VEO :: PROCESSING' : 'JIAM_VEO :: READY'}
                    </span>
                </div>
                <div className="flex gap-1">
                     <div className="w-1 h-1 rounded-full bg-cyan-500/30"></div>
                     <div className="w-1 h-1 rounded-full bg-cyan-500/30"></div>
                     <div className="w-1 h-1 rounded-full bg-cyan-500/30"></div>
                </div>
            </div>

            {/* Main Viewport */}
            <div className="relative aspect-video bg-black/80 flex items-center justify-center overflow-hidden">
                {data.state === 'loading' && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">
                        {/* Futuristic Spinner */}
                        <div className="relative w-20 h-20 mb-6">
                            <div className="absolute inset-0 border-2 border-cyan-500/20 rounded-full"></div>
                            <div className="absolute inset-0 border-t-2 border-cyan-400 rounded-full animate-spin"></div>
                            <div className="absolute inset-4 border-2 border-dashed border-cyan-300/30 rounded-full animate-[spin_3s_linear_infinite_reverse]"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                 <svg className="w-6 h-6 text-cyan-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            </div>
                        </div>
                        
                        {/* Text Status */}
                        <div className="text-center space-y-1">
                            <h3 className="font-title text-xl text-white tracking-widest animate-pulse">{loadingSteps[stepIndex].label}</h3>
                            <p className="text-xs font-mono text-cyan-400/60 uppercase tracking-wider">{loadingSteps[stepIndex].subtext}</p>
                        </div>

                        {/* Scanlines */}
                        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] pointer-events-none opacity-20"></div>
                    </div>
                )}

                {data.state === 'done' && data.videoUrl && (
                    <div className="w-full h-full relative group/video">
                        <video
                            src={data.videoUrl}
                            controls
                            playsInline
                            loop
                            className="w-full h-full object-contain bg-black"
                        />
                         {/* Optional Vignette */}
                        <div className="absolute inset-0 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)] pointer-events-none"></div>
                    </div>
                )}
            </div>

            {/* Control Deck / Footer */}
            <div className="p-4 bg-[#080f1a] border-t border-white/5 relative">
                 {/* Decorative Corner accents */}
                 <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-cyan-500/30"></div>
                 <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-cyan-500/30"></div>

                 <div className="flex justify-between items-start gap-4">
                     <div className="flex-grow min-w-0">
                         <div className="flex items-center gap-2 mb-1">
                             <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Prompt Sequence</span>
                         </div>
                         <p className={`text-sm text-gray-300 font-light leading-relaxed ${showFullPrompt ? '' : 'line-clamp-2'}`}>
                             {data.prompt}
                         </p>
                         {data.prompt.length > 80 && (
                             <button 
                                onClick={() => setShowFullPrompt(!showFullPrompt)}
                                className="text-[10px] text-cyan-500 hover:text-cyan-400 mt-1 uppercase tracking-wide font-bold"
                             >
                                 {showFullPrompt ? 'Collapse' : 'Expand Details'}
                             </button>
                         )}
                     </div>

                     {data.state === 'done' && (
                         <button
                            onClick={handleDownload}
                            className="flex-shrink-0 w-10 h-10 rounded-lg bg-cyan-900/20 border border-cyan-500/30 text-cyan-400 flex items-center justify-center hover:bg-cyan-500 hover:text-black hover:border-cyan-400 transition-all duration-300 group/btn"
                            title="Download Master File"
                        >
                            <svg className="w-5 h-5 group-hover/btn:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        </button>
                     )}
                 </div>
            </div>
        </div>
    );
};

export default VideoDisplay;