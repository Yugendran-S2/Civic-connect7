import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAuditRecord, getStaffByRole } from '../../services/api';
import { toast } from 'react-toastify';
import { Button, PageHeader } from '../../components/ui';
import { AlertTriangle, Hourglass, Lightbulb, Plus, Search } from 'lucide-react';

export default function CreateAuditPage() {
  const navigate = useNavigate();

  const [officerUserId, setOfficerUserId] = useState('');
  const [scope, setScope] = useState('');
  const [officers, setOfficers] = useState([]);
  const [loadingOfficers, setLoadingOfficers] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await getStaffByRole('SERVICE_OFFICER');
        const activeOnly = (res.data || []).filter(o => o.status === 'ACTIVE');
        setOfficers(activeOnly);
      } catch {
        setOfficers([]);
        toast.error('Could not load officer list.');
      } finally {
        setLoadingOfficers(false);
      }
    })();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        officerUserId: Number(officerUserId),
        scope,
      };
      const res = await createAuditRecord(payload);
      toast.success('Audit record created!');
      navigate(`/compliance/audits/${res.data.auditId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create audit.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader icon={<Plus size={22} />} title="Create Audit" subtitle="Start a new audit on an officer's work." />
      <div className="card">
        <div className="card-title"><span className="icon icon-green"><Search size={22} /></span> New Audit Record</div>
        {error && <div className="error-msg"><AlertTriangle size={16} className="inline-icon" /> {error}</div>}
        <div className="info-tip" style={{ width: '100%', marginBottom: 20 }}>
          <span className="tip-icon"><Lightbulb size={18} /></span>
          Audits follow the lifecycle: <strong>OPEN → IN_REVIEW → CLOSED</strong>. You can add findings during the review phase.
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Officer Being Audited</label>
            <select
              value={officerUserId}
              onChange={e => setOfficerUserId(e.target.value)}
              required
              disabled={loadingOfficers}
            >
              <option value="" disabled>
                {loadingOfficers ? 'Loading officers...' : '— Select an officer —'}
              </option>
              {officers.map(o => (
                <option key={o.userId} value={o.userId}>
                  #{o.userId} — {o.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Audit Scope</label>
            <textarea
              value={scope}
              onChange={e => setScope(e.target.value)}
              rows={4}
              placeholder='e.g. "Road maintenance requests in Jan 2026" or "All resolutions for water department"'
              required
            />
          </div>

          <div className="actions-row">
            <Button  variant="primary" disabled={loading}>{loading ? 'Creating...' : 'Create Audit'}</Button>
            <Button type="button"  variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
      </div>
    </>
  );
}
