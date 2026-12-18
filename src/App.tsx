import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { PricingPage } from './pages/PricingPage';
import { ToolLandingPage } from './pages/ToolLandingPage';
import { LoginPage } from './pages/LoginPage';
import { StudioPage } from './pages/StudioPage';
import { PromotionsPage } from './pages/PromotionsPage';
import { LegalPage } from './pages/LegalPage';

const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const hideChrome = pathname === '/login';

  return (
    <div className="min-h-screen flex flex-col bg-[#05070d] text-white">
      <ScrollManager />
      {!hideChrome && <Navbar />}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/background-swap" element={<ToolLandingPage slug="background-swap" />} />
          <Route path="/bike-swap" element={<ToolLandingPage slug="bike-swap" />} />
          <Route path="/character-swap" element={<ToolLandingPage slug="character-swap" />} />
          <Route path="/promotions" element={<PromotionsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/app/:tool" element={<StudioPage />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/refunds" element={<LegalPage type="refunds" />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>
      {!hideChrome && <Footer />}
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
