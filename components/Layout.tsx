
import React from 'react';
import { Activity, FileText, PackageCheck, ShieldCheck, LogOut, ChevronLeft, Hexagon, Map } from 'lucide-react';
import { translations } from '../translations';
import NeuralAssistant from './NeuralAssistant';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  verifiedCount: number;
  lang: 'en' | 'th';
  setLang: (l: 'en' | 'th') => void;
  onBack?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, verifiedCount, lang, setLang, onBack }) => {
  const t = translations[lang];

  const NavItem = ({ id, icon: Icon, label }: { id: string; icon: any; label: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`relative px-8 py-3 flex flex-col items-center transition-all group ${
        activeTab === id ? 'text-white' : 'text-white/30 hover:text-white'
      }`}
    >
      <Icon size={18} className={`mb-1 transition-transform group-hover:scale-110 ${activeTab === id ? 'text-[#00f2ff]' : ''}`} />
      <span className="text-[8px] font-black uppercase tracking-[0.2em] font-scifi">{label}</span>
      {activeTab === id && (
        <div className="absolute bottom-0 w-8 h-1 bg-[#00f2ff] shadow-[0_0_15px_#00f2ff]"></div>
      )}
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <header className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-7xl">
        <div className="hologram-panel rounded-sm h-20 px-8 flex items-center justify-between border border-white/10 backdrop-blur-3xl shadow-2xl">
          <div className="flex items-center space-x-6">
            <button onClick={onBack} className="flex items-center group">
               <Hexagon className="text-white group-hover:rotate-90 transition-transform duration-500" size={32} />
               <span className="font-scifi text-xl font-black text-white ml-3 tracking-tighter">ARWEEN</span>
            </button>
            <div className="h-10 w-px bg-white/10 mx-4"></div>
            <nav className="flex items-center space-x-2">
              <NavItem id="dashboard" icon={Activity} label={t.nav.dashboard} />
              <NavItem id="perp" icon={FileText} label={t.nav.perp} />
              <NavItem id="report" icon={PackageCheck} label={t.nav.report} />
              <NavItem id="nodes" icon={Map} label={t.nav.nodes} />
            </nav>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex items-center bg-black/40 px-6 py-2 border border-white/5 rounded-sm">
                <ShieldCheck className="text-[#00f2ff] mr-3" size={16} />
                <div className="flex flex-col">
                   <span className="text-[7px] font-black text-white/40 uppercase tracking-widest">VERIFIED_LOGS</span>
                   <span className="text-sm font-mono font-bold text-white">{verifiedCount.toString().padStart(3, '0')}</span>
                </div>
            </div>
            
            <div className="flex space-x-2">
               <button onClick={() => setLang(lang === 'en' ? 'th' : 'en')} className="w-10 h-10 flex items-center justify-center font-black text-[9px] border border-white/10 hover:bg-white/10 transition-all uppercase">{lang}</button>
               <button onClick={onBack} className="w-10 h-10 flex items-center justify-center text-white/30 hover:text-red-500 transition-all"><LogOut size={18}/></button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow pt-40 pb-20 px-6 max-w-7xl mx-auto w-full">
         <div className="mb-12 flex items-center justify-between font-mono text-[9px] text-white/30 uppercase tracking-[0.5em]">
            <div className="flex items-center">
               <span className="text-[#00f2ff]">CORE_SYSTEM</span>
               <ChevronLeft className="mx-4 rotate-180" size={12} />
               <span>{activeTab}</span>
               <ChevronLeft className="mx-4 rotate-180" size={12} />
               <span className="text-white/60">NODE_09_ALPHA</span>
            </div>
            <div className="flex items-center">
               <span className="animate-pulse mr-2">●</span> ENCRYPTION_ACTIVE: AES_256
            </div>
         </div>
         {children}
      </main>

      <NeuralAssistant lang={lang} />

      <footer className="py-20 text-center opacity-30">
        <p className="text-[8px] font-mono tracking-[1em] uppercase">{t.common.footer_tag}</p>
      </footer>
    </div>
  );
};

export default Layout;
