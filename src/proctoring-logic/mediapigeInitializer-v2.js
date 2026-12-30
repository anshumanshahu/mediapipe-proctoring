// ============================================
// MEDIAPIPE INITIALIZATION - VERSION 2
// ============================================
// Alternative MediaPipe setup for ProctoringTest

import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

export async function initializeDetectorV2() {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
  );

  return await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: "/models/face_landmarker.task",
      delegate: "CPU",
    },

    runningMode: "VIDEO",
    numFaces: 1,

    minFaceDetectionConfidence: 0.5,
    minFacePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,

    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: true,
  });
}
