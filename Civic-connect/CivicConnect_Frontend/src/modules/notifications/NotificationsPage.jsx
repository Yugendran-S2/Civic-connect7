import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getNotifications, getUnreadNotifications, getNotificationsByCategory, markNotificationAsRead, dismissNotification } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { Button, PageHeader, StatCard } from '../../components/ui';
import { Bell, CheckCircle2, Circle, ClipboardList, Trash2 } from 'lucide-react';

const catBadge = (c) => (
  <span className={`badge ${c === 'REQUEST' ? 'badge-submitted' : c === 'RESOLUTION' ? 'badge-in_progress' : c === 'FEEDBACK' ? 'badge-assigned' : c === 'COMPLIANCE' ? 'badge-pending' : 'badge-resolved'}`}>
    {c}
  </span>
);

const categories = ['ALL', 'REQUEST', 'RESOLUTION', 'FEEDBACK', 'COMPLIANCE', 'REPORT'];

const getAllowedCategories = (role) => {
  const normalizedRole = role?.toUpperCase().replace(/\s+/g, '_');
  switch (normalizedRole) {
    case 'CITIZEN':
      return ['ALL', 'REQUEST', 'FEEDBACK', 'RESOLUTION'];
    case 'SERVICE_OFFICER':
      return ['ALL', 'REQUEST', 'FEEDBACK', 'RESOLUTION', 'COMPLIANCE'];
    case 'COMPLIANCE_OFFICER':
      return ['ALL', 'REQUEST', 'RESOLUTION', 'COMPLIANCE'];
    case 'DEPARTMENT_HEAD':
      return ['ALL', 'REQUEST', 'RESOLUTION', 'FEEDBACK', 'COMPLIANCE', 'REPORT'];
    case 'CITY_ADMINISTRATOR':
      return ['ALL', 'REQUEST', 'RESOLUTION', 'FEEDBACK', 'COMPLIANCE', 'REPORT'];
    default:
      return ['ALL', 'REQUEST', 'RESOLUTION', 'FEEDBACK', 'COMPLIANCE', 'REPORT'];
  }
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [showFilter, setShowFilter] = useState('ALL_STATUS');

  const allowedCategories = useMemo(() => getAllowedCategories(user?.role), [user?.role]);

  const fetchNotifications = useCallback(async () => {
    try {
      let res;
      if (filter === 'ALL') {
        if (showFilter === 'UNREAD') {
          res = await getUnreadNotifications(user.userId);
        } else {
          res = await getNotifications(user.userId);
        }
      } else {
        res = await getNotificationsByCategory(user.userId, filter);
      }
      let data = res.data;
      if (showFilter === 'READ') data = data.filter(n => n.status === 'READ');
      if (showFilter === 'UNREAD' && filter !== 'ALL') data = data.filter(n => n.status === 'UNREAD');
      data = data.filter(n => n.status !== 'DISMISSED');
      const allowedCats = allowedCategories.slice(1);
      data = data.filter(n => allowedCats.includes(n.category));
      setNotifications(data);
    } catch {
      toast.error('Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [user.userId, filter, showFilter, allowedCategories]);

  useEffect(() => { setLoading(true); fetchNotifications(); }, [fetchNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications(prev => prev.map(n => n.notificationId === id ? { ...n, status: 'READ' } : n));
      toast.success('Marked as read');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleDismiss = async (id) => {
    try {
      await dismissNotification(id);
      setNotifications(prev => prev.filter(n => n.notificationId !== id));
      toast.success('Dismissed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => n.status === 'UNREAD');
    for (const n of unread) {
      try { await markNotificationAsRead(n.notificationId); } catch {}
    }
    setNotifications(prev => prev.map(n => n.status === 'UNREAD' ? { ...n, status: 'READ' } : n));
    toast.success(`${unread.length} notifications marked as read`);
  };

  const unreadCount = notifications.filter(n => n.status === 'UNREAD').length;

  if (loading) return <div className="loading"><div className="spinner"></div><br />Loading...</div>;

  return (
    <>
      <PageHeader icon={<Bell size={22} />} title="Notifications" subtitle="Stay updated with all activities across CivicConnect services." />

      <div className="stats-row">
        <StatCard icon={<Bell size={22} />} label="Total"  value={notifications.length} variant="primary" />
        <StatCard icon={<Circle size={22} fill="currentColor" />} label="Unread" value={unreadCount}           variant="danger"  />
      </div>

      <div className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {allowedCategories.map(c => (
              <button key={c} className={`btn btn-small ${filter === c ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(c)}>
                {c === 'ALL' ? 'All' : c}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
          {['ALL_STATUS', 'UNREAD', 'READ'].map(s => (
            <button key={s} className={`btn btn-small ${showFilter === s ? 'btn-secondary' : 'btn-outline'}`}
              onClick={() => setShowFilter(s)} style={{ fontSize: '.75rem' }}>
              {s === 'ALL_STATUS' ? 'All' : s === 'UNREAD' ? 'Unread' : 'Read'}
            </button>
          ))}
        </div>

        {unreadCount > 0 && (
          <div style={{ marginBottom: 16 }}>
            <Button  variant="success" size="small" onClick={handleMarkAllRead}><CheckCircle2 size={16} className="inline-icon" /> Mark All as Read ({unreadCount})</Button>
          </div>
        )}

        {notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Bell size={56} /></div>
            <h3>No notifications</h3>
            <p>You're all caught up! Notifications from all services will appear here.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {notifications.map(n => (
              <div key={n.notificationId} style={{
                display: 'flex', alignItems: 'flex-start', gap: 16, padding: '18px 20px',
                background: n.status === 'UNREAD' ? '#eff6ff' : n.status === 'DISMISSED' ? 'var(--gray-50)' : 'var(--white)',
                borderRadius: 'var(--radius-sm)', border: `1px solid ${n.status === 'UNREAD' ? '#bfdbfe' : 'var(--gray-100)'}`,
                opacity: n.status === 'DISMISSED' ? 0.6 : 1, transition: 'var(--transition)',
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.3rem', flexShrink: 0,
                  background: n.status === 'UNREAD' ? '#dbeafe' : 'var(--gray-100)',
                }}><Bell size={18} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    {catBadge(n.category)}
                    {n.status === 'UNREAD' && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6', flexShrink: 0 }}></span>}
                    <span style={{ fontSize: '.8rem', color: 'var(--gray-400)', marginLeft: 'auto', flexShrink: 0 }}>
                      {new Date(n.createdDate).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ fontSize: '.92rem', color: 'var(--gray-700)', lineHeight: 1.5, margin: 0 }}>{n.message}</p>
                  {n.requestId && (
                    <span style={{ fontSize: '.8rem', color: 'var(--gray-400)', marginTop: 4, display: 'inline-block' }}>
                      <ClipboardList size={16} className="inline-icon" /> Request #{n.requestId}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  {n.status === 'UNREAD' && (
                    <Button  variant="secondary" size="small" onClick={() => handleMarkRead(n.notificationId)} title="Mark as read"><CheckCircle2 size={16} /></Button>
                  )}
                  {n.status !== 'DISMISSED' && (
                    <Button  variant="outline" size="small" onClick={() => handleDismiss(n.notificationId)} title="Dismiss" style={{ padding: '6px 10px' }}><Trash2 size={16} /></Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

