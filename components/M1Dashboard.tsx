
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Activity, ShieldCheck, Zap, AlertCircle, MapPin, CheckCircle2, Globe, Radio, Share2, Search, ExternalLink, Loader2, TrendingUp, ChevronRight } from 'lucide-react';
import { HistoricalDataPoint } from '../types';
import { translations } from '../translations';
import { fetchLiveGroundingData, generateTacticalForecast } from '../services/geminiService';

const data: HistoricalDataPoint[] = [
  { year: 2010, floodRisk: 25, droughtRisk: 50 },
  { year: 2011, floodRisk: 95, droughtRisk: 5 },
  { year: 2012, floodRisk: 45, droughtRisk: 35 },
  { year: 2013, floodRisk: 55, droughtRisk: 30 },
  { year: 2014, floodRisk: 15, droughtRisk: 75 },
  { year: 2015, floodRisk: 30, droughtRisk: 40 },
  { year: 2016, floodRisk: 20, droughtRisk: 60 },
  { year: 2017, floodRisk: 50, droughtRisk: 30 },
  { year: 2018, floodRisk: 70, droughtRisk: 20 },
  { year: 2019, floodRisk: 40, droughtRisk: 40 },
  { year: 2020, floodRisk: 25, droughtRisk: 55 },
  { year: 2021, floodRisk: 35, droughtRisk: 45 },
  { year: 2022, floodRisk: 80, droughtRisk: 10 },
  { year: 2023, floodRisk: 60, droughtRisk: 25 },
  { year: 2024, floodRisk: 90, droughtRisk: 15 },
];

interface M1DashboardProps {
  readiness: number;
  lang: 'en' | 'th';
}

