import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL, useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let active = true;

    async function loadHubs() {
      setHubsLoading(true);
      try {
        const response = await fetch(`${API_URL}/hubs`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load origin hubs.');
        }

        const operationalHubs = (data.hubs || []).filter((hub) => hub.isOperational);
        if (active) {
          setHubs(operationalHubs);
          if (operationalHubs.length > 0) {
            setOriginHubId(operationalHubs[0]._id);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to fetch hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const numericWeight = Number(weightKg);
  const estimate =
    weightKg !== '' && Number.isFinite(numericWeight) && numericWeight > 0
      ? Math.round(
          (50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1)
        )
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to book parcel.');
      }

      setBookedTrackingId(data.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Unable to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p className="muted-text">Select an operational origin hub and enter shipment details.</p>
      </div>

      <div className="card form-card">
        {error && <div className="alert alert-error">{error}</div>}

        {bookedTrackingId && (
          <div className="alert alert-success">
            <div>
              Parcel booked successfully! Your Tracking ID is{' '}
              <strong>{bookedTrackingId}</strong>.
            </div>
            <Link to="/my-parcels" className="inline-link">
              View in My Parcels →
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="originHubId">Origin Hub</label>
            <select
              id="originHubId"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading || hubs.length === 0}
              required
            >
              {hubsLoading ? (
                <option value="">Loading hubs...</option>
              ) : hubs.length === 0 ? (
                <option value="">No operational hubs available</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} – {hub.city} ({hub.pincode})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Ahmedabad"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>
          </div>

          <div className="estimate-box">
            <span>Estimated charge: ₹{estimate}</span>
            <small className="muted-text">Final charge is verified and calculated on the server.</small>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || hubsLoading || !originHubId}
          >
            {submitting ? 'Booking Parcel...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </section>
  );
}
