import React from "react";
import { CALIBRATION_FRAMES } from "../proctoring-logic/config.js";

export default function StatusPanel({
  status,
  eyeStatus,
  headStatus,
  direction,
  calibrationCount,
  holdProgress,
}) {
  const calibrationPercentage =
    (calibrationCount / CALIBRATION_FRAMES) * 100;

  return (
    <div className="status-panel">
      <h2>Live Status: {status}</h2>

      <div className="status-row">
        <span>Eye / Iris</span>
        <strong>{eyeStatus}</strong>
      </div>

      <div className="status-row">
        <span>Head</span>
        <strong>{headStatus}</strong>
      </div>

      <div className="status-row">
        <span>Direction</span>
        <strong>{direction}</strong>
      </div>

      <div className="calibration">
        <div className="calibration-label">
          <span>Calibration</span>
          <strong>
            {calibrationCount}/{CALIBRATION_FRAMES}
          </strong>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${calibrationPercentage}%`,
            }}
          />
        </div>
      </div>

      <div className="calibration">
        <div className="calibration-label">
          <span>Movement hold</span>
          <strong>
            {Math.round(holdProgress)}%
          </strong>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${holdProgress}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
