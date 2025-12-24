
import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import InvestorMap from './components/InvestorMap';
import InvestorCard from './components/InvestorCard';
import { Investor, InvestmentStage } from './types';
import { MOCK_INVESTORS, generateNearbyInvestors } from './constants';

const App: React.FC = () => {
  const [selectedInvestor, setSelectedInvestor] = useState<Investor | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [activeStages, setActiveStages] = useState<InvestmentStage[]>([]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [localInvestors, setLocalInvestors] = useState<Investor[]>([]);
  const [isLocating, setIsLocating] = useState(false);
  const [hasInitialLocate, setHasInitialLocate] = useState(false);
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  const allInvestors = useMemo(() => {
    return [...MOCK_INVESTORS, ...localInvestors];
  }, [localInvestors]);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const location: [number, number] = [lat, lng];
        setUserLocation(location);
        setLocalInvestors(generateNearbyInvestors(lat, lng));
        setIsLocating(false);
        setHasInitialLocate(true);
      },
      (error) => {
        console.error("Location error:", error);
        setIsLocating(false);
        // Fallback or stay at global view
        setHasInitialLocate(true); 
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  useEffect(() => {
    handleLocate();
    const interval = setInterval(handleLocate, 60000);
    return () => clearInterval(interval);
  }, [handleLocate]);

  const suggestions = useMemo(() => {
    const q = searchQuery.toLowerCase();
    if (!q && !isInputFocused) return [];
    
    const sorted = [...allInvestors].sort((a, b) => {
      if (!userLocation) return 0;
      const distA = Math.pow(a.location[0] - userLocation[0], 2) + Math.pow(a.location[1] - userLocation[1], 2);
      const distB = Math.pow(b.location[0] - userLocation[0], 2) + Math.pow(b.location[1] - userLocation[1], 2);
      return distA - distB;
    });

    if (!q) return sorted.slice(0, 4);

    return sorted.filter(inv => 
      inv.name.toLowerCase().includes(q) || 
      inv.niches.some(n => n.toLowerCase().includes(q)) ||
      inv.portfolio.some(p => p.toLowerCase().includes(q))
    ).slice(0, 5);
  }, [searchQuery, allInvestors, isInputFocused, userLocation]);

  const filteredInvestors = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return allInvestors.filter(inv => {
      const matchesSearch = !q || 
                          inv.name.toLowerCase().includes(q) ||
                          inv.niches.some(n => n.toLowerCase().includes(q)) ||
                          inv.portfolio.some(p => p.toLowerCase().includes(q));
      const matchesStage = activeStages.length === 0 || activeStages.includes(inv.stage);
      return matchesSearch && matchesStage;
    });
  }, [searchQuery, activeStages, allInvestors]);

  const toggleStage = (stage: InvestmentStage) => {
    setActiveStages(prev => 
      prev.includes(stage) ? prev.filter(s => s !== stage) : [...prev, stage]
    );
  };

  const selectSuggestion = (investor: Investor) => {
    setSelectedInvestor(investor);
    setSearchQuery(investor.name);
    setIsInputFocused(false);
    searchInputRef.current?.blur();
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#fbfbfd]">
      
      {/* Top Left Branding - Dynamic Status */}
      <div className={`absolute top-8 left-8 z-[1000] pointer-events-none transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${isInputFocused ? 'opacity-0 -translate-x-10 blur-md' : 'opacity-100'}`}>
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-white shadow-[0_12px_24px_rgba(0,0,0,0.06)] rounded-[20px] flex items-center justify-center font-black text-gray-900 text-2xl border border-white pointer-events-auto active:scale-95 transition-transform overflow-hidden">
             <div className={`absolute inset-0 bg-blue-500 transition-opacity duration-1000 ${isLocating ? 'opacity-10' : 'opacity-0'}`} />
             <span className="relative">V</span>
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-extrabold text-gray-900 tracking-tight leading-none">VentureMap</h1>
            <div className="flex items-center gap-1.5 mt-1.5">
               <div className={`w-1.5 h-1.5 rounded-full ${isLocating ? 'bg-blue-500 animate-pulse' : 'bg-green-500'}`} />
               <p className="text-[8px] font-black tracking-[0.2em] text-gray-500 uppercase">
                 {isLocating ? 'Finding Location...' : userLocation ? 'Scanning Nearby VCs' : 'Awaiting Location'}
               </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Map */}
      <div className={`map-container ${isInputFocused ? 'is-searching-map' : ''}`}>
        <InvestorMap 
          investors={filteredInvestors} 
          onSelectInvestor={setSelectedInvestor} 
          selectedInvestor={selectedInvestor}
          userLocation={userLocation}
        />
      </div>

      {/* Startup Topic Quick Tags - Discover by Topic faster */}
      {!isInputFocused && !selectedInvestor && userLocation && (
        <div className="absolute top-8 right-8 z-[1000] hidden md:flex flex-col items-end gap-2 animate-in fade-in slide-in-from-top-4 duration-1000">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Hot Topics Nearby</p>
           <div className="flex flex-col items-end gap-1.5">
              {['AI & ML', 'Fintech', 'SaaS', 'ClimateTech'].map(topic => (
                <button 
                  key={topic}
                  onClick={() => setSearchQuery(topic)}
                  className="px-4 py-1.5 bg-white/70 hover:bg-white border border-white/50 rounded-xl text-[11px] font-bold text-gray-700 shadow-sm transition-all hover:scale-105 active:scale-95"
                >
                  {topic}
                </button>
              ))}
           </div>
        </div>
      )}

      {/* Bottom Search Dock */}
      <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 z-[1000] dynamic-island pointer-events-none transition-all duration-700 ${selectedInvestor && !isInputFocused ? 'opacity-0 translate-y-24' : 'opacity-100'}`}>
        <div className={`liquid-glass rounded-[32px] p-2 pointer-events-auto flex flex-col gap-1 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isInputFocused ? 'scale-[1.05] shadow-2xl mb-4 p-3' : ''}`}>
          
          {/* Suggestion Tray */}
          {isInputFocused && (
            <div className="flex flex-col gap-1 px-1 py-1 max-h-[45vh] overflow-y-auto no-scrollbar animate-in fade-in duration-500 border-b border-black/5 mb-2">
              <div className="px-4 py-2 flex justify-between items-center opacity-40">
                 <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Discover Local Funds by Topic</span>
              </div>
              {suggestions.map((inv, idx) => (
                <button
                  key={inv.id}
                  onClick={() => selectSuggestion(inv)}
                  className="suggestion-item group flex items-center gap-4 px-3 py-3 rounded-[22px] w-full text-left hover:bg-white transition-all duration-300 active:scale-[0.98]"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-black/5 p-2 flex items-center justify-center shrink-0">
                    <img src={inv.logo} alt={inv.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                       <p className="text-[14px] font-bold text-gray-900 truncate tracking-tight">{inv.name}</p>
                       <span className="px-2 py-0.5 bg-gray-900 text-white text-[8px] font-black uppercase rounded-md tracking-tighter shrink-0">{inv.niches[0]}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-tighter mt-1 truncate">
                       {inv.stage} • {inv.niches.slice(1).join(', ')}
                    </p>
                  </div>
                  <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gray-100 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-3.5 h-3.5 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"></path></svg>
                  </div>
                </button>
              ))}
              {suggestions.length === 0 && (
                <div className="py-12 text-center text-gray-400 text-sm font-medium italic">
                  No investors found for "{searchQuery}"
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-3 bg-white/40 rounded-[26px] px-5 py-3 transition-all focus-within:bg-white group border border-white/50">
              <svg className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              <input 
                ref={searchInputRef}
                type="text" 
                placeholder="Search topics like AI, Fintech, SaaS..." 
                className="bg-transparent border-none outline-none w-full text-[13px] font-bold text-gray-900 placeholder:text-gray-400"
                value={searchQuery}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setTimeout(() => setIsInputFocused(false), 200)}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
                onClick={handleLocate}
                className={`p-3.5 bg-gray-900 text-white rounded-full transition-all hover:bg-black active:scale-90 shadow-lg shrink-0 ${isLocating ? 'animate-spin opacity-50' : ''}`}
             >
               <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"></path></svg>
            </button>
          </div>

          {!isInputFocused && (
            <div className="flex items-center gap-1.5 px-2 pb-0.5 overflow-x-auto no-scrollbar">
              {Object.values(InvestmentStage).map(stage => (
                <button
                  key={stage}
                  onClick={() => toggleStage(stage)}
                  className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-tight transition-all active:scale-95 whitespace-nowrap border ${
                    activeStages.includes(stage) ? 'bg-gray-900 text-white border-gray-900 shadow-md' : 'bg-white/20 text-gray-500 border-black/5'
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Card Detail Sheet */}
      {selectedInvestor && !isInputFocused && (
        <InvestorCard investor={selectedInvestor} onClose={() => setSelectedInvestor(null)} />
      )}
    </div>
  );
};

export default App;
