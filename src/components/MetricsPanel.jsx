import React from "react";

export default function MetricsPanel({
  eyeDelta,
  headPose,
}) {
  return (
    <section className="metrics-grid">
      <div className="metric-card">
        <h3>Eye / Iris Movement</h3>

        <div className="metric-row">
          <span>Delta X</span>
          <strong>{eyeDelta.x.toFixed(3)}</strong>
        </div>

        <div className="metric-row">
          <span>Delta Y</span>
          <strong>{eyeDelta.y.toFixed(3)}</strong>
        </div>
      </div>

      <div className="metric-card">
        <h3>Head Pose</h3>

        <div className="metric-row">
          <span>Yaw</span>
          <strong>{headPose.yaw.toFixed(1)}°</strong>
        </div>

        <div className="metric-row">
          <span>Pitch</span>
          <strong>{headPose.pitch.toFixed(1)}°</strong>
        </div>
      </div>
    </section>
  );
}
