export default function MaintenanceModal({ gameName, onClose }) {
  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Under Maintenance"
      onClick={onClose}
    >
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-icon">
          <i className="bi bi-tools" aria-hidden="true"></i>
        </div>

        <h2 className="modal-title">Under Maintenance</h2>

        <p className="modal-desc">
          <span>{gameName}</span> is currently under maintenance.<br />
          Our team is working hard to get it back online.<br />
          Please check back later.
        </p>

        <button
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close maintenance notice"
        >
          <i className="bi bi-arrow-left-circle" aria-hidden="true"></i> Go Back
        </button>
      </div>
    </div>
  )
}
