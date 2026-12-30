import React from "react";

export default function VideoPanel({
  videoRef,
  canvasRef,
  cameraReady,
  direction,
  status,
  error,
  savingMode,
  onStartTest,
  onStopTest,
  onChooseFolder,
}) {
  return (
    <div className="video-panel">
      <div className="video-container">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="video"
          style={{
            transform: "scaleX(-1)",
          }}
        />

        {!cameraReady && (
          <div className="video-placeholder">
            <span>Camera preview</span>
            <small>
              Click Start Test to enable webcam
            </small>
          </div>
        )}

        <div className="video-overlay">
          <span>LIVE</span>
          <span>{direction}</span>
        </div>
      </div>

      <div className="controls">
        {[
          "ACTIVE",
          "CALIBRATING",
          "LOADING",
        ].includes(status) ? (
          <button
            className="stop-button"
            onClick={onStopTest}
          >
            Stop Test
          </button>
        ) : (
          <button
            className="start-button"
            onClick={onStartTest}
          >
            Start Test
          </button>
        )}

        <button
          className="folder-button"
          onClick={onChooseFolder}
        >
          Choose Snapshot Folder
        </button>
      </div>

      <p className="save-mode">
        Snapshot storage:{" "}
        <strong>
          {savingMode === "FOLDER"
            ? "Selected folder"
            : "Browser downloads"}
        </strong>
      </p>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <canvas
        ref={canvasRef}
        style={{ display: "none" }}
      />
    </div>
  );
}
