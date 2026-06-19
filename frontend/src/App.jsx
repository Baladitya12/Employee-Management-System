import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import Directory from './components/Directory';
import OrgChart from './components/OrgChart';
import Scheduler from './components/Scheduler';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside style={styles.sidebar}>
        <div style={styles.logoContainer}>
          <div style={styles.logoIcon}>E</div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>EMS</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 600, letterSpacing: '1px' }}>ENTERPRISE</span>
          </div>
        </div>

        <nav style={styles.nav}>
          <button 
            style={{...styles.navItem, ...(activeTab === 'dashboard' ? styles.navItemActive : {})}}
            onClick={() => setActiveTab('dashboard')}
          >
            <svg style={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
            Dashboard
          </button>
          <button 
            style={{...styles.navItem, ...(activeTab === 'directory' ? styles.navItemActive : {})}}
            onClick={() => setActiveTab('directory')}
          >
            <svg style={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Directory
          </button>
          <button 
            style={{...styles.navItem, ...(activeTab === 'org-chart' ? styles.navItemActive : {})}}
            onClick={() => setActiveTab('org-chart')}
          >
            <svg style={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 9h-2a2 2 0 0 0-2 2v10"/><circle cx="21" cy="5" r="2"/></svg>
            Organization
          </button>
          <button 
            style={{...styles.navItem, ...(activeTab === 'scheduler' ? styles.navItemActive : {})}}
            onClick={() => setActiveTab('scheduler')}
          >
            <svg style={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            Scheduler
          </button>
        </nav>

        <div style={styles.footerInfo}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tech Division Portal</p>
          <p style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)' }}>v1.0.0-Beta</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header style={styles.header}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px' }}>
              Management Suite
            </span>
            <h1 style={{ margin: '4px 0 0 0' }}>
              {activeTab === 'dashboard' && 'Operations Dashboard'}
              {activeTab === 'directory' && 'Employee Directory'}
              {activeTab === 'org-chart' && 'Corporate Org Tree'}
              {activeTab === 'scheduler' && 'Shift scheduling'}
            </h1>
          </div>
          <div style={styles.profileBadge}>
            <div style={styles.profileAvatar}>A</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Admin Portal</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Superuser</div>
            </div>
          </div>
        </header>

        <div className="fade-in">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'directory' && <Directory />}
          {activeTab === 'org-chart' && <OrgChart />}
          {activeTab === 'scheduler' && <Scheduler />}
        </div>
      </main>
    </div>
  );
}

const styles = {
  sidebar: {
    width: '260px',
    background: 'var(--bg-secondary)',
    borderRight: '1px solid var(--border-glass)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    height: '100vh',
    position: 'sticky',
    top: 0,
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '40px',
    paddingLeft: '8px',
  },
  logoIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-cyan))',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '1.4rem',
    boxShadow: '0 4px 12px rgba(0, 240, 255, 0.2)',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flexGrow: 1,
  },
  navItem: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    padding: '12px 16px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    textAlign: 'left',
    transition: 'all 0.2s ease',
  },
  navItemActive: {
    background: 'hsla(180, 100%, 50%, 0.1)',
    color: 'var(--accent-cyan)',
    borderLeft: '3px solid var(--accent-cyan)',
    paddingLeft: '13px',
  },
  icon: {
    width: '18px',
    height: '18px',
  },
  footerInfo: {
    padding: '16px 8px 0 8px',
    borderTop: '1px solid var(--border-glass)',
    textAlign: 'center',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    borderBottom: '1px solid var(--border-glass)',
    paddingBottom: '20px',
  },
  profileBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: 'var(--bg-secondary)',
    padding: '8px 16px 8px 12px',
    borderRadius: '30px',
    border: '1px solid var(--border-glass)',
  },
  profileAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'var(--accent-purple)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontWeight: 'bold',
    fontSize: '0.9rem',
  }
};

export default App;
