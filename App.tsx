
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import M1Dashboard from './components/M1Dashboard';
import M2Perp from './components/M2Perp';
import CitizenReport from './components/CitizenReport';
import LandingPage from './components/LandingPage';
import M4SafeNodes from './components/M4SafeNodes';

const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Persistence for language
  const [lang, setLangState] = useState<'en' | 'th'>(() => {
    const saved = localStorage.getItem('arween_lang');
    return (saved === 'en' || saved === 'th') ? saved : 'en';
  });

  const setLang = (newLang: 'en' | 'th') => {
    setLangState(newLang);
    localStorage.setItem('arween_lang', newLang);
  };
  
  const [verifiedAudits, setVerifiedAudits] = useState<number>(() => {
    return Number(localStorage.getItem('arween_audits') || 0);
  });
  
  const [networkReadiness, setNetworkReadiness] = useState<number>(() => {
    return Number(localStorage.getItem('arween_readiness') || 35);
  });

  useEffect(() => {
    localStorage.setItem('arween_audits', verifiedAudits.toString());
  }, [verifiedAudits]);

  useEffect(() => {
    localStorage.setItem('arween_readiness', networkReadiness.toString());
  }, [networkReadiness]);

  const handleAuditSuccess = () => {
    setVerifiedAudits(prev => prev + 1);
  };

  const handleReadinessUpdate = (score: number) => {
    setNetworkReadiness(score);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <M1Dashboard readiness={networkReadiness} lang={lang} />;
      case 'perp':
        return <M2Perp onUpdateReadiness={handleReadinessUpdate} lang={lang} />;
      case 'report':
        return <CitizenReport onAuditSuccess={handleAuditSuccess} lang={lang} />;
      case 'nodes':
        return <M4SafeNodes lang={lang} />;
      default:
        return <M1Dashboard readiness={networkReadiness} lang={lang} />;
    }
  };

  if (!hasStarted) {
    return <LandingPage onStart={() => setHasStarted(true)} lang={lang} setLang={setLang} />;
  }

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      verifiedCount={verifiedAudits} 
      lang={lang} 
      setLang={setLang}
      onBack={() => setHasStarted(false)}
    >
      <div className="animate-fadeIn">
        {renderContent()}
      </div>
    </Layout>
  );
};

export default App;
