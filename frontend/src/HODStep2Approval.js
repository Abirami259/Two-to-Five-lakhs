import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

function HODStep2Approval({ onProceedToStep3 }) {
  const location = useLocation();
  const { amountRange } = location.state || {};

  const [requests, setRequests] = useState([]);
  const [approvalStatus, setApprovalStatus] = useState({});
  const [proceededRequests, setProceededRequests] = useState(new Set()); // Track proceeded purchaseIds
  const [message, setMessage] = useState('');

  useEffect(() => {
    let url = 'http://localhost:5000/api/hod/step2requests';
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(`Network response was not ok: ${res.statusText}`);
        return res.json();
      })
      .then(data => {
        setRequests(data);
        const initialApproval = {};
        data.forEach(r => {
          initialApproval[r.purchaseId] = r.approvalStatus || 'pending';
        });
        setApprovalStatus(initialApproval);
      })
      .catch(err => {
        console.error('Error loading Step 2 requests', err);
        setMessage('Failed to load Step 2 requests. Please try again later.');
      });
  }, [amountRange]);

  const handleApprove = async (purchaseId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/hod/step2approval/${purchaseId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved', approvedBy: 'HOD' }) // You can replace 'HOD' with a dynamic user
      });

      if (!response.ok) {
        throw new Error('Failed to approve request on server.');
      }
      const data = await response.json();
      setApprovalStatus(prev => ({ ...prev, [purchaseId]: 'approved' }));
      setMessage(`Step 2 approved for purchaseId: ${purchaseId}.`);

    } catch (err) {
      console.error('Error approving request:', err);
      setMessage(`Failed to approve request: ${err.message}`);
    }
  };

  const handleReject = async (purchaseId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/hod/step2approval/${purchaseId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected', rejectionReason: 'Reason for rejection' }) // Add a dynamic reason here if needed
      });

      if (!response.ok) {
        throw new Error('Failed to reject request on server.');
      }

      const data = await response.json();
      setApprovalStatus(prev => ({ ...prev, [purchaseId]: 'rejected' }));
      setMessage(`Step 2 rejected for purchaseId: ${purchaseId}.`);
      setProceededRequests(prev => {
        const updated = new Set(prev);
        updated.delete(purchaseId);
        return updated;
      });

    } catch (err) {
      console.error('Error rejecting request:', err);
      setMessage(`Failed to reject request: ${err.message}`);
    }
  };

  const handleProceedClick = (purchaseId) => {
    if (approvalStatus[purchaseId] !== 'approved') {
      setMessage('Request must be approved before proceeding.');
      return;
    }

    setProceededRequests(prev => {
      if (prev.has(purchaseId)) {
        setMessage(`Already proceeded step 3 for purchaseId: ${purchaseId}.`);
        return prev;
      }
      const updated = new Set(prev);
      updated.add(purchaseId);
      setMessage(`Proceed signal sent for purchaseId: ${purchaseId}.`);
      if (onProceedToStep3) {
        onProceedToStep3(purchaseId);
      }
      return updated;
    });
  };

  return (
    <div style={{ padding: '2rem', backgroundColor: '#0D1B2A', minHeight: '100vh', color: '#E0E1DD' }}>
      <h2>Step 2 Approval Requests</h2>

      {message && (
        <p style={{ backgroundColor: '#3A8DFF', padding: '1rem', borderRadius: '4px' }}>
          {message}
        </p>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ backgroundColor: '#1B263B' }}>
          <tr>
            <th style={thStyle}>Purchase ID</th>
            <th style={thStyle}>Item Description</th>
            <th style={thStyle}>Quantity</th>
            <th style={thStyle}>Vendor</th>
            <th style={thStyle}>Approximate Cost</th>
            <th style={thStyle}>Status</th>
            <th style={thStyle}>Action</th>
            <th style={thStyle}>Proceed</th> {/* Single per-row proceed button */}
          </tr>
        </thead>
        <tbody>
          {requests.length === 0 ? (
            <tr>
              <td colSpan="8" style={{ textAlign: 'center', padding: '1rem' }}>
                No Step 2 requests found.
              </td>
            </tr>
          ) : (
            requests.map(req => {
              const firstItem = Array.isArray(req.itemDetails) && req.itemDetails.length > 0 ? req.itemDetails[0] : {};
              const itemDescription = firstItem.description || '-';
              const quantity = firstItem.quantity || '-';
              const approximateCost = req.approximateCost !== undefined ? req.approximateCost.toLocaleString() : '-';
              const status = approvalStatus[req.purchaseId] || 'pending';
              const hasProceeded = proceededRequests.has(req.purchaseId);

              return (
                <tr key={req.purchaseId} style={{ borderBottom: '1px solid #415A77' }}>
                  <td style={tdStyle}>{req.purchaseId}</td>
                  <td style={tdStyle}>{itemDescription}</td>
                  <td style={tdStyle}>{quantity}</td>
                  <td style={tdStyle}>{req.vendor || '-'}</td>
                  <td style={tdStyle}>{approximateCost}</td>
                  <td style={tdStyle}>{status}</td>
                  <td style={tdStyle}>
                    <button
                      disabled={status === 'approved'}
                      onClick={() => handleApprove(req.purchaseId)}
                      style={{ marginRight: '0.5rem', padding: '0.3rem 0.6rem', cursor: 'pointer' }}
                    >
                      Approve
                    </button>
                    <button
                      disabled={status === 'rejected'}
                      onClick={() => handleReject(req.purchaseId)}
                      style={{ padding: '0.3rem 0.6rem', cursor: 'pointer' }}
                    >
                      Reject
                    </button>
                  </td>
                  <td style={tdStyle}>
                    <button
                      disabled={status !== 'approved' || hasProceeded}
                      onClick={() => handleProceedClick(req.purchaseId)}
                      style={{
                        padding: '0.3rem 0.75rem',
                        backgroundColor: hasProceeded ? '#28a745' : '#1B263B',
                        color: 'white',
                        cursor: status === 'approved' && !hasProceeded ? 'pointer' : 'not-allowed',
                        border: 'none',
                        borderRadius: '4px',
                      }}
                      title={hasProceeded ? 'Proceed signal sent' : 'Proceed to Step 3'}
                    >
                      {hasProceeded ? 'Proceeded' : 'Proceed'}
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

const thStyle = {
  padding: '0.75rem',
  textAlign: 'left',
  borderBottom: '2px solid #415A77',
};

const tdStyle = {
  padding: '0.75rem',
};

export default HODStep2Approval;