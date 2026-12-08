const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || 'grey';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="tracking-label">Tracking ID</span>
          <h3 className="tracking-id">{trackingId}</h3>
        </div>
        <div className="badge-group">
          {serviceType === 'express' && (
            <span className="badge badge-express">EXPRESS</span>
          )}
          <span className={`badge badge-${badgeColor}`}>{status}</span>
        </div>
      </div>

      <div className="parcel-details">
        <div className="detail-item">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Service Type</span>
          <span className="detail-value text-capitalize">{serviceType}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Charge</span>
          <span className="detail-value charge-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            onClick={() => onCancel(trackingId)}
            className="btn btn-danger btn-sm"
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
