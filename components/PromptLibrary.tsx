
import React, { useState, useMemo, useEffect } from 'react';

interface PromptLibraryProps {
  isVisible: boolean;
  onClose: () => void;
  onSelectPrompt: (prompt: string) => void;
}

// "Rapid Execution" Macros for common tasks
const quickMacros = [
  { label: "DEBUG", cmd: "Analyze the following code for bugs, edge cases, and logical errors. Provide fixed code:", color: "text-red-400 border-red-500/50 hover:bg-red-500/20" },
  { label: "REFACTOR", cmd: "Refactor this code to improve readability, performance, and adherence to SOLID principles:", color: "text-amber-400 border-amber-500/50 hover:bg-amber-500/20" },
  { label: "BIG-O", cmd: "Analyze the Time and Space complexity (Big-O) of the following algorithm:", color: "text-purple-400 border-purple-500/50 hover:bg-purple-500/20" },
  { label: "TESTS", cmd: "Generate comprehensive unit tests (covering happy paths and edge cases) for:", color: "text-green-400 border-green-500/50 hover:bg-green-500/20" },
  { label: "DOCS", cmd: "Generate TSDoc/JSDoc documentation and usage examples for:", color: "text-blue-400 border-blue-500/50 hover:bg-blue-500/20" }
];

const categories = {
  "Video Production": [
    "Create a cinematic video of a futuristic cyberpunk city with neon lights and flying cars, 4k resolution, highly detailed.",
    "Generate a drone shot video flying through a magical bioluminescent forest at night, glowing plants and fireflies.",
    "Create a close-up video of a cute robot with expressive eyes interacting with a butterfly, pixar style animation.",
    "Generate a slow-motion video of ocean waves crashing against jagged cliffs during a stormy sunset, dramatic lighting.",
    "Create a video of a sleek sports car driving through a desert highway at golden hour, cinematic lighting, dust trails.",
    "Generate an anime-style video opening sequence with a character transforming, vibrant colors and dynamic camera angles.",
    "Create a time-lapse video of a flower blooming from bud to full blossom, highly detailed macro shot."
  ],
  "Architecture & Systems": [
    "Design a Microservices decomposition strategy for a monolithic e-commerce application, focusing on boundary contexts.",
    "Compare SQL vs NoSQL (e.g., PostgreSQL vs Cassandra) for a high-write telemetry system. List pros/cons.",
    "Draft a System Design document for a real-time chat application using WebSockets and Redis pub/sub.",
    "Explain the Event Sourcing pattern and how to implement it with CQRS.",
    "Design a scalable rate-limiting algorithm for a public API gateway.",
    "Architect a disaster recovery plan (RPO/RTO) for a multi-region cloud deployment.",
    "Evaluate the trade-offs between Serverless (Lambda) and Containerized (K8s) architectures for this use case..."
  ],
  "DevOps & SRE": [
    "Generate a Kubernetes Helm chart for a Node.js app with auto-scaling and health checks.",
    "Write a GitHub Actions CI/CD pipeline to build, test, and deploy a Docker container to AWS ECR.",
    "Explain how to implement Blue/Green deployment strategy using Nginx or a Load Balancer.",
    "Write a Terraform script to provision an AWS VPC with public and private subnets.",
    "Create a Prometheus configuration for scraping custom metrics from a Go application.",
    "Draft an Incident Response Playbook for a production database outage.",
    "Write a Bash script to parse logs and alert on 5xx error spikes."
  ],
  "Cybersecurity": [
    "Conduct a STRIDE threat modeling session for a user authentication system.",
    "Audit this smart contract code for reentrancy attacks and integer overflows.",
    "Explain how to implement OAuth2 + OIDC flow for a single page application.",
    "Write a rigid Content Security Policy (CSP) header for a fintech web app.",
    "Generate a penetration testing checklist for an exposed REST API.",
    "Explain how to secure a Docker container using non-root users and capability dropping.",
    "Analyze this log file for potential SQL Injection or XSS patterns."
  ],
  "Refactoring & Patterns": [
    "Refactor this spaghetti code to use the Strategy Pattern to eliminate switch statements.",
    "Convert this callback-based legacy JavaScript to modern async/await TypeScript.",
    "Optimize this SQL query to reduce execution time (analyze indexes and joins).",
    "Apply the Adapter Pattern to wrap this third-party library.",
    "Refactor this React component to use custom hooks for logic separation.",
    "Identify and fix memory leaks in this closure-heavy code snippet.",
    "Modernize this Java 7 codebase to utilize Java 17+ features (Streams, Records)."
  ],
  "Creative & Vision": [
    "Write a cyberpunk story set in Neo-Tokyo involving a rogue AI.",
    "Generate a poem about the intersection of nature and technology.",
    "Create a concept for a futuristic mobile app that solves loneliness.",
    "Describe a dreamlike landscape with floating islands and neon waterfalls.",
    "Brainstorm 5 marketing slogans for a sustainable coffee brand.",
    "Write a dialogue between two characters discovering a time machine.",
    "Create a world-building outline for a fantasy novel based on oceanic myths.",
    "Draft a detailed backstory for a Fallen Paladin who lost their faith after a specific traumatic event.",
    "Design a 'Hard Magic' system where power is derived from sacrificing specific sensory abilities (sight, touch, etc.).",
    "Create a lore bible entry for a floating city that survives by harvesting cloud condensation.",
    "Write a character profile for a thief who steals abstract concepts (like voices or luck) instead of gold.",
    "Describe the ecosystem of a subterranean jungle where plants generate their own heat.",
    "Invent a political structure for a society that lives on the back of a giant, migrating beast.",
    "Write the origin story of a villain who genuinely believes they are saving the world through destruction."
  ],
  "Business & Utility": [
    "Draft a professional email to a stakeholder explaining a critical technical debt delay.",
    "Create a weekly sprint schedule for a team of 5 developers.",
    "Translate the following technical documentation into Spanish.",
    "Write a cover letter for a Senior Staff Engineer position focusing on leadership.",
    "Draft a resignation letter that maintains a positive relationship.",
    "Create a checklist for a new developer onboarding process.",
    "Analyze the potential ROI of migrating from on-prem to cloud."
  ]
};

