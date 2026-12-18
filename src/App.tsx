import { useEffect } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './store';
import Today from './screens/Today';
import LeadList from './screens/LeadList';
import LeadDetail from './screens/LeadDetail';
import QuoteList from './screens/QuoteList';
import QuoteDetail from './screens/QuoteDetail';
import RenewalList from './screens/RenewalList';
import RenewalDetail from './screens/RenewalDetail';
import AppetiteInbox from './screens/AppetiteInbox';
import ActivityLog from './screens/ActivityLog';
import CustomerQuote from './screens/CustomerQuote';
import HelpPage from './screens/HelpPage';
import { ConfirmSheet, ToastBar } from './components/Overlays';
import { Icon, type IconName } from './components/ui';

const TABS: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Today', icon: 'home', end: true },
  { to: '/leads', label: 'Leads', icon: 'leads' },
  { to: '/quotes', label: 'Quotes', icon: 'quotes' },
  { to: '/renewals', label: 'Renewals', icon: 'renew' },
];

function ScrollTop() {
  const { pathname } = useLocation();
  const { setUi, closeConfirm } = useStore();
  useEffect(() => { window.scrollTo(0, 0); setUi({ limit: 20 }); closeConfirm(); }, [pathname, setUi, closeConfirm]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isCustomer = pathname.startsWith('/customer/');

  if (isCustomer) {
    return (
      <div className="app">
        <ScrollTop />
        <div className="proto-strip">Prototype · case study · nothing here is real</div>
        <Routes><Route path="/customer/:id" element={<CustomerQuote />} /></Routes>
      </div>
    );
  }

  return (
    <div className="app">
      <ScrollTop />
      <div className="proto-strip">Prototype · case study · nothing here is real</div>
      <header className="topbar">
        <Link to="/" aria-label="Renegade Insurance, go to Today"><img src="/renegade-logo.svg" alt="Renegade Insurance" /></Link>
        <Link to="/help" className="help-btn"><Icon name="help" />Help</Link>
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/leads" element={<LeadList />} />
          <Route path="/leads/:id" element={<LeadDetail />} />
          <Route path="/quotes" element={<QuoteList />} />
          <Route path="/quotes/:id" element={<QuoteDetail />} />
          <Route path="/renewals" element={<RenewalList />} />
          <Route path="/renewals/:id" element={<RenewalDetail />} />
          <Route path="/appetite" element={<AppetiteInbox />} />
          <Route path="/activity" element={<ActivityLog />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav className="bottomnav" aria-label="Main">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name={t.icon} size={26} />{t.label}
          </NavLink>
        ))}
      </nav>
      <ToastBar />
      <ConfirmSheet />
    </div>
  );
}
