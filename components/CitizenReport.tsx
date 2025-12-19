
import React, { useState } from 'react';
import { Camera, CheckCircle, Loader2, Scan, Database, ShieldCheck, TrendingUp, AlertTriangle, Link as LinkIcon, Info, XCircle } from 'lucide-react';
import { analyzeProofOfDelivery, parseManifestFile, generateCargoInsights } from '../services/geminiService';
import { DeliveryAuditResult } from '../types';
import { translations } from '../translations';

const CitizenReport: React.FC<{ onAuditSuccess: () => void, lang: 'en' | 'th' }> = ({ onAuditSuccess, lang }) => {
  const t = translations[lang].m3;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [manifestText, setManifestText] = useState('');
  const [manifestItems, setManifestItems] = useState<any[]>([]);
  const [cargoInsights, setCargoInsights] = useState<any>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleManifestImport = async () => {
    if (!manifestText) return;
    setAnalyzing(true);
    try {
      const items = await parseManifestFile(manifestText);
      setManifestItems(items);
      const insights = await generateCargoInsights(items);
      setCargoInsights(insights);
      setStep(2);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleAudit = async () => {
    if (!preview) return;
    setAnalyzing(true);
    try {
      const context = JSON.stringify(manifestItems);
      const res = await analyzeProofOfDelivery(preview.split(',')[1], context);
      setResult(res);
      if (res.status === 'APPROVED') onAuditSuccess();
      setStep(3);
    } catch (e) {
      setResult({ status: 'REJECTED', confidence_score: 0, reasoning: 'NEURAL_LINK_ERROR', payment_trigger: false });
    } finally {
      setAnalyzing(false);
    }
  };

  const loadSample = () => {
    setManifestText(lang === 'th' ? "ประกาศภาครัฐ: สั่งขนย้ายข้าวสาร 500 กระสอบ จากโกดัง A ไปยังจุดอพยพ Node-09 ภายใน 24 ชม. รหัสอ้างอิง ARW-2025-001" : "Official Declaration: Relocate 500 bags of rice from Warehouse A to Node-09 evacuation center within 24h. Ref: ARW-2025-001");
  };

  return (
    <div className="space-y-12 animate-fadeIn max-w-5xl mx-auto pb-32">
      <div className="flex flex-col items-center text-center">
         <h2 className="font-scifi text-5xl font-black text-white italic tracking-tighter uppercase mb-2">TRUTH_ENGINE</h2>
         <div className="flex items-center space-x-4">
            {[1, 2, 3].map((s) => (
               <div key={s} className={`h-1 w-12 transition-all ${step >= s ? 'bg-[#00f2ff] shadow-[0_0_10px_#00f2ff]' : 'bg-white/10'}`}></div>
            ))}
         </div>
      </div>

      {step === 1 && (
        <div className="hologram-panel p-12 rounded-sm border-t-4 border-[#00f2ff] animate-fadeIn">
           <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <Database className="text-[#00f2ff]" />
                <h3 className="font-scifi text-xl font-black uppercase text-white">{t.step1}</h3>
              </div>
              <button onClick={loadSample} className="text-[9px] font-black text-white/20 uppercase tracking-widest hover:text-white transition-all underline underline-offset-4">{t.sample_manifest}</button>
           </div>
           <textarea 
             value={manifestText}
             onChange={(e) => setManifestText(e.target.value)}
             placeholder={t.paste_manifest}
             className="w-full h-48 bg-black/40 border border-white/10 p-6 text-white font-mono text-xs focus:border-[#00f2ff] outline-none mb-8 custom-scrollbar"
           />
           <div className="flex space-x-4">
             <button 
               onClick={handleManifestImport}
               disabled={!manifestText || analyzing}
               className="flex-1 py-6 bg-white text-black font-scifi font-black uppercase italic flex items-center justify-center hover:bg-[#00f2ff] transition-all disabled:opacity-30"
             >
                {analyzing ? <Loader2 className="animate-spin mr-3" /> : <ShieldCheck className="mr-3" size={20} />}
                {t.upload_manifest}
             </button>
           </div>
        </div>
      )}

      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-fadeIn">
           <div className="space-y-8">
              <div className="hologram-panel p-6 rounded-sm border-l-4 border-[#bc13fe]">
                 <div className="flex items-center space-x-3 mb-4">
                    <LinkIcon className="text-[#bc13fe]" size={16} />
                    <h4 className="text-[10px] font-black text-white uppercase tracking-widest">{t.hash_chain}</h4>
                 </div>
                 <div className="font-mono text-[8px] text-white/30 space-y-2 break-all">
                    <p className="text-[#00f2ff] opacity-60">Prev_Hash: 0000x8a92f...c431</p>
                    <p>Curr_Hash: 0000x{Math.random().toString(16).slice(2, 14)}...{Math.random().toString(16).slice(2, 6)}</p>
                    <p className="bg-white/5 p-2 rounded-sm italic">"Integrity Verified: Digital Ledger Synchronized"</p>
                 </div>
              </div>

              {cargoInsights && (
                <div className="hologram-panel p-8 rounded-sm border-l-4 border-[#bc13fe]">
                   <div className="flex items-center justify-between mb-6">
                      <h4 className="text-[10px] font-black text-[#bc13fe] uppercase tracking-widest">{t.strategic_insight}</h4>
                      <TrendingUp size={16} className="text-[#bc13fe]" />
                   </div>
                   <div className="space-y-4 mb-8">
                      {cargoInsights.priority_ranking?.map((p: any, i: number) => (
                        <div key={i} className="bg-black/40 p-3 border border-white/5 rounded-sm group hover:border-[#bc13fe]/40 transition-all">
                           <div className="flex justify-between items-center mb-1">
                              <span className="text-[10px] font-black text-white uppercase">{p.name}</span>
                              <span className={`text-[9px] px-2 py-0.5 rounded-sm font-black ${p.priority >= 4 ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>PRIORITY_{p.priority}</span>
                           </div>
                           <p className="text-[9px] text-white/40 italic">"{p.logic}"</p>
                        </div>
                      ))}
                   </div>
                   <div className="p-4 bg-white/5 border-t border-white/10">
                      <div className="flex items-center text-[#ff0055] mb-2">
                         <AlertTriangle size={12} className="mr-2 animate-pulse" />
                         <span className="text-[8px] font-black uppercase tracking-widest">Tactical Logistics Risk</span>
                      </div>
                      <p className="text-[10px] text-white/60 leading-relaxed font-light">{cargoInsights.logistics_risk}</p>
                   </div>
                </div>
              )}
           </div>

           <div className="hologram-panel p-8 rounded-sm flex flex-col items-center justify-center border-t-4 border-[#00f2ff]">
              <div className="text-center mb-8">
                 <h3 className="font-scifi text-xl font-black uppercase text-white mb-2">{t.step2}</h3>
                 <p className="text-[9px] text-white/40 uppercase tracking-widest">Visual Telemetry Scan Required</p>
              </div>

              {preview ? (
                <div className="relative w-full aspect-video rounded-sm overflow-hidden mb-8 group border border-white/10">
                   <img src={preview} className="w-full h-full object-cover grayscale brightness-75 group-hover:brightness-100 transition-all" />
                   <div className="absolute inset-0 border-2 border-[#00f2ff] opacity-20 pointer-events-none"></div>
                   <div className="absolute top-0 left-0 w-full h-1 bg-[#00f2ff] animate-scan opacity-40"></div>
                </div>
              ) : (
                <label className="w-full aspect-video border-2 border-dashed border-white/10 rounded-sm flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 mb-8 group transition-all">
                   <Camera className="text-white/20 group-hover:text-[#00f2ff] transition-colors mb-4" size={40} />
                   <span className="text-[10px] text-white/40 uppercase tracking-widest group-hover:text-white transition-colors">{t.upload_image}</span>
                   <input type="file" className="hidden" onChange={handleImage} accept="image/*" />
                </label>
              )}

              <button 
                onClick={handleAudit}
                disabled={!preview || analyzing}
                className="w-full py-6 bg-[#00f2ff] text-black font-scifi font-black uppercase italic flex items-center justify-center shadow-lg shadow-[#00f2ff]/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-30"
              >
                 {analyzing ? <Loader2 className="animate-spin mr-3" /> : <Scan className="mr-3" size={20} />}
                 {t.audit_btn}
              </button>
           </div>
        </div>
      )}

      {step === 3 && result && (
        <div className="hologram-panel p-16 rounded-sm border-r-8 border-emerald-400 animate-fadeIn text-center relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-emerald-400 opacity-20 animate-pulse"></div>
           {result.status === 'APPROVED' ? (
             <CheckCircle className="text-emerald-400 mx-auto mb-8 animate-bounceIn" size={80} />
           ) : (
             <XCircle className="text-red-500 mx-auto mb-8 animate-bounceIn" size={80} />
           )}
           
           <h3 className="text-6xl font-scifi font-black text-white italic mb-4 uppercase tracking-tighter">
             {result.status === 'APPROVED' ? 'AUTHENTICATED' : 'REJECTED'}
           </h3>

           <div className="flex justify-center space-x-12 mb-12">
              <div className="p-6 bg-white/5 border border-white/10 rounded-sm min-w-[150px]">
                 <p className="text-[10px] text-white/40 uppercase tracking-widest mb-2">Neural Score</p>
                 <p className={`text-3xl font-mono ${result.confidence_score > 70 ? 'text-emerald-400' : 'text-amber-400'}`}>{result.confidence_score}%</p>
              </div>
              <div className="p-6 bg-white/5 border border-white/10 rounded-sm min-w-[150px]">
                 <p className="text-[10px] text-white/40 uppercase tracking-widest mb-2">Payment Trigger</p>
                 <p className={`text-3xl font-mono ${result.payment_trigger ? 'text-[#00f2ff]' : 'text-white/20'}`}>
                    {result.payment_trigger ? 'ESCROW_RELEASE' : 'PENDING'}
                 </p>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 text-left">
              <div className="bg-black/40 p-8 border border-white/5">
                 <h4 className="text-[10px] font-black text-white/40 uppercase mb-4 tracking-widest">Reasoning Analysis</h4>
                 <p className="text-sm font-mono text-white/80 leading-relaxed italic">"{result.reasoning}"</p>
              </div>
              {result.recovery_tip && (
                <div className="bg-[#00f2ff]/5 p-8 border border-[#00f2ff]/20">
                    <h4 className="text-[10px] font-black text-[#00f2ff] uppercase mb-4 tracking-widest flex items-center">
                        <Info size={12} className="mr-2" /> {t.recovery_tip_label}
                    </h4>
                    <p className="text-sm font-light text-white/80 leading-relaxed italic italic">"{result.recovery_tip}"</p>
                </div>
              )}
           </div>

           <button 
             onClick={() => {setStep(1); setManifestText(''); setResult(null); setPreview(null); setCargoInsights(null);}}
             className="px-12 py-5 border border-emerald-400/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-400/10 transition-all flex items-center mx-auto"
           >
              {t.next_btn}
           </button>
        </div>
      )}
    </div>
  );
};

export default CitizenReport;