const categoryIcons: Record<string, React.ReactNode> = {
  "Video Production": <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>,
  "Architecture & Systems": <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>,
  "DevOps & SRE": <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>,
  "Cybersecurity": <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>,
  "Refactoring & Patterns": <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>,
  "Creative & Vision": <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>,
  "Business & Utility": <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
}

// Simulated Metrics Component
const SystemMetrics = () => {
    const [cpu, setCpu] = useState(12);
    const [mem, setMem] = useState(45);
    
    useEffect(() => {
        const interval = setInterval(() => {
            setCpu(Math.floor(Math.random() * 30) + 10);
            setMem(Math.floor(Math.random() * 20) + 30);
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="hidden lg:flex flex-col gap-4 w-48 p-4 border-l border-cyan-500/10 bg-black/20 font-code text-[10px]">
             <div className="space-y-1">
                 <div className="flex justify-between text-cyan-400"><span>CPU LOAD</span><span>{cpu}%</span></div>
                 <div className="w-full bg-gray-800 h-1 rounded-full"><div className="bg-cyan-500 h-1 rounded-full transition-all duration-500" style={{ width: `${cpu}%` }}></div></div>
             </div>
             <div className="space-y-1">
                 <div className="flex justify-between text-purple-400"><span>MEM ALLOC</span><span>{mem}%</span></div>
                 <div className="w-full bg-gray-800 h-1 rounded-full"><div className="bg-purple-500 h-1 rounded-full transition-all duration-500" style={{ width: `${mem}%` }}></div></div>
             </div>
             <div className="flex-grow"></div>
             <div className="border border-white/10 p-2 rounded bg-black/40">
                 <p className="text-gray-500 mb-1">NETWORK</p>
                 <div className="flex gap-1 h-8 items-end">
                     {[...Array(10)].map((_, i) => (
                         <div key={i} className="w-1 bg-green-500/50 animate-pulse" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 100}ms` }}></div>
                     ))}
                 </div>
             </div>
        </div>
    );
};

const PromptLibrary: React.FC<PromptLibraryProps> = ({ isVisible, onClose, onSelectPrompt }) => {
  const [activeCategory, setActiveCategory] = useState<keyof typeof categories>('Video Production');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPrompts = useMemo(() => {
    let allPrompts: string[] = [];
    if (searchQuery.trim()) {
        Object.values(categories).forEach(catPrompts => {
            allPrompts = [...allPrompts, ...catPrompts];
        });
        return allPrompts.filter(p => p.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return categories[activeCategory];
  }, [activeCategory, searchQuery]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-[#02050b]/90 backdrop-blur-xl flex items-center justify-center z-50 p-2 sm:p-4 animate-fade-in">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
             <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-cyan-900/10 rounded-full blur-[100px] animate-pulse"></div>
             <div className="absolute top-[40%] right-[10%] w-[30%] h-[30%] bg-blue-900/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

      <div className="relative w-full max-w-6xl h-[90vh] liquid-glass rounded-2xl flex flex-col font-body text-white animate-scale-in overflow-hidden shadow-[0_0_60px_-15px_rgba(0,217,255,0.15)] z-10 border border-white/10">
        
        {/* Header */}
        <div className="flex-shrink-0 p-4 sm:p-6 border-b border-cyan-500/20 flex flex-col sm:flex-row justify-between items-center bg-black/40 gap-4">
            <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="w-12 h-12 rounded-lg bg-cyan-950/30 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(0,217,255,0.1)] relative overflow-hidden group">
                    <div className="absolute inset-0 bg-cyan-400/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                    <svg className="w-7 h-7 text-cyan-400 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" /></svg>
                </div>
                <div>
                    <h2 className="font-title text-2xl text-white tracking-widest font-bold flex items-center gap-2">
                        COMMAND <span className="text-cyan-400">CENTER</span>
                    </h2>
                    <p className="text-[10px] text-cyan-200/50 tracking-[0.2em] uppercase font-mono">Tactical Operations Interface v4.0</p>
                </div>
            </div>
            
            <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="relative flex-grow sm:flex-grow-0 group">
                    <input 
                        type="text" 
                        placeholder="Search protocols..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full sm:w-72 bg-black/40 border border-white/10 rounded-sm px-4 py-2 pl-10 text-sm focus:border-cyan-500/50 focus:bg-black/60 outline-none transition-all placeholder-gray-600 font-code text-cyan-100"
                    />
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-cyan-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <button onClick={onClose} className="w-8 h-8 rounded text-gray-400 flex items-center justify-center hover:bg-red-500/20 hover:text-red-400 transition-colors border border-transparent hover:border-red-500/50">&times;</button>
            </div>
        </div>

        {/* Quick Macros Toolbar */}
        <div className="flex-shrink-0 px-6 py-3 bg-black/30 border-b border-white/5 flex gap-3 overflow-x-auto no-scrollbar items-center">
            <span className="text-[10px] text-gray-500 font-mono uppercase mr-2 flex-shrink-0">Rapid Inject:</span>
            {quickMacros.map((macro, idx) => (
                <button
                    key={idx}
                    onClick={() => { onSelectPrompt(macro.cmd); onClose(); }}
                    className={`flex-shrink-0 px-3 py-1 text-[10px] font-bold font-code border rounded transition-all duration-200 uppercase tracking-wider ${macro.color} bg-black/40 backdrop-blur-sm`}
                >
                    {macro.label}
                </button>
            ))}
        </div>

        <div className="flex flex-col sm:flex-row flex-grow overflow-hidden">
            {/* Sidebar / Category Tabs */}
            <div className={`
                w-full sm:w-72 flex-shrink-0 bg-black/20 border-b sm:border-b-0 sm:border-r border-cyan-500/10 
                flex sm:flex-col overflow-x-auto sm:overflow-visible p-2 sm:p-4 gap-1 no-scrollbar
            `}>
                <p className="hidden sm:block text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-3 px-2 font-mono mt-2">Domain Selection</p>
                {Object.keys(categories).map((cat) => (
                    <button
                        key={cat}
                        onClick={() => { setActiveCategory(cat as keyof typeof categories); setSearchQuery(''); }}
                        className={`
                            flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 whitespace-nowrap sm:whitespace-normal group
                            ${activeCategory === cat && !searchQuery
                                ? 'bg-cyan-500/10 border-l-2 border-cyan-400 text-cyan-100' 
                                : 'text-gray-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent'}
                        `}
                    >
                        <span className={`transition-colors ${activeCategory === cat && !searchQuery ? 'text-cyan-400' : 'text-gray-600 group-hover:text-gray-300'}`}>
                            {categoryIcons[cat]}
                        </span>
                        <span className="font-medium text-sm tracking-wide">{cat}</span>
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="flex-grow flex flex-col min-w-0 bg-black/10">
                <div className="p-4 sm:p-8 overflow-y-auto relative scroll-smooth flex-grow">
                    <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(rgba(0,217,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,217,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
                    
                    <div className="flex items-center justify-between mb-6 relative z-10 border-b border-white/10 pb-4">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2 font-code">
                            {searchQuery ? (
                                <>
                                    <span className="text-cyan-500">>></span> QUERY_RESULT: "{searchQuery}"
                                </>
                            ) : (
                                <>
                                    <span className="text-cyan-500">>></span> LOADED_MODULE: {activeCategory.toUpperCase().replace(/ /g, '_')}
                                </>
                            )}
                        </h3>
                        <span className="hidden sm:inline-block text-[10px] font-mono text-cyan-500/80 bg-cyan-950/20 px-2 py-1 rounded border border-cyan-900/30">
                            COUNT: {filteredPrompts.length}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 pb-10 relative z-10">
                        {filteredPrompts.map((prompt, idx) => (
                            <button
                                key={idx}
                                onClick={() => { onSelectPrompt(prompt); onClose(); }}
                                className="group relative p-4 bg-[#0a0f18] border border-white/5 rounded-lg text-left 
                                        hover:border-cyan-500/40 hover:bg-[#0f1623]
                                        transition-all duration-200 flex items-start gap-4"
                            >
                                <div className="mt-1 font-mono text-[10px] text-gray-600 group-hover:text-cyan-500/70 w-8 flex-shrink-0">
                                    {String(idx + 1).padStart(2, '0')}
                                </div>
                                <div className="flex-grow">
                                    <p className="text-gray-300 group-hover:text-cyan-50 text-sm leading-relaxed font-light">
                                        {prompt}
                                    </p>
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400 self-center">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                                </div>
                            </button>
                        ))}
                        {filteredPrompts.length === 0 && (
                            <div className="py-12 text-center text-gray-500 border border-dashed border-white/10 rounded-xl bg-black/20 font-code text-sm">
                                <p>[!] NULL_RESULT: No protocols match query parameters.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Side - System Metrics (Decorative) */}
            <SystemMetrics />
        </div>

        {/* Footer Info */}
        <div className="p-2 bg-[#02050b] border-t border-cyan-500/20 flex justify-between items-center px-4 text-[10px] uppercase text-gray-600 font-code tracking-widest">
            <div className="flex gap-4">
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> SYSTEM ONLINE</span>
                <span>SECURE CONNECTION</span>
            </div>
            <span>JIAM-OS v4.2.0-STABLE</span>
        </div>

      </div>
    </div>
  );
};

export default PromptLibrary;
