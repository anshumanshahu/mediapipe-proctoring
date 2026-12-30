# Proctoring Logic Module

Professional structure for Hire2Me proctoring system with separated concerns. Supports two component implementations.

## 📁 File Structure

```
proctoring-logic/
├── VERSION 1 (App.jsx/App.js)
│   ├── config.js                 # Constants & configuration v1
│   ├── mathHelpers.js           # Math utilities v1
│   ├── eyeTracking.js           # Eye tracking v1
│   ├── headTracking.js          # Head tracking v1
│   ├── mediapigeInitializer.js  # MediaPipe init v1
│   ├── cameraManager.js         # Camera manager v1
│   └── snapshotManager.js       # Snapshot handler v1
│
├── VERSION 2 (ProctoringTest.jsx)
│   ├── config-v2.js             # Constants & configuration v2
│   ├── mathHelpers-v2.js        # Math utilities v2
│   ├── eyeTracking-v2.js        # Eye tracking v2
│   ├── headTracking-v2.js       # Head tracking v2
│   ├── mediapigeInitializer-v2.js # MediaPipe init v2
│   └── movementProcessor.js     # Movement & snapshots v2
│
├── index.js                      # Central export file
└── README.md                     # This file
```

## 🎯 Version 1 (App.jsx) Modules

### config.js
- 50+ constants (thresholds, landmarks, paths)
- Iris indices: LEFT_IRIS, RIGHT_IRIS
- Eye landmarks: LEFT_EYE, RIGHT_EYE
- Calibration settings: CALIBRATION_FRAMES, SMOOTHING_FRAMES

### mathHelpers.js
- `median()` - Calculate median for smoothing
- `averageLandmark()` - Average landmark positions

### eyeTracking.js
- `getEyePosition()` - Normalize iris position in eye
- `getEyeGaze()` - Combined gaze from both eyes
- `classifyEyeDirection()` - Classify as UP/DOWN/LEFT/RIGHT/NORMAL

### headTracking.js
- `readMatrixValue()` - Extract matrix values
- `getHeadPose()` - Calculate yaw/pitch/roll
- `classifyHeadDirection()` - Classify head movement

### mediapigeInitializer.js
- `initializeLandmarker()` - GPU/CPU fallback

### cameraManager.js
- `startCamera()` - Request & start stream
- `stopCamera()` - Stop & cleanup

### snapshotManager.js
- `saveSnapshot()` - Capture with overlay
- `downloadSnapshot()` - Download to browser
- `chooseSnapshotFolder()` - Folder picker

## 🎯 Version 2 (ProctoringTest.jsx) Modules

### config-v2.js
- Alternative constants set
- Different thresholds & timings
- Same landmark indices with _V2 suffix

### mathHelpers-v2.js
- `median()` - Alternative median calculation
- `averageIris()` - Iris averaging

### eyeTracking-v2.js
- `getIrisPosition()` - Normalized iris position
- `classifyEyeDirectionV2()` - Eye classification

### headTracking-v2.js
- `getHeadPoseV2()` - Head rotation calculation
- `classifyHeadDirectionV2()` - Head classification

### mediapigeInitializer-v2.js
- `initializeDetectorV2()` - CPU-only initialization

### movementProcessor.js
- `processMovement()` - Movement persistence & cooldown
- `saveSnapshotV2()` - Snapshot capture
- `chooseSnapshotFolderV2()` - Folder selection

## 🔄 Usage Examples

### App.jsx (Version 1)
```javascript
import {
  CALIBRATION_FRAMES,
  getEyeGaze,
  classifyEyeDirection,
} from "./proctoring-logic/config.js";
```

### ProctoringTest.jsx (Version 2)
```javascript
import { CONFIG_V2 } from "./proctoring-logic/config-v2.js";
import { getIrisPosition } from "./proctoring-logic/eyeTracking-v2.js";
import { processMovement } from "./proctoring-logic/movementProcessor.js";
```

## ✨ Benefits

- **Modularity** - Each function in separate file
- **Reusability** - Use functions across components
- **Testability** - Pure functions = easy unit testing
- **Maintainability** - Change logic in one place
- **Scalability** - Support multiple implementations
- **Version Control** - Two variants for comparison
