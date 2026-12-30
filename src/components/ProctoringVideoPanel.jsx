import React from "react";

export default function ProctoringVideoPanel({
  videoRef,
  canvasRef,
  status,
  eyeStatus,
  headStatus,
  direction,
  calibration,
  message,
  isRunning,
  error,
  onStartTest,
  onStopTest,
}) {
  const panel = {
    background: "#151b2b",
    color: "#fff",
    borderRadius: 12,
    padding: 16,
  };

  return (
    <div style={panel}>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          width: "100%",
          borderRadius: 10,
          transform: "scaleX(-1)",
          background: "#000",
        }}
      />

      <canvas ref={canvasRef} style={{ display: "none" }} />

      <div
        style={{
          marginTop: 16,
          padding: 14,
          borderRadius: 8,
          background: "#222c42",
        }}
      >
        <h3>Live Status: {status}</h3>
        <p>Eye: {eyeStatus}</p>
        <p>Head: {headStatus}</p>
        <p>Direction: {direction}</p>
        <p>Calibration: {calibration}/100</p>
        <p>{message}</p>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        {!isRunning ? (
          <button onClick={onStartTest}>
            Start Proctoring Test
          </button>
        ) : (
          <button onClick={onStopTest}>
            Stop Test
          </button>
        )}
      </div>

      {error && (
        <p style={{ color: "#ff5555" }}>{error}</p>
      )}
    </div>
  );
}
