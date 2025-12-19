
import React, { useState, useEffect } from 'react';
import { generatePerpAdvice } from '../services/geminiService';
import { PerpItem } from '../types';
import { CheckSquare, Loader2, ShieldCheck, MapPin, Save, Check, Target, Clock, ChevronRight, Calendar } from 'lucide-react';
import { translations } from '../translations';

interface M2PerpProps {
  onUpdateReadiness: (score: number) => void;
  lang: 'en' | 'th';
}

const M2Perp: React.FC<M2PerpProps> = ({ onUpdateReadiness, lang }) => {
  const t = translations[lang].m2;
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [plan, setPlan] = useState<PerpItem[]>([]);
  const [activeScenarioKey, setActiveScenarioKey] = useState<'flood' | 'drought' | 'wildfire' | 'earthquake'>('flood');

  useEffect(() => {
    const savedPlan = localStorage.getItem(`arween_plan_${activeScenarioKey}_${lang}`);
    if (savedPlan) {
      const parsed = JSON.parse(savedPlan);
      setPlan(parsed);
      updateScore(parsed);
    } else {
      loadPlan(activeScenarioKey);
    }
  }, [lang, activeScenarioKey]);

  const loadPlan = async (key: typeof activeScenarioKey) => {
    setLoading(true);
    setSaved(false);
    setActiveScenarioKey(key);
    try {
      const scenarioName = t.scenarios[key];
      const advice = await generatePerpAdvice(scenarioName, lang);
      const items: PerpItem[] = advice.map((item, index) => ({
        id: `p-${index}-${Date.now()}`,
        day: item.day,
        action: item.action,
        category: item.category as any,
        completed: false
      }));
      const sorted = items.sort((a, b) => b.day - a.day);
      setPlan(sorted);
      localStorage.setItem(`arween_plan_${key}_${lang}`, JSON.stringify(sorted));
      updateScore(sorted);
    } catch (error) {
      console.error("Failed to load PERP", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (id: string) => {
    const newPlan = plan.map(item => item.id === id ? { ...item, completed: !item.completed } : item);
    setPlan(newPlan);
    localStorage.setItem(`arween_plan_${activeScenarioKey}_${lang}`, JSON.stringify(newPlan));
    updateScore(newPlan);
  };

  const updateScore = (currentPlan: PerpItem[]) => {
      if (currentPlan.length === 0) return;
      const completed = currentPlan.filter(p => p.completed).length;
      onUpdateReadiness(Math.round((completed / currentPlan.length) * 100));
  };

  const handleSync = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
    }, 1500);
  };

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Tactical Header */}
      <div className="hologram-panel p-12 rounded-sm border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#bc13fe]/5 blur-[100px] pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-4 mb-4">
              <Target className="text-[#00f2ff]" size={32} />
              <h2 className="text-4xl font-scifi font-black text-white tracking-tighter uppercase italic">{t.title}</h2>
            </div>
            <p className="text-lg text-white/40 font-light leading-relaxed">{t.desc}</p>
          </div>
          <div className="flex flex-wrap gap-3">
              {(['flood', 'drought', 'wildfire', 'earthquake'] as const).map((key) => (
                  <button 
                      key={key}
                      onClick={() => setActiveScenarioKey(key)}
                      className={`px-8 py-3 rounded-sm text-[11px] font-black uppercase tracking-widest border transition-all ${activeScenarioKey === key ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'border-white/10 text-white/40 hover:text-white hover:border-white/20'}`}
                  >{t.scenarios[key]}</button>
              ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-8">
            <div className="hologram-panel p-8 rounded-sm">
                <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] mb-6 flex items-center">
                  <ShieldCheck size={14} className="mr-2 text-[#00f2ff]" /> {t.status}
                </h3>
                <div className="p-6 bg-black/40 border border-white/5 rounded-sm">
                    <span className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] block mb-2">{t.active_sim}</span>
                    <span className="text-xl font-black text-white flex items-center tracking-tight uppercase italic font-scifi">
                        {t.scenarios[activeScenarioKey]}
                    </span>
                </div>
                
                <div className="mt-8 flex flex-col items-center justify-center p-12 border-2 border-dashed border-white/5 rounded-sm relative group">
                    <div className="absolute inset-0 bg-[#00f2ff]/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="text-6xl font-scifi font-black text-[#00f2ff] tracking-tighter mb-2">
                        {Math.round((plan.filter(p => p.completed).length / (plan.length || 1)) * 100)}%
                    </div>
                    <div className="text-[10px] text-white/30 font-black uppercase tracking-[0.3em]">PROACTIVE READINESS</div>
                </div>

                <button 
                    onClick={handleSync}
                    disabled={saving || saved || plan.length === 0}
                    className={`w-full mt-8 py-5 border font-black uppercase tracking-widest text-xs flex items-center justify-center transition-all ${saved ? 'border-emerald-500 text-emerald-500' : 'border-[#00f2ff]/30 text-[#00f2ff] hover:bg-[#00f2ff]/10'}`}
                >
                    {saving ? <Loader2 className="animate-spin mr-3" /> : (saved ? <Check className="mr-3" /> : <Calendar className="mr-3" size={16} />)}
                    {saved ? t.saved : t.calendar_sync}
                </button>
                <button onClick={() => loadPlan(activeScenarioKey)} className="w-full mt-4 text-[9px] text-white/20 uppercase tracking-widest hover:text-white transition-all underline underline-offset-4">Reset Neural Plan</button>
            </div>
            
            <div className="hologram-panel p-8 rounded-sm flex items-center space-x-6 border-l-4 border-amber-400">
                <Clock className="text-amber-400" size={24} />
                <div>
                   <span className="text-[10px] font-black text-white/40 uppercase tracking-widest block mb-1">PROACTIVE WINDOW</span>
                   <span className="text-xl font-black text-white italic uppercase tracking-tight font-scifi">D-MINUS 40 DAYS</span>
                </div>
            </div>
        </div>

        <div className="lg:col-span-8">
          <div className="hologram-panel rounded-sm overflow-hidden flex flex-col min-h-[600px]">
            <div className="p-8 bg-white/5 border-b border-white/10 flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <CheckSquare size={18} className="text-[#00f2ff]" />
                <h3 className="font-black text-xl text-white uppercase tracking-tighter italic font-scifi">
                  {t.plan_title}
                </h3>
              </div>
              {loading && <Loader2 className="animate-spin text-[#00f2ff]" size={20}/>}
            </div>
            
            <div className="divide-y divide-white/5 flex-grow overflow-y-auto max-h-[700px] custom-scrollbar">
              {plan.map((item) => {
                const isMilestone = item.day === 40 || item.day === 20 || item.day === 7;
                return (
                  <button 
                      key={item.id} 
                      onClick={() => toggleItem(item.id)}
                      className={`w-full text-left p-8 flex items-start space-x-6 transition-all hover:bg-white/5 group ${item.completed ? 'bg-emerald-500/5' : 'bg-transparent'} ${isMilestone ? 'border-l-4 border-[#bc13fe]' : ''}`}
                  >
                    <div className="mt-1.5 flex-shrink-0">
                        {item.completed ? (
                            <div className="w-8 h-8 rounded-sm bg-emerald-500 flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.4)]">
                               <Check size={18} className="text-white" strokeWidth={4} />
                            </div>
                        ) : (
                            <div className="w-8 h-8 rounded-sm border-2 border-white/10 flex items-center justify-center group-hover:border-[#00f2ff] transition-colors">
                               <div className="w-2 h-2 rounded-full bg-transparent group-hover:bg-[#00f2ff]"></div>
                            </div>
                        )}
                    </div>
                    <div className="flex-grow">
                        <div className="flex items-center justify-between mb-2">
                            <span className={`text-[11px] font-black uppercase tracking-[0.2em] ${isMilestone ? 'text-[#bc13fe]' : 'text-[#00f2ff]'}`}>D - {item.day}</span>
                            <span className="text-[9px] font-black text-white/20 bg-black/40 px-3 py-1 rounded-sm border border-white/5 uppercase tracking-widest">
                                {t.categories[item.category as keyof typeof t.categories] || item.category}
                            </span>
                        </div>
                        <div className={`text-lg font-medium transition-all ${item.completed ? 'line-through italic text-white/20' : 'text-white/80'}`}>
                          {item.action}
                        </div>
                    </div>
                    <ChevronRight size={16} className="mt-2 text-white/10 group-hover:text-white transition-colors" />
                  </button>
                )
              })}
              {plan.length === 0 && !loading && (
                  <div className="flex flex-col items-center justify-center h-[500px] text-white/20 uppercase tracking-[0.5em] text-[10px]">
                      Awaiting Strategy Synthesis...
                  </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default M2Perp;
