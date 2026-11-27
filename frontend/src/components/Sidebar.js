import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, Package, Info, Settings,
  LogOut, BookOpen, User, ChevronLeft, ChevronRight,
  TrendingUp, Brain, Globe
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/Sidebar.css';

const Sidebar = ({ activeTab, setActiveTab, collapsed, setCollapsed }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const menuGroups = [
    {
      label: 'Main',
      items: [
        { id: 'dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
        { id: 'sales', icon: <ShoppingCart size={18} />, label: 'Quick Bill', badge: 'Popular' },
        { id: 'inventory', icon: <Package size={18} />, label: 'Inventory' },
        { id: 'customers', icon: <User size={18} />, label: 'Customers', badge: 'New' },
      ]
    },
    {
      label: 'Intelligence',
      items: [
        { id: 'lending', icon: <BookOpen size={18} />, label: 'Khata Book' },
        { id: 'insights', icon: <Brain size={18} />, label: 'AI Insights' },
        { id: 'margins', icon: <TrendingUp size={18} />, label: 'Profits' },
        { id: 'settings', icon: <Settings size={18} />, label: 'Settings' },
        { id: 'about', icon: <Info size={18} />, label: 'About' },
      ]
    }
  ];

  return (
    <div className={`sidebar glass-heavy ${collapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Header (click to visit Landing Page) */}
      <div
        className="sidebar-header"
        onClick={() => navigate('/landing')}
        title="Go to Landing Page"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') navigate('/landing');
        }}
        style={{ cursor: 'pointer' }}
      >
        <div className="brand-logo">
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
            <path d="M7 7H25L7 25H25" stroke="url(#lg)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="16" r="2.6" fill="white">
              <animate attributeName="opacity" values="0.45;1;0.45" dur="2s" repeatCount="indefinite" />
            </circle>
            <defs>
              <linearGradient id="lg" x1="7" y1="7" x2="25" y2="25" gradientUnits="userSpaceOnUse">
                <stop stopColor="#a855f7" />
                <stop offset="1" stopColor="#f43f5e" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        {!collapsed && <span className="brand-name-premium">Zenith Copilot</span>}
      </div>

      {/* Collapse Toggle */}
      <button className="sidebar-toggle" onClick={() => setCollapsed(c => !c)} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {/* Nav */}
      <nav className="sidebar-nav">
        {menuGroups.map(group => (
          <div key={group.label} className="nav-group">
            {!collapsed && <div className="nav-section-label">{group.label}</div>}
            {group.items.map(item => (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
                title={collapsed ? item.label : undefined}
              >
                <div className="item-icon">{item.icon}</div>
                {!collapsed && <span className="item-label">{item.label}</span>}
                {!collapsed && item.badge && (
                  <span className={`item-badge ${item.id === 'customers' ? 'alt' : ''}`}>{item.badge}</span>
                )}
                {collapsed && item.badge && <span className="collapsed-dot" />}
              </button>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <button className="nav-item" onClick={() => navigate('/landing')} title={collapsed ? 'Landing Page' : undefined}>
          <div className="item-icon"><Globe size={18} /></div>
          {!collapsed && <span className="item-label">Landing Page</span>}
        </button>
        <button className="nav-item logout" onClick={logout} title={collapsed ? 'Logout' : undefined}>
          <div className="item-icon"><LogOut size={18} /></div>
          {!collapsed && <span className="item-label">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
