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

const TABS = [
  { to: '/', label: 'Today', end: true },
  { to: '/leads', label: 'Leads' },
  { to: '/quotes', label: 'Quotes' },
  { to: '/renewals', label: 'Renewals' },
];

function ScrollTop() {
  const { pathname } = useLocation();
  const { setUi } = useStore();
  useEffect(() => { window.scrollTo(0, 0); setUi({ more: false, limit: 20 }); }, [pathname, setUi]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isCustomer = pathname.startsWith('/customer/');

  if (isCustomer) {
    return (
      <div className="app">
        <ScrollTop />
        <Routes>
          <Route path="/customer/:id" element={<CustomerQuote />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="app">
      <ScrollTop />
      <header className="topbar">
        <Link to="/" aria-label="Today"><img src="/renegade-logo.svg" alt="Renegade Insurance" /></Link>
        <span className="who">
          <Link to="/activity" className="proto-badge" title="Prototype for a case study. Nothing here is real.">Prototype · case study</Link>
          <span className="avatar" aria-label="Dave Miller, producer">DM</span>
        </span>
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav className="bottomnav" aria-label="Main">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => (isActive ? 'active' : '')}>{t.label}</NavLink>
        ))}
      </nav>
    </div>
  );
}
