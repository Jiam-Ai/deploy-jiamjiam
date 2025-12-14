import React from 'react';

interface GroundingMetadataSource {
    uri: string;
    title: string;
}

interface MapWidgetProps {
    sources: GroundingMetadataSource[];
}

const MapWidget: React.FC<MapWidgetProps> = ({ sources }) => {
    // Filter out generic search results, look for Google Maps links specifically
    const mapSources = sources.filter(s => s.uri.includes('google.com/maps') || s.uri.includes('maps.google.com'));

    if (mapSources.length === 0) return null;

    return (
        <div className="w-full max-w-sm mt-3 space-y-3">
            {mapSources.map((source, index) => (
                <div key={index} className="relative overflow-hidden bg-[#0c1322] border border-cyan-500/30 rounded-xl group hover:border-cyan-400 transition-colors shadow-lg">
                    {/* Decorative Header */}
                    <div className="h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
                    
                    <div className="p-4 flex gap-4 items-start">
                        {/* Map Icon */}
                        <div className="flex-shrink-0 w-12 h-12 bg-blue-900/20 rounded-lg flex items-center justify-center border border-blue-500/20 text-blue-400">
                             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        
                        <div className="flex-grow min-w-0">
                            <h4 className="font-semibold text-white truncate text-sm mb-1">{source.title || "Location Found"}</h4>
                            <p className="text-xs text-gray-400 mb-3 truncate">Tap to navigate via Google Maps</p>
                            
                            <a 
                                href={source.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 uppercase tracking-wider bg-cyan-950/30 px-3 py-1.5 rounded hover:bg-cyan-900/50 transition-colors border border-cyan-500/10"
                            >
                                Open Map
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                            </a>
                        </div>
                    </div>
                    
                    {/* Scanline Effect */}
                    <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(transparent_0%,rgba(0,217,255,0.05)_50%,transparent_100%)] bg-[length:100%_200%] animate-[scanline_3s_linear_infinite] pointer-events-none"></div>
                </div>
            ))}
        </div>
    );
};

export default MapWidget;