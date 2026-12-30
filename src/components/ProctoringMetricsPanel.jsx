import React from "react";

export default function ProctoringMetricsPanel({
  values,
}) {
  const panel = {
    background: "#151b2b",
    color: "#fff",
    borderRadius: 12,
    padding: 16,
  };

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={panel}>
        <h3>Eye Movement</h3>
        <p>Delta X: {values.eyeX.toFixed(3)}</p>
        <p>Delta Y: {values.eyeY.toFixed(3)}</p>
      </div>

      <div style={panel}>
        <h3>Head Pose</h3>
        <p>Yaw: {values.yaw.toFixed(1)}°</p>
        <p>Pitch: {values.pitch.toFixed(1)}°</p>
      </div>
    </div>
  );
}
