// ============================================
// HEAD TRACKING LOGIC
// ============================================

import { INVERT_HEAD_DIRECTION, HEAD_YAW_THRESHOLD, HEAD_YAW_EXIT_THRESHOLD, HEAD_PITCH_UP_THRESHOLD, HEAD_PITCH_DOWN_THRESHOLD, HEAD_VERTICAL_DEAD_ZONE } from "./config.js";

// ============================================
// HEAD POSE MATRIX
// ============================================

export function readMatrixValue(matrix, row, column) {
  if (!matrix) return null;

  if (typeof matrix.get === "function") {
    try {
      const value = matrix.get(row, column);

      if (Number.isFinite(value)) {
        return value;
      }
    } catch {
      // Continue with matrix data
    }
  }

  const data = matrix.data ?? matrix;

  if (Array.isArray(data) || ArrayBuffer.isView(data)) {
    const value = data[row * 4 + column];

    return Number.isFinite(value) ? value : null;
  }

  return null;
}

// ============================================
// HEAD POSE
// ============================================

export function getHeadPose(result) {
  const matrix =
    result?.facialTransformationMatrixes?.[0];

  if (!matrix) {
    return {
      yaw: 0,
      pitch: 0,
      roll: 0,
      valid: false,
    };
  }

  const r00 = readMatrixValue(matrix, 0, 0);
  const r10 = readMatrixValue(matrix, 1, 0);
  const r20 = readMatrixValue(matrix, 2, 0);
  const r21 = readMatrixValue(matrix, 2, 1);
  const r22 = readMatrixValue(matrix, 2, 2);

  const values = [r00, r10, r20, r21, r22];

  if (!values.every(Number.isFinite)) {
    return {
      yaw: 0,
      pitch: 0,
      roll: 0,
      valid: false,
    };
  }

  const yaw = Math.atan2(
    -r20,
    Math.sqrt(r00 * r00 + r10 * r10)
  );

  const pitch = Math.atan2(-r21, r22);

  const roll = Math.atan2(r10, r00);

  const degrees = (radians) =>
    (radians * 180) / Math.PI;

  return {
    yaw: degrees(yaw),
    pitch: degrees(pitch),
    roll: degrees(roll),
    valid: true,
  };
}

// ============================================
// HEAD DIRECTION CLASSIFICATION
// ============================================

export function classifyHeadDirection(yaw, pitch, previousDirection = "NORMAL") {
  const horizontal = INVERT_HEAD_DIRECTION
    ? -yaw
    : yaw;

  const yawThreshold =
    (previousDirection === "RIGHT" && horizontal > 0) ||
    (previousDirection === "LEFT" && horizontal < 0)
      ? HEAD_YAW_EXIT_THRESHOLD
      : HEAD_YAW_THRESHOLD;

  if (horizontal > yawThreshold) {
    return "RIGHT";
  }

  if (horizontal < -yawThreshold) {
    return "LEFT";
  }

  if (pitch < -HEAD_PITCH_UP_THRESHOLD) {
    return "UP";
  }

  if (pitch > HEAD_PITCH_DOWN_THRESHOLD) {
    return "DOWN";
  }

  if (Math.abs(pitch) <= HEAD_VERTICAL_DEAD_ZONE) {
    return "NORMAL";
  }

  return "NORMAL";
}