const M1Dashboard: React.FC<M1DashboardProps> = ({ readiness, lang }) => {
  const t = translations[lang].m1;
  const [activeMetric, setActiveMetric] = useState<'flood' | 'drought'>('flood');
  const [location, setLocation] = useState<string | null>(null);
  const [liveData, setLiveData] = useState<{text: string, sources: any[]} | null>(null);
  const [forecast, setForecast] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
      });
    }
  }, []);

  const handleLiveSearch = async () => {
    setIsSearching(true);
    try {
      const result = await fetchLiveGroundingData(activeMetric === 'flood' ? "flood risk Thailand 2025" : "drought alert Thailand 2025");
      setLiveData(result);
      const tactical = await generateTacticalForecast(activeMetric, result.text);
      setForecast(tactical);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-12 animate-fadeIn">
      {/* HUD Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[
          { label: t.risk_level, value: "PROACTIVE_ON", color: "text-[#00f2ff]", sub: "30-DAY_FORECAST", icon: Zap },
          { label: t.readiness, value: `${readiness}%`, color: "text-emerald-400", sub: "RESILIENCE_SYNC", icon: ShieldCheck },
          { label: t.local_node, value: location || t.detecting, color: "text-amber-400", sub: "GEOSPATIAL_FIX", icon: MapPin },
          { label: t.trust_seal, value: "VERIFIED", color: "text-[#bc13fe]", sub: "TRUTH_DECLARED", icon: CheckCircle2 }
        ].map((widget, i) => (
          <div key={i} className="hologram-panel p-8 rounded-sm relative group overflow-hidden border-b-2 border-white/5 hover:border-[#00f2ff] transition-all">
             <widget.icon className={`${widget.color} mb-4`} size={20} />
             <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest block mb-1">{widget.label}</span>
             <h3 className={`text-xl font-scifi font-black italic tracking-tighter truncate ${widget.color}`}>{widget.value}</h3>
             <span className="text-[8px] font-mono text-white/20 mt-3 block">{widget.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <div className="hologram-panel p-10 rounded-sm">
               <div className="flex flex-col md:flex-row justify-between items-start mb-12">
                  <div>
                     <h2 className="font-scifi text-2xl font-black text-white italic tracking-widest mb-2 flex items-center">
                        <Activity className="text-[#00f2ff] mr-4" /> {t.historical_title}
                     </h2>
                     <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Neural_Forecast_Engine_v.3.0 | 40-Day Resilience Model</p>
                  </div>
                  <div className="flex space-x-2 mt-6 md:mt-0">
                     <button onClick={() => setActiveMetric('flood')} className={`px-6 py-2 text-[9px] font-black tracking-[0.2em] border transition-all ${activeMetric === 'flood' ? 'bg-[#00f2ff] border-[#00f2ff] text-black shadow-[0_0_15px_rgba(0,242,255,0.4)]' : 'border-white/10 text-white/40'}`}>{t.flood_risk_btn}</button>
                     <button onClick={() => setActiveMetric('drought')} className={`px-6 py-2 text-[9px] font-black tracking-[0.2em] border transition-all ${activeMetric === 'drought' ? 'bg-[#bc13fe] border-[#bc13fe] text-black shadow-[0_0_15px_rgba(188,19,254,0.4)]' : 'border-white/10 text-white/40'}`}>{t.drought_risk_btn}</button>
                  </div>
               </div>

               <div className="h-[350px] w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                      <defs>
                        <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={activeMetric === 'flood' ? '#00f2ff' : '#bc13fe'} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={activeMetric === 'flood' ? '#00f2ff' : '#bc13fe'} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="1 5" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="year" stroke="rgba(255,255,255,0.2)" fontSize={10} axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#020205', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0', fontSize: '10px', color: '#fff' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey={activeMetric === 'flood' ? 'floodRisk' : 'droughtRisk'} 
                        stroke={activeMetric === 'flood' ? '#00f2ff' : '#bc13fe'} 
                        fillOpacity={1} 
                        fill="url(#colorMetric)" 
                        strokeWidth={2} 
                        animationDuration={1500}
                      />
                      <ReferenceLine y={80} stroke="#ff0055" strokeDasharray="3 3" label={{ position: 'right', value: 'ALERT_THRESHOLD', fill: '#ff0055', fontSize: 8 }} />
                    </AreaChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {forecast && (
              <div className="hologram-panel p-8 rounded-sm border-l-4 border-emerald-400 bg-emerald-400/5 animate-slideUp">
                  <div className="flex items-center space-x-4 mb-4">
                      <TrendingUp className="text-emerald-400" size={20} />
                      <h3 className="font-scifi text-sm font-black text-white uppercase tracking-widest">Tactical Resilience Forecast</h3>
                  </div>
                  <p className="text-md text-white/80 font-light leading-relaxed italic">"{forecast}"</p>
              </div>
            )}
        </div>

        <div className="space-y-8">
            <div className="hologram-panel p-8 rounded-sm">
                <h3 className="font-scifi text-sm font-black text-white mb-8 flex items-center uppercase tracking-widest">
                    <Globe className="text-[#00f2ff] mr-3" size={16} /> {t.multi_source}
                </h3>
                <div className="space-y-4">
                    {[
                        { name: t.sources.gistda, status: "SYNCED", icon: Radio, color: "text-[#00f2ff]" },
                        { name: t.sources.tmd, status: "VERIFIED", icon: Globe, color: "text-emerald-400" },
                        { name: t.sources.ddpm, status: "ACTIVE", icon: ShieldCheck, color: "text-amber-400" },
                        { name: t.sources.media, status: "MONITORING", icon: Share2, color: "text-[#bc13fe]" }
                    ].map((source, i) => (
                        <div key={i} className="bg-white/5 p-4 border border-white/5 flex items-center justify-between group hover:bg-white/10 transition-all cursor-default">
                            <div className="flex items-center">
                                <source.icon size={14} className={`${source.color} mr-3 group-hover:scale-110 transition-transform`} />
                                <span className="text-[10px] text-white/60 font-mono uppercase tracking-tighter">{source.name}</span>
                            </div>
                            <span className="text-[8px] font-black text-white/20 uppercase tracking-tighter">{source.status}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="hologram-panel p-8 rounded-sm border-l-4 border-[#00f2ff]">
                <h3 className="font-scifi text-[10px] font-black text-[#00f2ff] mb-6 flex items-center uppercase tracking-widest">
                    <Search className="mr-3" size={14} /> {t.live_grounding}
                </h3>
                
                {liveData ? (
                    <div className="space-y-4 animate-fadeIn">
                        <div className="max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                           <p className="text-[10px] text-white/60 leading-relaxed font-mono italic">"{liveData.text}"</p>
                        </div>
                        <div className="space-y-2 mt-4">
                            {liveData.sources.slice(0, 3).map((src, i) => (
                                <a key={i} href={src.uri} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-white/5 p-3 hover:bg-white/10 transition-all border border-white/5 group">
                                    <span className="text-[8px] text-white/40 uppercase truncate max-w-[180px]">{src.title}</span>
                                    <ExternalLink size={10} className="text-[#00f2ff] group-hover:translate-x-1 transition-transform" />
                                </a>
                            ))}
                        </div>
                        <button onClick={handleLiveSearch} className="w-full py-3 mt-4 text-[8px] font-black text-white/20 uppercase hover:text-white transition-all border border-white/5">Execute Refresh</button>
                    </div>
                ) : (
                    <button 
                        onClick={handleLiveSearch}
                        disabled={isSearching}
                        className="w-full py-12 bg-[#00f2ff]/5 border border-[#00f2ff]/20 text-[#00f2ff] font-black text-[10px] uppercase tracking-[0.3em] flex flex-col items-center justify-center hover:bg-[#00f2ff]/10 transition-all group"
                    >
                        {isSearching ? <Loader2 className="animate-spin mb-4" /> : <Search className="mb-4 group-hover:scale-110 transition-transform" size={24} />}
                        {t.fetch_btn}
                    </button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default M1Dashboard;
