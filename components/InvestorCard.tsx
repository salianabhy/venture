
import React, { useState, useEffect } from 'react';
import { Investor } from '../types';
import { getInvestorInsights } from '../services/geminiService';

interface InvestorCardProps {
  investor: Investor;
  onClose: () => void;
}

const InvestorCard: React.FC<InvestorCardProps> = ({ investor, onClose }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInsight = async () => {
      setLoading(true);
      const res = await getInvestorInsights(investor);
      setInsight(res);
      setLoading(false);
    };
    fetchInsight();
  }, [investor]);

  return (
    <div className="fixed md:absolute bottom-0 md:bottom-8 left-0 md:left-auto md:right-8 z-[2000] w-full md:w-[420px] max-h-[90vh] md:max-h-[calc(100vh-64px)] liquid-glass rounded-t-[40px] md:rounded-[40px] flex flex-col transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] animate-in slide-in-from-bottom-full md:slide-in-from-right-12 fade-in overflow-hidden bottom-sheet">
      
      {/* Native Drag Handle */}
      <div className="h-1.5 w-12 bg-gray-300/40 rounded-full mx-auto mt-4 mb-2 md:hidden" />

      <div className="p-7 pb-4">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-white rounded-3xl shadow-lg p-2.5 flex items-center justify-center border border-gray-100/50 shrink-0">
              <img src={investor.logo} alt={investor.name} className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-tight truncate">{investor.name}</h2>
              <div className="flex items-center gap-2 mt-1.5">
                 <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                  investor.stage === 'Seed' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                  investor.stage === 'Series A' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20' : 'bg-purple-500/10 text-purple-600 border-purple-500/20'
                }`}>
                  {investor.stage}
                </span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2.5 bg-gray-900/5 hover:bg-gray-900/10 rounded-full transition-all active:scale-90 text-gray-400 hover:text-gray-900"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {investor.niches.map((niche, i) => (
            <span key={i} className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase rounded-full tracking-wider">
              {niche}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white/40 border border-white/60 p-4 rounded-[24px] shadow-sm">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Cheque Range</p>
            <p className="text-base font-bold text-gray-800">{investor.chequeSize}</p>
          </div>
          <div className="bg-white/40 border border-white/60 p-4 rounded-[24px] shadow-sm">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Portfolios</p>
            <p className="text-base font-bold text-gray-800">{investor.portfolio.length} Companies</p>
          </div>
        </div>
      </div>

      <div className="overflow-y-auto no-scrollbar flex-1 px-7 pb-10 space-y-8">
        {/* Intelligence Card */}
        <div className="relative p-6 bg-blue-600/5 rounded-[32px] border border-white/80 shadow-inner">
           <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg transform -rotate-3">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0z"></path></svg>
              </div>
              <h3 className="text-xs font-black text-blue-900 uppercase tracking-tight">AI Insights</h3>
            </div>
            <p className="text-[14px] font-medium text-gray-700 leading-relaxed italic opacity-90">
              {loading ? "Synthesizing market positioning..." : insight}
            </p>
        </div>

        {/* Portfolio Mini List */}
        <div>
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 px-1">Success Stories</h3>
          <div className="flex flex-wrap gap-2.5">
            {investor.portfolio.map((p, idx) => (
              <span key={idx} className="px-4 py-2 bg-white/60 border border-white/80 rounded-2xl text-xs font-bold text-gray-800 shadow-sm">
                {p}
              </span>
            ))}
          </div>
        </div>

        {/* Primary CTA Group */}
        <div className="flex flex-col gap-3.5 pt-4">
          <a 
            href={`mailto:${investor.email}`}
            className="flex items-center justify-center gap-3 w-full bg-gray-900 text-white py-5 rounded-[24px] font-black text-base transition-all hover:bg-black active:scale-[0.97] shadow-xl"
          >
            <span>Request Intro</span>
            <svg className="w-5 h-5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
          </a>
          <div className="flex gap-3">
             <a href={investor.website} target="_blank" className="flex-1 text-center py-4 bg-white/60 text-gray-800 rounded-2xl text-[11px] font-black border border-white/80 hover:bg-white active:scale-95 transition-all shadow-sm uppercase">Site</a>
             <a href={investor.linkedin} target="_blank" className="flex-1 text-center py-4 bg-white/60 text-gray-800 rounded-2xl text-[11px] font-black border border-white/80 hover:bg-white active:scale-95 transition-all shadow-sm uppercase">LinkedIn</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestorCard;
