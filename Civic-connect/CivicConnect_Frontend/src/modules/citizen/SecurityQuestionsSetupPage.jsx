import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSecurityQuestions, setupSecurityAnswers } from '../../services/api';
import { toast } from 'react-toastify';
import { Button, PageHeader } from '../../components/ui';
import { AlertTriangle, Lightbulb, Lock } from 'lucide-react';

export default function SecurityQuestionsSetupPage() {
  const navigate = useNavigate();

  const [questionPool, setQuestionPool] = useState([]);
  const [loadingPool, setLoadingPool] = useState(true);

  const [q1, setQ1] = useState('');
  const [a1, setA1] = useState('');
  const [q2, setQ2] = useState('');
  const [a2, setA2] = useState('');
  const [q3, setQ3] = useState('');
  const [a3, setA3] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await getSecurityQuestions();
        setQuestionPool(res.data || []);
      } catch {
        toast.error('Could not load security questions.');
      } finally {
        setLoadingPool(false);
      }
    })();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!q1 || !q2 || !q3) {
      setError('Please select all three questions.');
      return;
    }
    if (q1 === q2 || q1 === q3 || q2 === q3) {
      setError('Please pick three different questions.');
      return;
    }
    if (!a1.trim() || !a2.trim() || !a3.trim()) {
      setError('Please answer all three questions.');
      return;
    }

    setSaving(true);
    try {
      await setupSecurityAnswers({
        question1: q1, answer1: a1,
        question2: q2, answer2: a2,
        question3: q3, answer3: a3,
      });
      toast.success('Security questions saved!');
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save security questions.');
    } finally {
      setSaving(false);
    }
  };

  const optionsFor = (current, ...takenByOthers) =>
    questionPool.filter(q => q === current || !takenByOthers.includes(q));

  return (
    <>
      <PageHeader
        icon={<Lock size={22} />}
        title="Security Questions"
        subtitle="Pick three questions and give answers. You'll use these if you ever forget your password."
      />
      <div className="card">
        <div className="card-title">
          <span className="icon icon-blue"><Lock size={22} /></span> Set up your security questions
        </div>

        {error && <div className="error-msg"><AlertTriangle size={16} className="inline-icon" /> {error}</div>}

        {loadingPool ? (
          <p>Loading questions...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Question 1</label>
              <select value={q1} onChange={e => setQ1(e.target.value)} required>
                <option value="" disabled>— Select a question —</option>
                {optionsFor(q1, q2, q3).map(q => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Answer 1</label>
              <input type="text" value={a1} onChange={e => setA1(e.target.value)} required />
            </div>

            <div className="form-group">
              <label>Question 2</label>
              <select value={q2} onChange={e => setQ2(e.target.value)} required>
                <option value="" disabled>— Select a question —</option>
                {optionsFor(q2, q1, q3).map(q => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Answer 2</label>
              <input type="text" value={a2} onChange={e => setA2(e.target.value)} required />
            </div>

            <div className="form-group">
              <label>Question 3</label>
              <select value={q3} onChange={e => setQ3(e.target.value)} required>
                <option value="" disabled>— Select a question —</option>
                {optionsFor(q3, q1, q2).map(q => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Answer 3</label>
              <input type="text" value={a3} onChange={e => setA3(e.target.value)} required />
            </div>

            <div className="info-tip" style={{ width: '100%', marginTop: 12 }}>
              <span className="tip-icon"><Lightbulb size={18} /></span>
              Answers are matched case-insensitively. Pick things you'll remember exactly.
            </div>

            <div className="actions-row">
              <Button type="submit"  variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Security Questions'}
              </Button>
              <Button type="button"  variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
