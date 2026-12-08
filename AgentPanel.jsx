import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubError, setHubError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchHubs() {
      setHubsLoading(true);
      try {
        const response = await fetch(`${API_URL}/hubs`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Failed to load hubs.');
        }
        if (active) {
          setHubs(data.hubs || []);
        }
      } catch (err) {
        if (active) {
          setHubError(err.message || 'Unable to load hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setStatusError('');
    setStatusLoading(true);

    try {
      const response = await fetch(`${API_URL}/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update parcel status.');
      }

      setStatusMessage(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
      setParcelId('');
    } catch (err) {
      setStatusError(err.message || 'Error updating parcel status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleToggleHub = async (hubId) => {
    setHubError('');
    try {
      const response = await fetch(`${API_URL}/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to toggle hub status.');
      }

      setHubs((prev) =>
        prev.map((hub) => (hub._id === data.hub._id ? data.hub : hub))
      );
    } catch (err) {
      setHubError(err.message || 'Unable to update hub.');
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Agent Control Panel</h1>
        <p className="muted-text">
          Advance parcel delivery stages and manage courier hub operational status.
        </p>
      </div>

      <div className="agent-grid">
        <div className="card">
          <h2>Parcel Status Updates</h2>
          <p className="muted-text">
            Transition parcels strictly in sequence: booked → in-transit → out-for-delivery → delivered.
          </p>

          {statusError && <div className="alert alert-error">{statusError}</div>}
          {statusMessage && <div className="alert alert-success">{statusMessage}</div>}

          <form onSubmit={handleStatusUpdate} className="form-stack">
            <div className="form-group">
              <label htmlFor="parcelId">Parcel ID (MongoDB _id)</label>
              <input
                id="parcelId"
                type="text"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                placeholder="Enter 24-character Parcel ObjectId"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="nextStatus">Next Status</label>
              <select
                id="nextStatus"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={statusLoading}>
              {statusLoading ? 'Updating Status...' : 'Update Parcel Status'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2>Hub Operational Controls</h2>
          <p className="muted-text">
            Toggle hub availability. Updating a hub invalidates the server hub cache.
          </p>

          {hubError && <div className="alert alert-error">{hubError}</div>}

          {hubsLoading ? (
            <div className="status-message">Loading hubs...</div>
          ) : (
            <div className="hub-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-item">
                  <div>
                    <strong>{hub.name}</strong>
                    <div className="muted-text">
                      {hub.city} – {hub.pincode}
                    </div>
                  </div>
                  <div className="hub-actions">
                    <span className={`badge ${hub.isOperational ? 'badge-green' : 'badge-grey'}`}>
                      {hub.isOperational ? 'Operational' : 'Inactive'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleHub(hub._id)}
                      className="btn btn-outline btn-sm"
                    >
                      Toggle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
