
import React, { useState, useEffect } from 'react';
import { Map as MapIcon, ShieldCheck, MapPin, Navigation, Info, Loader2, Warehouse, School, Building2, Home, CheckCircle } from 'lucide-react';
import { translations } from '../translations';

interface SafeNode {
  id: string;
  name: string;
  type: 'warehouse' | 'school' | 'temple' | 'government';
  capacity: string;
  supplies: 'HIGH' | 'MODERATE' | 'CRITICAL';
  distance: string;
  elevation: string;
  coords: { x: string, y: string };
  verified: boolean;
  description: string;
}

const M4SafeNodes: React.FC<{ lang: 'en' | 'th' }> = ({ lang }) => {
  const t = translations[lang].m4;
  const [scanning, setScanning] = useState(false);
  const [nodesFound, setNodesFound] = useState(false);
  const [selectedNode, setSelectedNode] = useState<SafeNode | null>(null);
  const [routing, setRouting] = useState(false);
  const [routeActive, setRouteActive] = useState(false);

  const mockNodes: SafeNode[] = [
    {
      id: 'node-01',
      name: lang === 'th' ? 'หอประชุมนิลุบล (อาคารสูง)' : 'Nilubol High-Rise Hub',
      type: 'school',
      capacity: '85%',
      supplies: 'HIGH',
      distance: '0.8KM',
      elevation: '+18M',
      coords: { x: '25%', y: '30%' },
      verified: true,
      description: lang === 'th' ? 'รองรับผู้อพยพได้ 500 คน มีระบบสำรองไฟและน้ำดื่ม' : 'Capacity 500 people. Backup power and water filtration active.'
    },
    {
      id: 'node-02',
      name: lang === 'th' ? 'วัดดวงดี (เขตพื้นที่สูง)' : 'Wat Duang Dee (Elevated Zone)',
      type: 'warehouse',
      capacity: '40%',
      supplies: 'HIGH',
      distance: '1.5KM',
      elevation: '+25M',
      coords: { x: '65%', y: '20%' },
      verified: true,
      description: lang === 'th' ? 'จุดพักพิงและเก็บรักษาพืชผลทางการเกษตร' : 'Evacuation point and agricultural asset storage center.'
    },
    {
      id: 'node-03',
      name: lang === 'th' ? 'สนามกีฬาจังหวัด (โหนด 09)' : 'Provincial Stadium (Node 09)',
      type: 'government',
      capacity: '20%',
      supplies: 'MODERATE',
      distance: '2.4KM',
      elevation: '+10M',
      coords: { x: '45%', y: '60%' },
      verified: true,
      description: lang === 'th' ? 'ศูนย์ประสานงานหลักและคลังสินค้าอุปโภคบริโภค' : 'Main coordination center and essential goods warehouse.'
    },
    {
      id: 'node-04',
      name: lang === 'th' ? 'โรงเรียนบ้านหนองวัว (โหนดปลอดภัย)' : 'Nong Wua School (Safe Node)',
      type: 'school',
      capacity: '95%',
      supplies: 'CRITICAL',
      distance: '3.1KM',
      elevation: '+5M',
      coords: { x: '15%', y: '75%' },
      verified: false,
      description: lang === 'th' ? 'จุดพักพิงชั่วคราว อยู่ระหว่างการเติมทรัพยากร' : 'Temporary shelter. Resupply in progress.'
    }
  ];

  const handleScan = () => {
    setScanning(true);
    setSelectedNode(null);
    setNodesFound(false);
    setRouteActive(false);
    setTimeout(() => {
      setScanning(false);
      setNodesFound(true);
      setSelectedNode(mockNodes[0]); 
    }, 2000);
  };

  const startNavigation = () => {
    setRouting(true);
    setTimeout(() => {
        setRouting(false);
        setRouteActive(true);
    }, 1500);
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'warehouse': return <Warehouse size={18} />;
      case 'school': return <School size={18} />;
      case 'government': return <Building2 size={18} />;
      default: return <Home size={18} />;
    }
  };

  return (
    <div className="space-y-12 animate-fadeIn">
      {/* Tactical Header */}
      <div className="hologram-panel p-12 rounded-sm border-white/5 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-[#00f2ff]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-4 mb-4">
              <MapIcon className="text-[#00f2ff]" size={32} />
              <h2 className="text-4xl font-scifi font-black text-white tracking-tighter uppercase italic">{t.title}</h2>
            </div>
            <p className="text-lg text-white/40 font-light leading-relaxed">{t.desc}</p>
          </div>
          <button 
            onClick={handleScan}
            disabled={scanning}
            className="group relative px-10 py-5 bg-[#bc13fe] text-white font-scifi font-black text-sm uppercase italic hover:scale-105 transition-all shadow-lg shadow-[#bc13fe]/20 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
            {scanning ? <Loader2 className="animate-spin" /> : t.find_nodes}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
         {/* Interactive Map Area */}
         <div className="lg:col-span-2 hologram-panel rounded-sm relative aspect-video bg-[#020205] overflow-hidden flex items-center justify-center border border-white/10 group">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
            <div className="absolute inset-0 border border-white/5 pointer-events-none"></div>
            
            {nodesFound ? (
                <div className="relative w-full h-full">
                    {/* Interactive Pins */}
                    {mockNodes.map((node) => (
                      <button
                        key={node.id}
                        onClick={() => { setSelectedNode(node); setRouteActive(false); }}
                        style={{ top: node.coords.y, left: node.coords.x }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 group/pin z-20 ${
                          selectedNode?.id === node.id ? 'scale-150' : 'hover:scale-125'
                        }`}
                      >
                        <div className={`relative p-2 rounded-full border-2 transition-all ${
                          selectedNode?.id === node.id 
                            ? 'bg-[#00f2ff] border-white shadow-[0_0_20px_#00f2ff]' 
                            : 'bg-black/80 border-[#00f2ff]/40 hover:border-[#00f2ff]'
                        }`}>
                          <div className={selectedNode?.id === node.id ? 'text-black' : 'text-[#00f2ff]'}>
                            {getNodeIcon(node.type)}
                          </div>
                        </div>
                      </button>
                    ))}

                    {/* Path to Selected Node Simulation */}
                    {selectedNode && (
                       <svg className="absolute inset-0 w-full h-full pointer-events-none">
                          <line x1="50%" y1="50%" x2={selectedNode.coords.x} y2={selectedNode.coords.y} 
                                stroke="#00f2ff" strokeWidth={routeActive ? "4" : "1"} 
                                strokeDasharray={routeActive ? "0" : "5,5"} 
                                className={`transition-all duration-1000 ${routeActive ? 'opacity-100' : 'opacity-20'}`} />
                          <circle cx="50%" cy="50%" r="6" fill="#00f2ff" className="animate-pulse shadow-[0_0_10px_#00f2ff]" />
                       </svg>
                    )}

                    <div className="absolute bottom-8 left-8 flex items-center space-x-4 bg-black/80 p-4 border border-white/5 backdrop-blur-md">
                        <div className={`w-3 h-3 rounded-full ${routeActive ? 'bg-emerald-400 animate-pulse' : 'bg-white/20'}`}></div>
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">
                            {routeActive ? 'TACTICAL_ROUTE_ACTIVE' : t.route_status}
                        </span>
                    </div>
                </div>
            ) : (
                <div className="text-center">
                    <Loader2 className={`mx-auto mb-4 text-white/5 ${scanning ? 'animate-spin' : ''}`} size={64} />
                    <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.5em]">{scanning ? 'ACCESSING_SATELLITE_FEED' : t.map_placeholder}</p>
                </div>
            )}
         </div>

         {/* Detailed Node Information */}
         <div className="space-y-8">
            <div className={`hologram-panel p-8 rounded-sm transition-all duration-500 ${selectedNode ? 'border-l-4 border-[#00f2ff]' : 'opacity-50'}`}>
                <h3 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-6 flex items-center">
                    <Navigation size={14} className="mr-2 text-[#00f2ff]" /> {t.nearest_node}
                </h3>
                
                {selectedNode ? (
                    <div className="space-y-6 animate-fadeIn">
                        <div className="flex items-start justify-between">
                            <div>
                                <h4 className="font-scifi text-2xl font-black text-white italic mb-1 uppercase tracking-tighter">{selectedNode.name}</h4>
                                <div className="flex items-center space-x-2">
                                    <span className="text-[9px] text-white/40 uppercase font-mono tracking-widest">{selectedNode.type}</span>
                                    {selectedNode.verified && (
                                        <div className="flex items-center space-x-1">
                                            <ShieldCheck className="text-emerald-400" size={12} />
                                            <span className="text-[8px] font-black text-emerald-400 uppercase">{t.verified}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <p className="text-xs text-white/60 leading-relaxed font-light">
                           {selectedNode.description}
                        </p>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-black/40 border border-white/5">
                                <span className="text-[8px] text-white/20 uppercase block mb-1">{t.capacity}</span>
                                <span className="text-lg font-black text-white">{selectedNode.capacity}</span>
                            </div>
                            <div className="p-4 bg-black/40 border border-white/5">
                                <span className="text-[8px] text-white/20 uppercase block mb-1">{t.supplies}</span>
                                <span className={`text-lg font-black ${
                                    selectedNode.supplies === 'HIGH' ? 'text-emerald-400' : 
                                    selectedNode.supplies === 'MODERATE' ? 'text-amber-400' : 'text-red-500'
                                }`}>{selectedNode.supplies}</span>
                            </div>
                        </div>

                        <button 
                          onClick={startNavigation}
                          disabled={routing || routeActive}
                          className={`group relative w-full py-5 font-scifi font-black text-[10px] uppercase italic overflow-hidden transition-all ${routeActive ? 'bg-emerald-500 text-white' : 'bg-white text-black'}`}
                        >
                           <div className="absolute inset-0 bg-black translate-y-full group-hover:translate-y-0 transition-transform"></div>
                           <span className="relative z-10 group-hover:text-white transition-colors">
                               {routing ? <Loader2 className="animate-spin mx-auto" /> : (routeActive ? <CheckCircle className="mx-auto" /> : t.navigation_btn)}
                           </span>
                        </button>
                    </div>
                ) : (
                    <div className="py-20 text-center flex flex-col items-center">
                       <MapPin className="text-white/10 mb-4" size={48} />
                       <p className="text-[9px] text-white/20 italic uppercase tracking-widest">Awaiting Spatial Analysis...</p>
                    </div>
                )}
            </div>

            <div className="hologram-panel p-8 rounded-sm bg-amber-500/5 border border-amber-500/20 group hover:bg-amber-500/10 transition-colors">
                <div className="flex items-center space-x-3 mb-4">
                    <Info className="text-amber-500 animate-pulse" size={18} />
                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Resilience Intelligence</span>
                </div>
                <p className="text-xs text-white/60 leading-relaxed italic font-light">
                    {lang === 'th' 
                      ? '"ตรวจสอบพิกัดความสูง (Elevation) ของโหนดก่อนตัดสินใจขนย้ายทรัพย์สิน โหนดนิลุบล (+18M) คือตัวเลือกที่เหมาะสมที่สุดสำหรับน้ำท่วมฉับพลัน"'
                      : '"Verify node elevation (+18M) before staging assets. Nilubol Hub is currently the optimal choice for immediate flash-flood protection."'}
                </p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default M4SafeNodes;
