import React, { useState, useEffect, useRef } from 'react';
import type { VoiceSettings } from '../types';

interface SettingsModalProps {
  isVisible: boolean;
  onClose: () => void;
  currentSettings: VoiceSettings;
  onSave: (settings: VoiceSettings) => void;
}

// --- Voice Presets ---
const VOICE_PRESETS = [
    { name: "Default", pitch: 1, rate: 1, description: "Standard balanced voice." },
    { name: "J.A.R.V.I.S", pitch: 0.9, rate: 1.1, description: "Calm, intelligent, slightly lower pitch." },
    { name: "Friday", pitch: 1.2, rate: 1.05, description: "Energetic, feminine, efficient." },
    { name: "Glados", pitch: 1.4, rate: 0.9, description: "Slow, methodical, higher pitch." },
    { name: "Chip", pitch: 1.8, rate: 1.3, description: "Fast and very high pitched." },
    { name: "Titan", pitch: 0.6, rate: 0.8, description: "Deep, booming, slow authority." },
];

// --- Sub-Components ---

const InfoTooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="group relative inline-flex items-center justify-center ml-2">
        <div className="w-4 h-4 rounded-full border border-cyan-500/50 text-cyan-400 text-[10px] flex items-center justify-center cursor-help hover:bg-cyan-500/20 transition-colors">
            ?
        </div>
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-[#050b14]/95 backdrop-blur-xl border border-cyan-500/30 text-xs text-gray-300 rounded-lg shadow-[0_0_20px_rgba(0,0,0,0.5)] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 text-center leading-relaxed">
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-cyan-500/30"></div>
        </div>
    </div>
);

const ToggleSwitch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void }> = ({ checked, onChange }) => (
  <label className="relative inline-flex items-center cursor-pointer group">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
    <div className="w-11 h-6 bg-gray-400/50 dark:bg-gray-800/50 border border-black/10 dark:border-white/10 rounded-full peer peer-focus:ring-2 peer-focus:ring-cyan-500/50 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600/90 dark:peer-checked:bg-cyan-900/80 peer-checked:border-cyan-500/50 peer-checked:after:bg-cyan-100 dark:peer-checked:after:bg-cyan-300 peer-checked:after:shadow-[0_0_10px_rgba(0,217,255,0.6)]"></div>
  </label>
);

const VoiceVisualizer: React.FC<{ isPlaying: boolean; pitch: number; rate: number }> = ({ isPlaying, pitch, rate }) => {
    const barCount = 16;
    return (
        <div className="flex items-center justify-center gap-[2px] h-16 w-full bg-black/5 dark:bg-black/40 rounded-lg border border-black/5 dark:border-white/5 overflow-hidden relative px-4 transition-colors">
            {isPlaying ? (
                [...Array(barCount)].map((_, i) => (
                    <div 
                        key={i} 
                        className="w-1.5 bg-gradient-to-t from-cyan-600 to-cyan-300 rounded-full"
                        style={{ 
                            height: '20%',
                            animation: `equalizer ${0.5 / rate}s ease-in-out infinite alternate`,
                            animationDelay: `${i * 0.05 * (2-pitch)}s`
                        }}
                    ></div>
                ))
            ) : (
                <div className="w-full h-[1px] bg-gray-400/30 dark:bg-white/10 relative">
                     <div className="absolute top-1/2 left-0 w-2 h-2 bg-cyan-500/50 rounded-full -translate-y-1/2 animate-pulse"></div>
                </div>
            )}
             <style>{`
                @keyframes equalizer {
                    0% { height: 10%; opacity: 0.5; }
                    50% { height: 60%; opacity: 0.8; }
                    100% { height: 95%; opacity: 1; filter: drop-shadow(0 0 5px #00d9ff); }
                }
            `}</style>
        </div>
    );
};


