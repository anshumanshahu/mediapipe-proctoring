import React, { useEffect, useRef, useState } from "react";

// Import components
import {
  ProctoringVideoPanel,
  ProctoringMetricsPanel,
  ProctoringSnapshotsPanel,
} from "../components/index.js";

// Import from proctoring-logic
import { CONFIG_V2, LEFT_IRIS_V2, RIGHT_IRIS_V2, LEFT_EYE_V2, RIGHT_EYE_V2 } from "../proctoring-logic/config-v2.js";
import { median } from "../proctoring-logic/mathHelpers-v2.js";
import { getIrisPosition, classifyEyeDirectionV2 } from "../proctoring-logic/eyeTracking-v2.js";
import { getHeadPoseV2, classifyHeadDirectionV2 } from "../proctoring-logic/headTracking-v2.js";
import { initializeDetectorV2 } from "../proctoring-logic/mediapigeInitializer-v2.js";
import { processMovement, saveSnapshotV2, chooseSnapshotFolderV2 } from "../proctoring-logic/movementProcessor.js";

export default function ProctoringTest() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const detectorRef = useRef(null);
  const streamRef = useRef(null);
  const directoryRef = useRef(null);

  const animationRef = useRef(null);
  const busyRef = useRef(false);
  const startTimeRef = useRef(0);

  const eyeXHistory = useRef([]);
  const eyeYHistory = useRef([]);

  const yawHistory = useRef([]);
  const pitchHistory = useRef([]);

  const calibrationSamples = useRef([]);

  const baselineRef = useRef(null);

  const movementStart = useRef({});
  const lastSnapshotTime = useRef({});

  const lastTimestamp = useRef(-1);

  const [status, setStatus] = useState("NOT STARTED");
  const [eyeStatus, setEyeStatus] = useState("UNKNOWN");
  const [headStatus, setHeadStatus] = useState("UNKNOWN");

  const [direction, setDirection] = useState("NORMAL");
  const [calibration, setCalibration] = useState(0);

  const [message, setMessage] = useState("");
  const [snapshots, setSnapshots] = useState([]);

  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState("");

  const [values, setValues] = useState({
    eyeX: 0,
    eyeY: 0,
    yaw: 0,
    pitch: 0,
  });

  // Removed - now using imported saveSnapshotV2

  async function startTest() {
    try {
      setError("");
      setMessage("");

      await chooseSnapshotFolderV2(directoryRef, setMessage);

      detectorRef.current = await initializeDetectorV2();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      video.srcObject = stream;

      await video.play();

      startTimeRef.current = performance.now();
      lastTimestamp.current = -1;

      setIsRunning(true);
      setStatus("CALIBRATING");

      animationRef.current = requestAnimationFrame(detectFrame);

    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to start proctoring.");
      stopTest();
    }
  }

  async function detectFrame() {
    const video = videoRef.current;

    if (
      !video ||
      !detectorRef.current ||
      video.readyState < 2
    ) {
      animationRef.current = requestAnimationFrame(detectFrame);
      return;
    }

    const now = performance.now();

    const timestamp = Math.max(
      Math.round(now - startTimeRef.current),
      lastTimestamp.current + 1
    );

    lastTimestamp.current = timestamp;

    try {
      const result = detectorRef.current.detectForVideo(
        video,
        timestamp
      );

      const landmarks = result.faceLandmarks?.[0];

      if (!landmarks) {
        setStatus("NO FACE");
        setEyeStatus("UNKNOWN");
        setHeadStatus("UNKNOWN");
        setDirection("NORMAL");

        movementStart.current = {};
        animationRef.current = requestAnimationFrame(detectFrame);
        return;
      }

      // EYE TRACKING
      const left = getIrisPosition(
        landmarks,
        LEFT_IRIS_V2,
        LEFT_EYE_V2
      );

      const right = getIrisPosition(
        landmarks,
        RIGHT_IRIS_V2,
        RIGHT_EYE_V2
      );

      eyeXHistory.current.push(
        (left.horizontal + right.horizontal) / 2
      );

      eyeYHistory.current.push(
        (left.vertical + right.vertical) / 2
      );

      eyeXHistory.current =
        eyeXHistory.current.slice(-CONFIG_V2.SMOOTHING_FRAMES);

      eyeYHistory.current =
        eyeYHistory.current.slice(-CONFIG_V2.SMOOTHING_FRAMES);

      const gazeX = median(eyeXHistory.current);
      const gazeY = median(eyeYHistory.current);

      // HEAD TRACKING
      const pose = getHeadPoseV2(result);

      if (!pose) {
        animationRef.current = requestAnimationFrame(detectFrame);
        return;
      }

      yawHistory.current.push(pose.yaw);
      pitchHistory.current.push(pose.pitch);

      yawHistory.current =
        yawHistory.current.slice(-CONFIG_V2.SMOOTHING_FRAMES);

      pitchHistory.current =
        pitchHistory.current.slice(-CONFIG_V2.SMOOTHING_FRAMES);

      const smoothYaw = median(yawHistory.current);
      const smoothPitch = median(pitchHistory.current);

      // CALIBRATION: 100 frames
      if (!baselineRef.current) {
        calibrationSamples.current.push({
          eyeX: gazeX,
          eyeY: gazeY,
          yaw: smoothYaw,
          pitch: smoothPitch,
        });

        const count = calibrationSamples.current.length;
        setCalibration(Math.min(count, CONFIG_V2.CALIBRATION_FRAMES));

        setStatus(`CALIBRATING ${count}/100`);

        if (count >= CONFIG_V2.CALIBRATION_FRAMES) {
          const samples = calibrationSamples.current;

          baselineRef.current = {
            eyeX: median(samples.map((s) => s.eyeX)),
            eyeY: median(samples.map((s) => s.eyeY)),
            yaw: median(samples.map((s) => s.yaw)),
            pitch: median(samples.map((s) => s.pitch)),
          };

          setStatus("CALIBRATION COMPLETED");
        }

        animationRef.current = requestAnimationFrame(detectFrame);
        return;
      }

      const baseline = baselineRef.current;

      // RELATIVE MOVEMENT
      const eyeDX = gazeX - baseline.eyeX;
      const eyeDY = gazeY - baseline.eyeY;

      const headYaw = smoothYaw - baseline.yaw;

      const headPitch =
        (smoothPitch - baseline.pitch) *
        CONFIG_V2.HEAD_PITCH_DOWN_SIGN;

      // EYE CLASSIFICATION
      const eye = classifyEyeDirectionV2(eyeDX, eyeDY, CONFIG_V2);

      // HEAD CLASSIFICATION
      const head = classifyHeadDirectionV2(headYaw, headPitch, CONFIG_V2);

      // HEAD MOVEMENT HAS PRIORITY
      const currentDirection =
        head !== "CENTER"
          ? head
          : eye !== "CENTER"
          ? eye
          : "NORMAL";

      setEyeStatus(eye);
      setHeadStatus(head);
      setDirection(currentDirection);

      setValues({
        eyeX: eyeDX,
        eyeY: eyeDY,
        yaw: headYaw,
        pitch: headPitch,
      });

      const movementStatus = await processMovement(
        currentDirection,
        eye,
        head,
        movementStart,
        lastSnapshotTime,
        busyRef,
        CONFIG_V2,
        async (dir, e, h) => await saveSnapshotV2(videoRef, dir, e, h, directoryRef, setSnapshots, setMessage)
      );

      setStatus(movementStatus);

    } catch (err) {
      console.error("Detection error:", err);
    }

    animationRef.current = requestAnimationFrame(detectFrame);
  }

  function stopTest() {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    detectorRef.current?.close();
    detectorRef.current = null;

    setIsRunning(false);
    setStatus("STOPPED");
  }

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      detectorRef.current?.close();
    };
  }, []);

  const panel = {
    background: "#151b2b",
    color: "#fff",
    borderRadius: 12,
    padding: 16,
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0b1020",
        color: "white",
        padding: 24,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>Hire2Me - Proctoring Test</h1>

      <p style={{ color: "#aab4ca" }}>
        MediaPipe Face Landmarker | Eye + Head Tracking
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 2fr) minmax(260px, 1fr)",
          gap: 20,
        }}
      >
        <ProctoringVideoPanel
          videoRef={videoRef}
          canvasRef={canvasRef}
          status={status}
          eyeStatus={eyeStatus}
          headStatus={headStatus}
          direction={direction}
          calibration={calibration}
          message={message}
          isRunning={isRunning}
          error={error}
          onStartTest={startTest}
          onStopTest={stopTest}
        />

        <div style={{ display: "grid", gap: 14 }}>
          <ProctoringMetricsPanel values={values} />
          <ProctoringSnapshotsPanel snapshots={snapshots} />
        </div>
      </div>
    </div>
  );
}
