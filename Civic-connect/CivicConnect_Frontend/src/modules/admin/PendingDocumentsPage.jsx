import React, { useState, useEffect } from 'react';
import { getPendingDocuments, verifyDocument, downloadDocument } from '../../services/api';
import { toast } from 'react-toastify';
import { CheckCircle2, Download, Eye, FileText, Hourglass } from 'lucide-react';import { Button } from '../../components/ui';


function PendingDocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [processing, setProcessing] = useState(false);
  const [viewingDoc, setViewingDoc] = useState(null);

  const fetchDocs = async () => {
    try {
      const res = await getPendingDocuments();
      setDocuments(res.data);
    } catch (err) {
      toast.error('Failed to load pending documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDocs(); }, []);

  const handleVerify = async (documentId) => {
    try {
      await verifyDocument(documentId, { verificationStatus: 'VERIFIED', remarks: '' });
      toast.success('Document verified!');
      fetchDocs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed.');
    }
  };

  const openRejectModal = (documentId) => {
    setModal({ documentId });
    setRemarks('');
  };

  const handleReject = async () => {
    if (!remarks.trim()) { toast.error('Remarks required for rejection.'); return; }
    setProcessing(true);
    try {
      await verifyDocument(modal.documentId, { verificationStatus: 'REJECTED', remarks });
      toast.success('Document rejected.');
      setModal(null);
      fetchDocs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rejection failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleViewDocument = async (documentId) => {
    try {
      const res = await downloadDocument(documentId);
      const blob = res.data;
      const url = URL.createObjectURL(blob);
      const type = blob.type;
      setViewingDoc({ url, type, documentId });
    } catch (err) {
      toast.error('Failed to load document.');
    }
  };

  const closeViewer = () => {
    if (viewingDoc) URL.revokeObjectURL(viewingDoc.url);
    setViewingDoc(null);
  };

  if (loading) return <div className="loading"><div className="spinner"></div><br/>Loading...</div>;

  return (
    <>
      {viewingDoc && (
        <div className="modal-overlay" onClick={closeViewer}>
          <div className="modal" style={{ maxWidth: 800, maxHeight: '90vh' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3><FileText size={16} className="inline-icon" /> Document #{viewingDoc.documentId}</h3>
              <Button  variant="secondary" size="small" onClick={closeViewer}>✕ Close</Button>
            </div>
            <div style={{ textAlign: 'center', maxHeight: '70vh', overflow: 'auto' }}>
              {viewingDoc.type.startsWith('image/') ? (
                <img src={viewingDoc.url} alt="Document" style={{ maxWidth: '100%', borderRadius: 8 }} />
              ) : viewingDoc.type === 'application/pdf' ? (
                <iframe src={viewingDoc.url} title="Document" style={{ width: '100%', height: '65vh', border: 'none', borderRadius: 8 }} />
              ) : (
                <div className="empty-state">
                  <p>Cannot preview this file type.</p>
                  <a href={viewingDoc.url} download className="btn btn-primary"><Download size={16} className="inline-icon" /> Download</a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-title"><span className="icon"><Hourglass size={16} className="inline-icon" /></span> Pending Documents ({documents.length})</div>

        {documents.length === 0 ? (
          <div className="empty-state">
            <div className="icon"><CheckCircle2 size={18} /></div>
            <h3>No pending documents</h3>
            <p>All documents have been reviewed.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Doc ID</th>
                  <th>Citizen ID</th>
                  <th>Type</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map(doc => (
                  <tr key={doc.documentId}>
                    <td>#{doc.documentId}</td>
                    <td>#{doc.citizenId}</td>
                    <td>{doc.docType}</td>
                    <td>{new Date(doc.uploadedDate).toLocaleDateString()}</td>
                    <td>
                      <Button  variant="secondary" size="small" style={{ marginRight: 6 }}
                        onClick={() => handleViewDocument(doc.documentId)}>
                        <Eye size={16} className="inline-icon" /> View
                      </Button>
                      <Button  variant="success" size="small" style={{ marginRight: 6 }}
                        onClick={() => handleVerify(doc.documentId)}>
                        ✓ Verify
                      </Button>
                      <Button  variant="danger" size="small"
                        onClick={() => openRejectModal(doc.documentId)}>
                        ✗ Reject
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Reject Document #{modal.documentId}</h3>
            <div className="form-group">
              <label>Reason for Rejection</label>
              <textarea value={remarks} onChange={e => setRemarks(e.target.value)}
                rows={3} placeholder="Enter rejection reason..." />
            </div>
            <div className="actions-row">
              <Button  variant="danger" onClick={handleReject} disabled={processing}>
                {processing ? 'Rejecting...' : 'Reject Document'}
              </Button>
              <Button  variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default PendingDocumentsPage;

