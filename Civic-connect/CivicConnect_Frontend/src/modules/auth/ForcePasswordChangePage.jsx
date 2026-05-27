import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { forceChangePassword } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { Button, PageHeader } from '../../components/ui';
import { AlertTriangle, Lightbulb, Lock } from 'lucide-react';

export default function ForcePasswordChangePage() {
  const navigate = useNavigate();
  const { clearMustChangePassword } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await forceChangePassword(newPassword);
      clearMustChangePassword();
      toast.success('Password changed successfully!');
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        icon={<Lock size={22} />}
        title="Change Your Password"
        subtitle="A City Administrator has required you to set a new password before continuing."
      />
      <div className="card">
        <div className="card-title">
          <span className="icon icon-blue"><Lock size={22} /></span> Set a new password
        </div>

        {error && <div className="error-msg"><AlertTriangle size={16} className="inline-icon" /> {error}</div>}

        <div className="info-tip" style={{ width: '100%', marginBottom: 16 }}>
          <span className="tip-icon"><Lightbulb size={18} /></span>
          You can't access the rest of the app until you set a new password.
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
            />
          </div>
          <div className="form-group">
            <label>Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              required
            />
          </div>
          <div className="actions-row">
            <Button type="submit"  variant="primary" disabled={loading}>
              {loading ? 'Saving...' : 'Set New Password'}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
