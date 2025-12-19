
import React from 'react';
// Fixed: Added ShieldCheck to imports
import { ShieldAlert, Zap, Globe, AlertTriangle, CheckCircle, TrendingUp, HelpCircle, ShieldCheck } from 'lucide-react';
import { translations } from '../translations';

interface LandingPageProps {
  onStart: () => void;
  lang: 'en' | 'th';
  setLang: (l: 'en' | 'th') => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart, lang, setLang }) => {
  const t = translations[lang].landing;

  return (
    <div className="min-h-screen relative flex flex-col items-center overflow-x-hidden p-6 pb-32">
      {/* Cinematic Top Bar */}
      <div className="absolute top-0 w-full h-32 flex items-center justify-between px-12 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white rounded-sm rotate-45 flex items-center justify-center overflow-hidden">
             <ShieldAlert className="text-black -rotate-45" size={20} />
          </div>
          <span className="font-scifi text-2xl font-black tracking-widest text-white">ARWEEN.PRO</span>
        </div>
        
        <div className="flex items-center space-x-8">
           <div className="flex space-x-1 border border-white/10 p-1 rounded-sm bg-white/5">
              <button onClick={() => setLang('en')} className={`px-4 py-1 text-[10px] font-black tracking-tighter transition-all ${lang === 'en' ? 'bg-white text-black' : 'text-white/40'}`}>ENG</button>
              <button onClick={() => setLang('th')} className={`px-4 py-1 text-[10px] font-black tracking-tighter transition-all ${lang === 'th' ? 'bg-white text-black' : 'text-white/40'}`}>THA</button>
           </div>
           <button onClick={onStart} className="font-scifi text-xs font-black text-white hover:text-[#00f2ff] transition-colors tracking-[0.2em] uppercase">{translations[lang].nav.access}</button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative z-10 w-full max-w-7xl flex flex-col items-center text-center pt-40 mb-40">
        <div className="mb-8 flex items-center space-x-4 bg-white/5 px-6 py-2 border border-white/10 backdrop-blur-md rounded-full">
           <div className="w-2 h-2 rounded-full bg-[#00f2ff] animate-ping"></div>
           <span className="text-[10px] font-black tracking-[0.4em] text-white uppercase">{t.status}</span>
        </div>

        <div className="relative mb-12">
           <h2 className="font-scifi text-4xl md:text-5xl font-black text-white/40 uppercase italic mb-4">{t.hero_title_1} {t.hero_title_2}</h2>
           <h1 className="font-scifi text-7xl md:text-[9rem] leading-none font-black tracking-tighter text-white uppercase italic glitch">
             ARWEEN
           </h1>
           <div className="text-4xl md:text-6xl font-light tracking-[-0.1em] text-[#00f2ff] uppercase font-scifi mt-4">
             {t.hero_title_4}
           </div>
        </div>

        <p className="max-w-2xl text-xl text-white/50 font-light leading-relaxed mb-16 tracking-tight">
          {t.hero_desc}
        </p>

        <button 
          onClick={onStart}
          className="group relative px-20 py-10 bg-white text-black font-scifi font-black text-2xl rounded-sm hover:scale-105 transition-all shadow-[0_0_50px_rgba(255,255,255,0.2)]"
        >
          <div className="absolute inset-0 border border-white group-hover:inset-[-10px] transition-all duration-300"></div>
          {t.init_btn}
        </button>
      </div>

      {/* Philosophy Section */}
      <div className="w-full max-w-6xl mb-40 relative z-10">
         <div className="hologram-panel p-12 md:p-20 rounded-sm border-l-8 border-[#00f2ff]">
            <div className="flex flex-col md:flex-row gap-16 items-center">
               <div className="flex-1">
                  <Zap className="text-[#00f2ff] mb-8" size={60} />
                  <h2 className="text-4xl font-scifi font-black text-white italic mb-8 uppercase leading-tight">{t.philosophy}</h2>
                  <p className="text-white/60 text-xl font-light leading-relaxed italic">{t.philosophy_desc}</p>
               </div>
               <div className="flex-1 grid grid-cols-2 gap-8">
                  <div className="p-8 bg-white/5 border border-white/5">
                     <span className="text-[10px] font-black text-white/20 uppercase tracking-widest block mb-4">Current Systems</span>
                     <span className="text-2xl font-scifi font-black text-[#ff0055]">2-3 DAYS</span>
                     <p className="text-[9px] text-white/30 uppercase mt-4">Reactive Alert</p>
                  </div>
                  <div className="p-8 bg-white/5 border border-[#00f2ff]/30">
                     <span className="text-[10px] font-black text-[#00f2ff] uppercase tracking-widest block mb-4">ARWEEN CORE</span>
                     <span className="text-2xl font-scifi font-black text-white">40 DAYS</span>
                     <p className="text-[9px] text-white/30 uppercase mt-4">Proactive Ready</p>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Module Hub Preview */}
      <div className="w-full max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 mb-20">
        {[
          { icon: Globe, label: "M1: MULTI-SOURCE", color: "border-[#00f2ff]", desc: t.m1_desc },
          { icon: Zap, label: "M2: PROACTIVE PERP", color: "border-[#bc13fe]", desc: t.m2_desc },
          { icon: ShieldCheck, label: "M3: TRUTH CHAIN", color: "border-[#ff0055]", desc: t.m3_desc }
        ].map((feat, i) => (
          <div key={i} className={`hologram-panel p-10 rounded-sm border-t-4 ${feat.color} group hover:translate-y-[-10px] transition-all duration-500`}>
             <feat.icon className="text-white mb-8 group-hover:scale-110 transition-transform" size={40} />
             <h3 className="font-scifi text-xl font-black text-white mb-4 tracking-widest italic">{feat.label}</h3>
             <p className="text-white/40 text-xs leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>

      <button 
          onClick={onStart}
          className="group relative px-20 py-10 bg-[#00f2ff] text-black font-scifi font-black text-2xl rounded-sm hover:scale-105 transition-all"
      >
        {translations[lang].nav.access}
      </button>

      <footer className="mt-40 w-full py-10 border-t border-white/5 flex flex-col items-center opacity-30">
        <span className="text-[9px] font-mono text-white tracking-[1em] uppercase">{translations[lang].common.footer_tag}</span>
      </footer>
    </div>
  );
};

export default LandingPage;