const SettingsModal: React.FC<SettingsModalProps> = ({ isVisible, onClose, currentSettings, onSave }) => {
  const [settings, setSettings] = useState(currentSettings);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const previewTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (isVisible) {
      setSettings(currentSettings);
      
      const loadVoices = () => {
          const voices = window.speechSynthesis.getVoices();
          const sorted = voices.sort((a, b) => a.name.localeCompare(b.name));
          setAvailableVoices(sorted);
      };

      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
          window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
    return () => {
        window.speechSynthesis.cancel();
        if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current);
    }
  }, [currentSettings, isVisible]);

  if (!isVisible) return null;

  const handleSave = () => {
    window.speechSynthesis.cancel();
    onSave(settings);
    onClose();
  };

  const applyPreset = (preset: typeof VOICE_PRESETS[0]) => {
      setSettings(prev => ({
          ...prev,
          pitch: preset.pitch,
          rate: preset.rate
      }));
  };

  const handlePreviewVoice = () => {
      if (isPreviewing) {
          window.speechSynthesis.cancel();
          setIsPreviewing(false);
          return;
      }

      window.speechSynthesis.cancel();
      const text = "System check. Voice parameters initialized. Ready for command.";
      const utterance = new SpeechSynthesisUtterance(text);
      
      if (settings.voiceURI) {
          const voice = availableVoices.find(v => v.voiceURI === settings.voiceURI);
          if (voice) utterance.voice = voice;
      }

      utterance.pitch = settings.pitch;
      utterance.rate = settings.rate;
      
      utterance.onstart = () => setIsPreviewing(true);
      utterance.onend = () => setIsPreviewing(false);
      utterance.onerror = () => setIsPreviewing(false);

      window.speechSynthesis.speak(utterance);
      
      previewTimeoutRef.current = window.setTimeout(() => setIsPreviewing(false), 5000);
  };

  const sensitivityColor = `hsl(${(100 - settings.wakeWordSensitivity) * 1.2}, 70%, 50%)`;

  return (
    <div className="fixed inset-0 bg-[#02050b]/60 dark:bg-[#02050b]/90 backdrop-blur-xl flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="relative w-full max-w-lg bg-white/90 dark:bg-[#0a101a]/80 border border-gray-200 dark:border-cyan-500/30 rounded-2xl p-0 flex flex-col font-body text-gray-900 dark:text-white animate-scale-in max-h-[90vh] overflow-hidden shadow-2xl dark:shadow-[0_0_50px_-10px_rgba(0,217,255,0.2)]">
        
        {/* Header */}
        <div className="p-5 border-b border-gray-200 dark:border-cyan-500/20 bg-gray-50/50 dark:bg-black/20 flex justify-between items-center">
             <div>
                <h2 className="font-title text-xl text-cyan-600 dark:text-cyan-400 tracking-wide">SYSTEM CONFIG</h2>
                <p className="text-[10px] text-gray-500 dark:text-cyan-200/50 uppercase tracking-[0.2em] font-mono">Preferences & Parameters</p>
             </div>
             <button onClick={onClose} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white flex items-center justify-center transition-colors">
                &times;
             </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8 custom-scrollbar">
            
            {/* Section: Appearance */}
            <section className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-100/50 dark:bg-gradient-to-r dark:from-cyan-900/10 dark:to-transparent border border-gray-200 dark:border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-200 dark:bg-white/5 rounded-lg">
                            {settings.theme === 'dark' ? (
                                <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                            ) : (
                                <svg className="w-5 h-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                            )}
                        </div>
                        <div>
                            <label className="font-semibold text-gray-800 dark:text-gray-100 block">Theme Mode</label>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {settings.theme === 'dark' ? 'Dark Mode Active' : 'Light Mode Active'}
                            </p>
                        </div>
                    </div>
                    <ToggleSwitch 
                        checked={settings.theme === 'dark'} 
                        onChange={(checked) => setSettings(s => ({ ...s, theme: checked ? 'dark' : 'light' }))} 
                    />
                </div>
            </section>

            {/* Section: Text to Speech */}
            <section className="space-y-4 pt-6 border-t border-gray-200 dark:border-white/5">
                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-100/50 dark:bg-gradient-to-r dark:from-cyan-900/10 dark:to-transparent border border-gray-200 dark:border-white/5">
                    <div className="flex items-center">
                        <div>
                            <label className="font-semibold text-gray-800 dark:text-gray-100 block">Vocal Synthesis</label>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Enable AI voice responses.</p>
                        </div>
                        <InfoTooltip text="Allows the AI to read responses aloud using browser-based text-to-speech." />
                    </div>
                    <ToggleSwitch 
                        checked={settings.isTtsEnabled} 
                        onChange={(checked) => {
                            setSettings(s => ({ ...s, isTtsEnabled: checked }));
                            if(!checked) window.speechSynthesis.cancel();
                        }} 
                    />
                </div>

                {settings.isTtsEnabled && (
                    <div className="pl-2 border-l-2 border-cyan-500/20 space-y-5 animate-slide-up-fade">
                        
                        {/* Visualizer & Preview */}
                        <div className="bg-gray-100/50 dark:bg-black/30 rounded-xl p-3 border border-gray-200 dark:border-white/5 space-y-3">
                            <VoiceVisualizer isPlaying={isPreviewing} pitch={settings.pitch} rate={settings.rate} />
                            <button 
                                onClick={handlePreviewVoice}
                                className={`w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2
                                    ${isPreviewing 
                                        ? 'bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 hover:bg-red-500/30' 
                                        : 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30'
                                    }`}
                            >
                                {isPreviewing ? (
                                    <>
                                        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span> Stop Preview
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> Test Voice
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Personas / Presets */}
                         <div>
                            <div className="flex items-center mb-2">
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Voice Persona</label>
                                <InfoTooltip text="Select a preset to automatically configure pitch and speed." />
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                                {VOICE_PRESETS.map((preset) => (
                                    <button
                                        key={preset.name}
                                        onClick={() => applyPreset(preset)}
                                        className={`flex-shrink-0 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200
                                            ${(settings.pitch === preset.pitch && settings.rate === preset.rate) 
                                                ? 'bg-cyan-100 border-cyan-500 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300 shadow-sm' 
                                                : 'bg-white dark:bg-black/40 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-gray-400 dark:hover:border-white/30 hover:text-gray-900 dark:hover:text-white'}
                                        `}
                                    >
                                        {preset.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Voice Selection */}
                        <div className="space-y-2">
                            <div className="flex items-center">
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Base Model</label>
                                <InfoTooltip text="Selects the specific vocal synthesis engine provided by your browser or OS." />
                            </div>
                            <div className="relative">
                                <select 
                                    value={settings.voiceURI || ''}
                                    onChange={(e) => setSettings(s => ({ ...s, voiceURI: e.target.value }))}
                                    className="w-full bg-white dark:bg-[#050b14] border border-gray-200 dark:border-white/10 rounded-lg py-2.5 px-3 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 appearance-none font-mono"
                                >
                                    <option value="">Default System Voice</option>
                                    {availableVoices.map(voice => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>
                                            {voice.name} ({voice.lang})
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>
                        
                        {/* Sliders Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <div className="flex items-center">
                                        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Pitch</label>
                                    </div>
                                    <span className="text-xs text-cyan-600 dark:text-cyan-400 font-mono">{settings.pitch.toFixed(1)}</span>
                                </div>
                                <input 
                                    type="range" min="0.5" max="2" step="0.1"
                                    value={settings.pitch}
                                    onChange={(e) => setSettings(s => ({ ...s, pitch: parseFloat(e.target.value) }))}
                                    className="w-full h-1.5 bg-gray-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                />
                            </div>

                            <div>
                                <div className="flex justify-between mb-2">
                                    <div className="flex items-center">
                                        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Speed</label>
                                    </div>
                                    <span className="text-xs text-cyan-600 dark:text-cyan-400 font-mono">{settings.rate.toFixed(1)}x</span>
                                </div>
                                <input 
                                    type="range" min="0.5" max="2" step="0.1"
                                    value={settings.rate}
                                    onChange={(e) => setSettings(s => ({ ...s, rate: parseFloat(e.target.value) }))}
                                    className="w-full h-1.5 bg-gray-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* Section: Wake Word */}
            <section className="space-y-4 pt-6 border-t border-gray-200 dark:border-white/5">
                <div className={`flex items-center justify-between p-4 rounded-xl bg-gray-100/50 dark:bg-gradient-to-r dark:from-purple-900/10 dark:to-transparent border border-gray-200 dark:border-white/5 transition-opacity duration-300 ${!settings.isWakeWordEnabled ? 'opacity-75' : ''}`}>
                    <div className="flex items-center">
                        <div>
                            <label className="font-semibold text-gray-800 dark:text-gray-100 block">Wake Word Detection</label>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Say "Hey Jiam" to activate.</p>
                        </div>
                        <InfoTooltip text="Keeps the microphone active to listen for the trigger phrase 'Hey Jiam'. Requires browser permission." />
                    </div>
                    <ToggleSwitch checked={settings.isWakeWordEnabled} onChange={(checked) => setSettings(s => ({ ...s, isWakeWordEnabled: checked }))} />
                </div>

                <div className={`pl-2 border-l-2 border-purple-500/20 transition-all duration-300 ${!settings.isWakeWordEnabled ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
                    <div className="flex justify-between mb-2">
                         <div className="flex items-center">
                            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Trigger Sensitivity</label>
                            <InfoTooltip text="Higher sensitivity detects the wake word more easily but may cause false activations. Lower sensitivity requires clearer pronunciation." />
                        </div>
                        <span className="text-xs font-mono font-bold" style={{ color: sensitivityColor }}>{settings.wakeWordSensitivity}%</span>
                    </div>
                    <div className="relative h-6 flex items-center">
                        <input
                            type="range"
                            min="10"
                            max="90"
                            step="10"
                            value={settings.wakeWordSensitivity}
                            onChange={(e) => setSettings(s => ({ ...s, wakeWordSensitivity: parseInt(e.target.value) }))}
                            className="w-full h-1.5 bg-gray-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer z-10"
                            style={{
                                backgroundImage: `linear-gradient(to right, ${sensitivityColor} 0%, ${sensitivityColor} ${settings.wakeWordSensitivity}%, #9ca3af ${settings.wakeWordSensitivity}%, #9ca3af 100%)`
                            }}
                        />
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                        <span>STRICT</span>
                        <span>BALANCED</span>
                        <span>SENSITIVE</span>
                    </div>
                </div>
            </section>

        </div>
        
        {/* Footer Actions */}
        <div className="p-5 border-t border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-black/20 flex gap-4">
            <button 
                onClick={onClose}
                className="flex-1 py-3 bg-transparent border border-gray-300 dark:border-white/10 text-gray-500 dark:text-gray-400 rounded-lg font-bold text-sm hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white transition-all"
            >
                Cancel
            </button>
            <button 
                onClick={handleSave} 
                className="flex-1 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg font-bold text-sm shadow-[0_0_20px_rgba(0,217,255,0.3)] hover:shadow-[0_0_30px_rgba(0,217,255,0.5)] hover:scale-[1.02] transition-all"
            >
                Confirm Changes
            </button>
        </div>

      </div>
    </div>
  );
};

export default SettingsModal;