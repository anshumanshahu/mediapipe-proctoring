import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import "./App.css";

// Import proctoring logic
import {
  CALIBRATION_FRAMES,
  SMOOTHING_FRAMES,
  HOLD_DURATION,
  SNAPSHOT_COOLDOWN,
} from "./proctoring-logic/config.js";

import { median } from "./proctoring-logic/mathHelpers.js";

import {
  getEyeGaze,
  classifyEyeDirection,
} from "./proctoring-logic/eyeTracking.js";

import {
  getHeadPose,
  classifyHeadDirection,
} from "./proctoring-logic/headTracking.js";

import { initializeLandmarker } from "./proctoring-logic/mediapigeInitializer.js";

import {
  startCamera,
  stopCamera,
} from "./proctoring-logic/cameraManager.js";

import {
  saveSnapshot,
  chooseSnapshotFolder,
} from "./proctoring-logic/snapshotManager.js";

// ============================================
// MAIN COMPONENT
// ============================================

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const landmarkerRef = useRef(null);
  const streamRef = useRef(null);

  const animationRef = useRef(null);
  const directoryRef = useRef(null);

  const calibrationRef = useRef([]);
  const eyeHistoryRef = useRef([]);
  const headHistoryRef = useRef([]);

  const baselineRef = useRef({
    eyeX: 0,
    eyeY: 0,
    yaw: 0,
    pitch: 0,
  });

  const holdRef = useRef({
    direction: "NORMAL",
    startedAt: null,
  });

  const lastSnapshotRef = useRef(0);
  const snapshotInProgressRef = useRef(false);
  const lastVideoTimeRef = useRef(-1);

  const runningRef = useRef(false);
  const snapshotUrlsRef = useRef(new Set());
  const snapshotsRef = useRef([]);

  const [status, setStatus] = useState("IDLE");

  const [eyeStatus, setEyeStatus] = useState("UNKNOWN");
  const [headStatus, setHeadStatus] = useState("UNKNOWN");

  const [direction, setDirection] = useState("NORMAL");

  const [calibrationCount, setCalibrationCount] = useState(0);

  const [eyeDelta, setEyeDelta] = useState({
    x: 0,
    y: 0,
  });

  const [headPose, setHeadPose] = useState({
    yaw: 0,
    pitch: 0,
  });

  const [snapshots, setSnapshots] = useState([]);

  const [error, setError] = useState("");

  const [savingMode, setSavingMode] = useState("DOWNLOAD");

  const [holdProgress, setHoldProgress] = useState(0);

  const [cameraReady, setCameraReady] = useState(false);

  // ============================================
  // RESET TRACKING
  // ============================================

  const resetTracking = useCallback(() => {
    calibrationRef.current = [];

    eyeHistoryRef.current = [];
    headHistoryRef.current = [];

    baselineRef.current = {
      eyeX: 0,
      eyeY: 0,
      yaw: 0,
      pitch: 0,
    };

    holdRef.current = {
      direction: "NORMAL",
      startedAt: null,
    };

    lastSnapshotRef.current = 0;
    lastVideoTimeRef.current = -1;
    snapshotInProgressRef.current = false;

    setCalibrationCount(0);
    setEyeStatus("UNKNOWN");
    setHeadStatus("UNKNOWN");
    setDirection("NORMAL");

    setEyeDelta({ x: 0, y: 0 });
    setHeadPose({ yaw: 0, pitch: 0 });
    setHoldProgress(0);

    setSnapshots((previous) => {
      previous.forEach((snapshot) => {
        URL.revokeObjectURL(snapshot.url);
        snapshotUrlsRef.current.delete(snapshot.url);
      });

      snapshotsRef.current = [];

      return [];
    });
  }, []);

  // ============================================
  // MAIN DETECTION LOOP
  // ============================================

  const processFrame = useCallback(() => {
    if (!runningRef.current) return;

    const video = videoRef.current;
    const landmarker = landmarkerRef.current;

    try {
      if (
        !video ||
        !landmarker ||
        video.readyState < 2 ||
        video.currentTime === lastVideoTimeRef.current
      ) {
        return;
      }

      lastVideoTimeRef.current = video.currentTime;

      const result = landmarker.detectForVideo(
        video,
        performance.now()
      );

      const landmarks = result.faceLandmarks?.[0];

      // FACE NOT DETECTED
      if (!landmarks) {
        setEyeStatus("NO FACE");
        setHeadStatus("NO FACE");
        setDirection("NO FACE");

        eyeHistoryRef.current = [];
        headHistoryRef.current = [];

        holdRef.current = {
          direction: "NORMAL",
          startedAt: null,
        };

        setHoldProgress(0);

        return;
      }

      // =====================================
      // EYE AND HEAD INDEPENDENT DETECTION
      // =====================================

      const gaze = getEyeGaze(landmarks);
      const pose = getHeadPose(result);

      // Iris detection only needs iris landmarks.
      // It must not depend on head-pose validity.
      if (!gaze) {
        setEyeStatus("UNAVAILABLE");

        eyeHistoryRef.current = [];

        holdRef.current = {
          direction: "NORMAL",
          startedAt: null,
        };

        setHoldProgress(0);

        return;
      }

      // Eye history
      eyeHistoryRef.current.push(gaze);

      if (eyeHistoryRef.current.length > SMOOTHING_FRAMES) {
        eyeHistoryRef.current.shift();
      }

      // Head history only when pose is valid
      if (pose.valid) {
        headHistoryRef.current.push(pose);

        if (headHistoryRef.current.length > SMOOTHING_FRAMES) {
          headHistoryRef.current.shift();
        }
      }

      // =====================================
      // SMOOTH IRIS
      // =====================================

      const smoothEyeX = median(
        eyeHistoryRef.current.map((item) => item.x)
      );

      const smoothEyeY = median(
        eyeHistoryRef.current.map((item) => item.y)
      );

      // =====================================
      // SMOOTH HEAD
      // =====================================

      const smoothYaw = headHistoryRef.current.length
        ? median(
            headHistoryRef.current.map((item) => item.yaw)
          )
        : baselineRef.current.yaw;

      const smoothPitch = headHistoryRef.current.length
        ? median(
            headHistoryRef.current.map((item) => item.pitch)
          )
        : baselineRef.current.pitch;

      // =====================================
      // CALIBRATION
      // =====================================

      if (
        calibrationRef.current.length < CALIBRATION_FRAMES
      ) {
        calibrationRef.current.push({
          eyeX: smoothEyeX,
          eyeY: smoothEyeY,
          yaw: smoothYaw,
          pitch: smoothPitch,
          headValid: pose.valid,
        });

        const count = calibrationRef.current.length;

        setCalibrationCount(count);
        setStatus("CALIBRATING");

        if (count === CALIBRATION_FRAMES) {
          const samples = calibrationRef.current;

          const validHeadSamples = samples.filter(
            (item) => item.headValid
          );

          baselineRef.current = {
            eyeX: median(samples.map((item) => item.eyeX)),
            eyeY: median(samples.map((item) => item.eyeY)),

            yaw: validHeadSamples.length
              ? median(validHeadSamples.map((item) => item.yaw))
              : 0,

            pitch: validHeadSamples.length
              ? median(validHeadSamples.map((item) => item.pitch))
              : 0,
          };

          setStatus("ACTIVE");
        }

        return;
      }

      // =====================================
      // IRIS BASELINE COMPARISON
      // =====================================

      const baseline = baselineRef.current;

      const deltaX = smoothEyeX - baseline.eyeX;
      const deltaY = smoothEyeY - baseline.eyeY;

      const eyeDirection = classifyEyeDirection(
        deltaX,
        deltaY
      );

      // =====================================
      // HEAD BASELINE COMPARISON
      // =====================================

      let yawDelta = 0;
      let pitchDelta = 0;
      let headDirection = "NORMAL";

      if (pose.valid && headHistoryRef.current.length) {
        yawDelta = smoothYaw - baseline.yaw;
        pitchDelta = smoothPitch - baseline.pitch;

        headDirection = classifyHeadDirection(
          yawDelta,
          pitchDelta
        );
      }

      // =====================================
      // UPDATE UI
      // =====================================

      setEyeDelta({
        x: deltaX,
        y: deltaY,
      });

      setHeadPose({
        yaw: yawDelta,
        pitch: pitchDelta,
      });

      setEyeStatus(eyeDirection);

      setHeadStatus(
        pose.valid ? headDirection : "UNAVAILABLE"
      );

      // =====================================
      // SUSPICIOUS SIGNALS
      // =====================================

      const eyeIsSuspicious = [
        "LEFT",
        "RIGHT",
        "UP",
        "DOWN",
      ].includes(eyeDirection);

      const headIsSuspicious = [
        "LEFT",
        "RIGHT",
        "UP",
        "DOWN",
      ].includes(headDirection);

      const suspiciousSignals = [];

      if (headIsSuspicious) {
        suspiciousSignals.push(`HEAD_${headDirection}`);
      }

      if (eyeIsSuspicious) {
        suspiciousSignals.push(`EYE_${eyeDirection}`);
      }

      const currentDirection = suspiciousSignals.length
        ? suspiciousSignals.join("_")
        : "NORMAL";

      setDirection(currentDirection);

      // =====================================
      // PERSISTENCE
      // =====================================

      if (currentDirection === "NORMAL") {
        holdRef.current = {
          direction: "NORMAL",
          startedAt: null,
        };

        setHoldProgress(0);
        setStatus("ACTIVE");

        return;
      }

      if (
        holdRef.current.direction !== currentDirection
      ) {
        holdRef.current = {
          direction: currentDirection,
          startedAt: Date.now(),
        };
      }

      const elapsed =
        Date.now() - holdRef.current.startedAt;

      const progress = Math.min(
        100,
        (elapsed / HOLD_DURATION) * 100
      );

      setHoldProgress(progress);

      // =====================================
      // DIRECT SNAPSHOT
      // =====================================

      const cooldownFinished =
        Date.now() - lastSnapshotRef.current >=
        SNAPSHOT_COOLDOWN;

      if (
        elapsed >= HOLD_DURATION &&
        cooldownFinished &&
        !snapshotInProgressRef.current
      ) {
        lastSnapshotRef.current = Date.now();
        snapshotInProgressRef.current = true;

        saveSnapshot(
          videoRef,
          canvasRef,
          currentDirection,
          eyeDirection,
          headDirection,
          directoryRef,
          snapshotUrlsRef,
          snapshotsRef,
          setSnapshots
        )
          .catch((snapshotError) => {
            console.error(
              "Snapshot error:",
              snapshotError
            );

            setError(snapshotError.message);
          })
          .finally(() => {
            snapshotInProgressRef.current = false;
          });
      }

      setStatus("ACTIVE");

    } catch (detectionError) {
      console.error("Detection error:", detectionError);

      setError(
        detectionError.message || "Detection error"
      );

    } finally {
      if (runningRef.current) {
        animationRef.current =
          requestAnimationFrame(processFrame);
      }
    }
  }, []);

  // ============================================
  // START TEST
  // ============================================

  const startTest = useCallback(async () => {
    if (runningRef.current) return;

    try {
      setError("");
      resetTracking();
      setStatus("LOADING");

      await startCamera(videoRef, streamRef, setCameraReady);
      await initializeLandmarker(landmarkerRef);

      runningRef.current = true;

      setStatus("CALIBRATING");

      animationRef.current =
        requestAnimationFrame(processFrame);

    } catch (startError) {
      console.error(
        "Unable to start proctoring:",
        startError
      );

      setError(
        startError.message ||
        "Unable to start camera or model."
      );

      setStatus("ERROR");
      runningRef.current = false;

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          track.stop();
        });

        streamRef.current = null;
      }

      setCameraReady(false);
    }
  }, [
    initializeLandmarker,
    processFrame,
    resetTracking,
  ]);

  // ============================================
  // STOP TEST
  // ============================================

  const stopTest = useCallback(() => {
    runningRef.current = false;

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    stopCamera(videoRef, streamRef, setCameraReady);

    setStatus("STOPPED");
    setDirection("NORMAL");
    setHoldProgress(0);

    holdRef.current = {
      direction: "NORMAL",
      startedAt: null,
    };
  }, []);

  // ============================================
  // SNAPSHOT FOLDER
  // ============================================

  const handleChooseSnapshotFolder = useCallback(async () => {
    await chooseSnapshotFolder(directoryRef, setSavingMode, setError);
  }, []);

  // ============================================
  // CLEANUP
  // ============================================

  useEffect(() => {
    return () => {
      runningRef.current = false;

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          track.stop();
        });
      }

      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }

      snapshotUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });

      snapshotUrlsRef.current.clear();
    };
  }, []);

  // ============================================
  // UI
  // ============================================

  const calibrationPercentage =
    (calibrationCount / CALIBRATION_FRAMES) * 100;

  return (
    <main className="app">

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

      <section className="main-grid">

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
                onClick={stopTest}
              >
                Stop Test
              </button>

            ) : (

              <button
                className="start-button"
                onClick={startTest}
              >
                Start Test
              </button>

            )}

            <button
              className="folder-button"
              onClick={handleChooseSnapshotFolder}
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

        </div>

        {/* LIVE STATUS */}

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

      </section>

      {/* METRICS */}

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

      {/* SNAPSHOTS */}

      <section className="snapshots-panel">

        <div className="snapshots-heading">
          <h2>Saved Snapshots</h2>
          <strong>{snapshots.length}</strong>
        </div>

        {snapshots.length === 0 ? (

          <p className="empty-snapshots">
            No snapshots captured yet.
          </p>

        ) : (

          <div className="snapshot-grid">

            {snapshots.map((snapshot) => (

              <article
                className="snapshot-card"
                key={snapshot.id}
              >

                <img
                  src={snapshot.url}
                  alt={snapshot.filename}
                />

                <div>
                  <strong>{snapshot.direction}</strong>

                  <p>{snapshot.timestamp}</p>

                  <small>{snapshot.filename}</small>
                </div>

              </article>

            ))}

          </div>

        )}

      </section>

      <canvas
        ref={canvasRef}
        style={{ display: "none" }}
      />

    </main>
  );
}
