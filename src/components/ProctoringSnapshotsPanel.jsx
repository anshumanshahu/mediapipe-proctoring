import React from "react";

export default function ProctoringSnapshotsPanel({
  snapshots,
}) {
  const panel = {
    background: "#151b2b",
    color: "#fff",
    borderRadius: 12,
    padding: 16,
  };

  return (
    <div style={panel}>
      <h3>Saved Snapshots</h3>
      <h2>{snapshots.length}</h2>
      <div style={{ maxHeight: 260, overflowY: "auto" }}>
        {snapshots.map((item, index) => (
          <div
            key={index}
            style={{
              borderBottom: "1px solid #39445b",
              padding: "10px 0",
            }}
          >
            <strong>{item.direction}</strong>
            <div
              style={{
                fontSize: 12,
                color: "#aab4ca",
              }}
            >
              {item.filename}
            </div>
            <div style={{ fontSize: 12 }}>
              {item.time}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
