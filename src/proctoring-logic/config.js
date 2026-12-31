// ============================================
// CONFIGURATION
// ============================================

export const MODEL_PATH = "/models/face_landmarker.task";
export const WASM_PATH = "/mediapipe/wasm";

export const CALIBRATION_FRAMES = 100;
export const SMOOTHING_FRAMES = 5;

// EYE SETTINGS
export const INVERT_EYE_DIRECTION = true;
export const EYE_HORIZONTAL_THRESHOLD = 0.12;

// IRIS VERTICAL SETTINGS
export const IRIS_UP_THRESHOLD = 0.12;
export const IRIS_DOWN_THRESHOLD = 0.12;

// HEAD SETTINGS
export const INVERT_HEAD_DIRECTION = false;
export const HEAD_YAW_THRESHOLD = 16;
export const HEAD_YAW_EXIT_THRESHOLD = 11;
export const HEAD_PITCH_UP_THRESHOLD = 16;
export const HEAD_PITCH_DOWN_THRESHOLD = 16;
export const HEAD_VERTICAL_DEAD_ZONE = 5;

// SNAPSHOT SETTINGS
export const STABLE_DIRECTION_FRAMES = 8;
export const HOLD_DURATION = 1200;
export const SNAPSHOT_COOLDOWN = 2000;

// CAMERA
export const CAMERA_WIDTH = 640;
export const CAMERA_HEIGHT = 480;

// IRIS LANDMARKS
export const LEFT_IRIS = [468, 469, 470, 471, 472];
export const RIGHT_IRIS = [473, 474, 475, 476, 477];

// EYE LANDMARKS
export const LEFT_EYE = {
  left: 33,
  right: 133,
  top: 159,
  bottom: 145,
  iris: LEFT_IRIS,
};

export const RIGHT_EYE = {
  left: 362,
  right: 263,
  top: 386,
  bottom: 374,
  iris: RIGHT_IRIS,
};
