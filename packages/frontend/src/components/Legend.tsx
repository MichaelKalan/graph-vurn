export function Legend() {
  return (
    <div className="floating-legend">
      <div className="legend-title">Legend</div>
      <div className="legend-items-horizontal">
        <div className="legend-item">
          <span className="legend-color public"></span>
          <span>Public</span>
        </div>
        <div className="legend-item">
          <span className="legend-color vulnerable"></span>
          <span>Vulnerable</span>
        </div>
        <div className="legend-item">
          <span className="legend-color sink"></span>
          <span>Sink</span>
        </div>
        <div className="legend-item">
          <span className="legend-color default"></span>
          <span>Service</span>
        </div>
      </div>
    </div>
  );
}

