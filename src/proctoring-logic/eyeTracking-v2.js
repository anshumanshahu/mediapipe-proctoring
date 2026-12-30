// ============================================
// EYE TRACKING LOGIC - VERSION 2
// ============================================
// Alternative eye tracking for ProctoringTest

import { averageIris } from "./mathHelpers-v2.js";

export function getIrisPosition(landmarks, irisIds, eyeIds) {
  const iris = averageIris(landmarks, irisIds);

  const corner1 = landmarks[eyeIds[0]];
  const corner2 = landmarks[eyeIds[1]];

  const upper = landmarks[eyeIds[2]];
  const lower = landmarks[eyeIds[3]];

  const horizontal =
    (iris.x - corner1.x) /
    (corner2.x - corner1.x + 1e-6);

  const vertical =
    (iris.y - upper.y) /
    (lower.y - upper.y + 1e-6);

  return { horizontal, vertical };
}

export function classifyEyeDirectionV2(eyeDX, eyeDY, config) {
  let eye = "CENTER";

  if (eyeDX < -config.EYE_HORIZONTAL_THRESHOLD) {
    eye = "LEFT";
  } else if (eyeDX > config.EYE_HORIZONTAL_THRESHOLD) {
    eye = "RIGHT";
  } else if (eyeDY > config.EYE_VERTICAL_THRESHOLD) {
    eye = "DOWN";
  } else if (eyeDY < -config.EYE_VERTICAL_THRESHOLD) {
    eye = "UP";
  }

  return eye;
}
