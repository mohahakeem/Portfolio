import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  Activity,
  Award,
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Sparkles,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { resourceDefinitions } from '../utils/resources.js';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../services/api.js';

const navItems = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile & contact', icon: UserRound },
  { to: '/admin/skills', label: 'Skills', icon: Sparkles },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/experience', label: 'Experience', icon: BriefcaseBusiness },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/acknowledgements', label: 'Acknowledgements', icon: Activity },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/settings', label: 'Website settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  async function handleLogout() {
    try {
      await logout();
      navigate('/admin/login');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }
  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${menuOpen ? ' admin-sidebar-open' : ''}`}>
        <div className="admin-brand">
          <span className="brand-icon">P</span>
          <span>
            Portfolio<span className="admin-brand-sub">CONTENT STUDIO</span>
          </span>
        </div>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="admin-nav">
          {navItems
            .filter(
              (item) =>
                item.to === '/admin/dashboard' ||
                resourceDefinitions[item.to.split('/').pop()] ||
                item.to === '/admin/messages',
            )
            .map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
                >
                  <Icon size={17} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
        </nav>
        <div className="sidebar-account">
          <div className="account-avatar">{admin?.name?.slice(0, 1)?.toUpperCase() || 'A'}</div>
          <div className="account-copy">
            <strong>{admin?.name || 'Administrator'}</strong>
            <span>Administrator</span>
          </div>
          <button className="icon-button" onClick={handleLogout} aria-label="Sign out">
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      {menuOpen && (
        <button className="sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />
      )}
      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
          <span>Content management</span>
          <a className="view-site-link" href="/" target="_blank" rel="noreferrer">
            <FileText size={16} /> View website ↗
          </a>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
