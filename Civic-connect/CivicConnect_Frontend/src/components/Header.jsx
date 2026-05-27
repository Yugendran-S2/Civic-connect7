import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUnreadCount } from '../services/api';
import { BarChart3, Bell, Briefcase, ChevronDown, ClipboardList, DoorOpen, FileText, Home, Landmark, LayoutDashboard, MessageSquare, Plus, Search, Shield, Trophy, User, Users, Wrench } from 'lucide-react';import { Button } from './ui';


function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'active' : '';

  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!user) return;
    const fetchCount = () => getUnreadCount(user.userId).then(r => setUnread(r.data)).catch(() => {});
    fetchCount();
    const id = setInterval(fetchCount, 30000);
    return () => clearInterval(id);
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <header className="gov-header">
      <TopStrip />
      <div className="gov-tricolour" aria-hidden="true" />
      <div className="gov-header__main">
        <div className="gov-header__left">
          {user && <HamburgerMenu user={user} isActive={isActive} />}
          <Brand />
        </div>

        <nav className="gov-nav" aria-label="Primary">
          {!user ? (
            <GuestNav isActive={isActive} />
          ) : (
            <>
              <NotifBell count={unread} isActive={isActive} />
              <ProfileMenu user={user} onLogout={handleLogout} />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function TopStrip() {
  return (
    <div className="gov-header__top">
      <div className="gov-header__top-left">
        <span>Government of India</span>
        <span style={{ opacity: 0.6 }}>|</span>
        <span>Ministry of Housing &amp; Urban Affairs</span>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <Link to="/" className="gov-brand" aria-label="CivicConnect home">
      <div className="gov-brand__emblem" aria-hidden="true"><Landmark size={18} /></div>
      <div>
        <div className="gov-brand__name">CivicConnect</div>
        <div className="gov-brand__tag">Citizen Services Portal</div>
      </div>
    </Link>
  );
}

function GuestNav({ isActive }) {
  return (
    <>
      <Link to="/"      className={isActive('/')}>Home</Link>
      <Link to="/about" className={isActive('/about')}>About</Link>
      <Link to="/login" className="btn-cta">Login / Register</Link>
    </>
  );
}

function NotifBell({ count, isActive }) {
  return (
    <Link to="/notifications" className={`gov-bell ${isActive('/notifications')}`} aria-label="Notifications" title="Notifications">
      <Bell size={20} />
      {count > 0 && <span className="gov-bell__count">{count > 9 ? '9+' : count}</span>}
    </Link>
  );
}

function HamburgerMenu({ user, isActive }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const links = roleLinks(user.role);

  return (
    <div className="gov-hamburger" ref={wrapperRef}>
      <button
        className="gov-hamburger__btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open navigation menu"
        onClick={() => setOpen(v => !v)}
      >
        <span className="gov-hamburger__icon" aria-hidden="true">
          <span></span><span></span><span></span>
        </span>
      </button>

      {open && (
        <div className="gov-hamburger__menu" role="menu">
          <div className="gov-hamburger__heading">{user.role.replace(/_/g, ' ')} MENU</div>
          {links.map(({ to, label, icon }) => (
            <Link
              key={to}
              to={to}
              role="menuitem"
              onClick={() => setOpen(false)}
              className={`gov-hamburger__item ${isActive(to)}`}
            >
              <span className="gov-hamburger__item-icon" aria-hidden="true">{icon}</span>
              {label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function roleLinks(role) {
  const ICON_SIZE = 18;
  switch (role) {
    case 'CITIZEN':
      return [
        { to: '/service-requests', label: 'My Requests',   icon: <ClipboardList size={ICON_SIZE} /> },
        { to: '/documents',        label: 'Documents',     icon: <FileText size={ICON_SIZE} /> },
        { to: '/feedback',         label: 'Feedback',      icon: <MessageSquare size={ICON_SIZE} /> },
      ];

    case 'SERVICE_OFFICER':
      return [
        { to: '/officer/dashboard',        label: 'Assignments',  icon: <Briefcase size={ICON_SIZE} /> },
        { to: '/resolutions',              label: 'Resolutions',  icon: <Wrench size={ICON_SIZE} /> },
        { to: '/leaderboard',              label: 'Leaderboard',  icon: <Trophy size={ICON_SIZE} /> },
      ];

    case 'DEPARTMENT_HEAD':
      return [
        { to: '/admin/service-requests',   label: 'Requests',     icon: <ClipboardList size={ICON_SIZE} /> },
        { to: '/reports',                  label: 'Reports',      icon: <BarChart3 size={ICON_SIZE} /> },
      ];

    case 'COMPLIANCE_OFFICER':
      return [
        { to: '/compliance',              label: 'Dashboard',  icon: <Shield size={ICON_SIZE} /> },
        { to: '/compliance/records/new',  label: 'New Check',  icon: <Plus size={ICON_SIZE} /> },
        { to: '/compliance/audits/new',   label: 'New Audit',  icon: <Search size={ICON_SIZE} /> },
        { to: '/reports',                 label: 'Reports',    icon: <BarChart3 size={ICON_SIZE} /> },
      ];

    default:
      return [
        { to: '/admin',                    label: 'Dashboard',     icon: <LayoutDashboard size={ICON_SIZE} /> },
        { to: '/admin/pending-documents',  label: 'Documents',     icon: <FileText size={ICON_SIZE} /> },
        { to: '/admin/service-requests',   label: 'Requests',      icon: <ClipboardList size={ICON_SIZE} /> },
        { to: '/admin/staff',              label: 'Staff',         icon: <Users size={ICON_SIZE} /> },
        { to: '/compliance',               label: 'Compliance',    icon: <Shield size={ICON_SIZE} /> },
        { to: '/compliance/records/new',   label: 'New Check',     icon: <Plus size={ICON_SIZE} /> },
        { to: '/compliance/audits/new',    label: 'New Audit',     icon: <Search size={ICON_SIZE} /> },
        { to: '/leaderboard',              label: 'Leaderboard',   icon: <Trophy size={ICON_SIZE} /> },
        { to: '/reports',                  label: 'Reports',       icon: <BarChart3 size={ICON_SIZE} /> },
      ];
  }
}

function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false); setConfirmingLogout(false);
      }
    };
    const onEsc = (e) => { if (e.key === 'Escape') { setOpen(false); setConfirmingLogout(false); } };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const initial = user.name?.charAt(0)?.toUpperCase() || '?';

  const roleHome =
      user.role === 'CITY_ADMINISTRATOR'  ? '/admin'
    : user.role === 'SERVICE_OFFICER'     ? '/officer/dashboard'
    : user.role === 'DEPARTMENT_HEAD'     ? '/reports'
    : user.role === 'COMPLIANCE_OFFICER'  ? '/compliance'
    : user.role === 'CITIZEN'             ? '/service-requests'
    : '/profile';

  return (
    <div className="gov-profile" ref={wrapperRef}>
      <button
        className="gov-profile__chip"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
      >
        <span className="gov-user__avatar">{initial}</span>
        <span className="gov-profile__chip-name">{user.name}</span>
        <span className="gov-profile__chip-caret" aria-hidden="true"><ChevronDown size={16} className="inline-icon" /></span>
      </button>

      {open && (
        <div className="gov-profile__menu" role="menu">
          <Link
            to={roleHome}
            className="gov-profile__item"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <span className="gov-profile__item-icon"><Home size={18} /></span>
            Home
          </Link>
          <Link
            to="/profile"
            className="gov-profile__item"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <span className="gov-profile__item-icon"><User size={18} /></span>
            Profile
          </Link>
          {user.role === 'CITIZEN' && (
            <Link
              to="/help"
              className="gov-profile__item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <span className="gov-profile__item-icon" style={{ color: '#dc2626', display: 'inline-flex', alignItems: 'center' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </span>
              Help
            </Link>
          )}
          <div className="gov-profile__divider" />

          {!confirmingLogout ? (
            <button
              className="gov-profile__item gov-profile__item--danger"
              role="menuitem"
              onClick={() => setConfirmingLogout(true)}
            >
              <span className="gov-profile__item-icon"><DoorOpen size={18} /></span>
              Logout
            </button>
          ) : (
            <div className="gov-profile__confirm">
              <div className="gov-profile__confirm-text">Are you sure you want to logout?</div>
              <div className="gov-profile__confirm-actions">
                <Button  variant="outline" size="small" onClick={() => setConfirmingLogout(false)}>
                  Cancel
                </Button>
                <Button  variant="danger" size="small" onClick={() => { setOpen(false); onLogout(); }}>
                  Yes, logout
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Header;
