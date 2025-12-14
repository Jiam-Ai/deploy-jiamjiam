import React, { useState, useRef, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeBlockProps {
  language: string;
  code: string;
}

// Normalize language aliases for better syntax highlighting reliability
const normalizeLanguage = (lang: string): string => {
    const langMap: { [key: string]: string } = {
        js: 'javascript',
        ts: 'typescript',
        py: 'python',
        rb: 'ruby',
        sh: 'bash',
        html: 'markup',
    };
    return langMap[lang.toLowerCase()] || lang.toLowerCase();
};

const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('code');
  const [previewKey, setPreviewKey] = useState(0); // Force re-render of iframe

  const lineCount = code.trim().split('\n').length;
  const isCollapsible = lineCount > 10;
  const finalLanguage = normalizeLanguage(language);
  const isPreviewable = finalLanguage === 'markup' || finalLanguage === 'html' || finalLanguage === 'javascript' || finalLanguage === 'css';

  const handleCopy = () => {
    if (isCopied) return;
    navigator.clipboard.writeText(code).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    });
  };

  const handleRun = () => {
      setPreviewKey(prev => prev + 1);
  };
  
  // Construct the sandboxed HTML for the iframe
  const getSrcDoc = () => {
      let content = code;
      // If just JS, wrap in script
      if (finalLanguage === 'javascript') {
          content = `
            <!DOCTYPE html>
            <html>
                <body style="background-color: #0e1117; color: #fff; font-family: sans-serif; padding: 10px;">
                    <div id="output"></div>
                    <script>
                        const log = console.log;
                        const output = document.getElementById('output');
                        console.log = (...args) => {
                            output.innerHTML += '<div style="margin-bottom:4px; font-family:monospace;">> ' + args.join(' ') + '</div>';
                            log(...args);
                        };
                        try {
                            ${code}
                        } catch (e) {
                             output.innerHTML += '<div style="color:#ff5555; margin-bottom:4px; font-family:monospace;">Error: ' + e.message + '</div>';
                        }
                    </script>
                </body>
            </html>
          `;
      } 
      // If HTML, ensure it has some default dark styling if no body style provided
      else if (finalLanguage === 'markup' || finalLanguage === 'html') {
           if (!code.includes('<body')) {
               content = `<body style="background-color: #0e1117; color: #fff; font-family: sans-serif;">${code}</body>`;
           }
      }

      return content;
  };

  // Define button classes for better readability and state management
  const copyButtonBaseClasses = "flex items-center gap-1.5 transition-all duration-200 text-xs px-2 py-1 rounded-md";
  const copyButtonNormalClasses = "bg-white/5 hover:bg-white/10 hover:text-white text-slate-300";
  const copyButtonCopiedClasses = "bg-[#00d9ff] text-black font-semibold cursor-not-allowed";

  return (
    <div className="bg-[#020a16] rounded-lg my-2 overflow-hidden font-code border border-[#00d9ff]/50 max-w-full shadow-lg group">
      <div className="flex justify-between items-center px-4 py-1.5 bg-gradient-to-r from-[#00d9ff]/20 via-[#020a16]/50 to-[#020a16] text-xs text-slate-300">
        <div className="flex items-center gap-4">
             <span className="italic font-bold text-cyan-400">{finalLanguage.toUpperCase()}</span>
             {isPreviewable && (
                 <div className="flex bg-black/40 rounded p-0.5 border border-white/10">
                     <button 
                        onClick={() => setActiveTab('code')}
                        className={`px-3 py-0.5 rounded transition-colors ${activeTab === 'code' ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
                     >
                        Code
                     </button>
                     <button 
                        onClick={() => setActiveTab('preview')}
                        className={`px-3 py-0.5 rounded transition-colors flex items-center gap-1 ${activeTab === 'preview' ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
                     >
                        Preview <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                     </button>
                 </div>
             )}
        </div>

        <div className="flex items-center gap-4">
            {isPreviewable && activeTab === 'preview' && (
                <button
                    onClick={handleRun}
                    className="flex items-center gap-1.5 hover:text-green-400 transition-colors duration-200 text-slate-300"
                    title="Re-run code"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                </button>
            )}
            
            {isCollapsible && activeTab === 'code' && (
                <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center gap-1.5 hover:text-[#00d9ff] transition-colors duration-200 text-slate-300"
                >
                <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                </button>
            )}
            <button 
            onClick={handleCopy} 
            disabled={isCopied}
            className={`${copyButtonBaseClasses} ${isCopied ? copyButtonCopiedClasses : copyButtonNormalClasses}`}
            >
                {isCopied ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                )}
                {isCopied ? 'Copied!' : 'Copy'}
            </button>
        </div>
      </div>
      
      {activeTab === 'code' ? (
        <div className={`relative transition-[max-height] duration-500 ease-in-out overflow-hidden ${isCollapsible && !isExpanded ? 'max-h-56' : 'max-h-[100rem]'}`}>
            <SyntaxHighlighter
                language={finalLanguage}
                style={vscDarkPlus}
                customStyle={{
                margin: 0,
                padding: '1rem',
                backgroundColor: 'transparent',
                fontSize: '0.875rem'
                }}
                codeTagProps={{
                style: {
                    fontFamily: "inherit"
                }
                }}
            >
                {code.trim()}
            </SyntaxHighlighter>
            {isCollapsible && !isExpanded && (
                <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-[#020a16] to-transparent pointer-events-none"></div>
            )}
        </div>
      ) : (
          <div className="w-full h-80 bg-white rounded-b-lg overflow-hidden relative">
              <iframe
                key={previewKey}
                srcDoc={getSrcDoc()}
                title="Live Preview"
                className="w-full h-full border-0"
                sandbox="allow-scripts"
              />
              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] px-2 py-1 rounded pointer-events-none">
                  SECURE SANDBOX
              </div>
          </div>
      )}
    </div>
  );
};

export default CodeBlock;