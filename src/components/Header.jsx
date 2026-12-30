import React from "react";

export default function Header({
  status,
}) {
  return (
    <header className="app-header">
      <div>
        <h1>Hire2Me - Proctoring Test</h1>

        <p>
          MediaPipe Face Landmarker | Eye + Head Tracking
        </p>
      </div>

      <span className={`status-badge ${status.toLowerCase()}`}>
        {status}
      </span>
    </header>
  );
}
