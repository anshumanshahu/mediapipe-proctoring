// ============================================
// EYE TRACKING LOGIC
// ============================================

import { averageLandmark } from "./mathHelpers.js";
import { LEFT_EYE, RIGHT_EYE, INVERT_EYE_DIRECTION, EYE_HORIZONTAL_THRESHOLD, IRIS_UP_THRESHOLD, IRIS_DOWN_THRESHOLD } from "./config.js";

// ============================================
// INDIVIDUAL EYE POSITION
// ============================================

export function getEyePosition(landmarks, eye) {
  const iris = averageLandmark(landmarks, eye.iris);

  const first = landmarks[eye.left];
  const second = landmarks[eye.right];

  const top = landmarks[eye.top];
  const bottom = landmarks[eye.bottom];

  if (!iris || !first || !second || !top || !bottom) {
    return null;
  }

  const eyeLeft = Math.min(first.x, second.x);
  const eyeRight = Math.max(first.x, second.x);

  const eyeTop = Math.min(top.y, bottom.y);
  const eyeBottom = Math.max(top.y, bottom.y);

  const width = eyeRight - eyeLeft;
  const height = eyeBottom - eyeTop;

  if (width < 0.0001 || height < 0.0001) {
    return null;
  }

  const x = (iris.x - eyeLeft) / width;
  const y = (iris.y - eyeTop) / height;

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }

  return { x, y };
}

// ============================================
// COMBINED IRIS GAZE
// ============================================

export function getEyeGaze(landmarks) {
  const left = getEyePosition(landmarks, LEFT_EYE);
  const right = getEyePosition(landmarks, RIGHT_EYE);

  // Both eyes unavailable
  if (!left && !right) {
    return null;
  }

  // Use available eye if one eye is unavailable
  if (!left) return right;
  if (!right) return left;

  // Average both eyes
  return {
    x: (left.x + right.x) / 2,
    y: (left.y + right.y) / 2,
  };
}

// ============================================
// IRIS DIRECTION CLASSIFICATION
// ============================================

export function classifyEyeDirection(deltaX, deltaY) {
  // Vertical movement has priority
  if (deltaY > IRIS_UP_THRESHOLD) {
    return "UP";
  }

  if (deltaY < -IRIS_DOWN_THRESHOLD) {
    return "DOWN";
  }

  // Horizontal movement
  const horizontal = INVERT_EYE_DIRECTION
    ? -deltaX
    : deltaX;

  if (horizontal > EYE_HORIZONTAL_THRESHOLD) {
    return "RIGHT";
  }

  if (horizontal < -EYE_HORIZONTAL_THRESHOLD) {
    return "LEFT";
  }

  return "NORMAL";
}
