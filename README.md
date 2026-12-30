# Hire2Me - Proctoring Test System

Real-time proctoring system using MediaPipe Face Landmarker for eye and head movement detection.

## 🎯 What It Does

- **Eye Tracking**: Detects when student looks away from screen
- **Head Detection**: Monitors head position and rotation
- **Snapshots**: Automatically captures suspicious moments
- **Local Storage**: Saves evidence on user's device

## 📋 Requirements

- Node.js 16+ 
- npm or yarn
- Webcam/Camera
- Modern browser (Chrome, Firefox, Edge)

## 💾 Installation

### Step 1: Clone & Install

```bash
git clone <repository-url>
cd mediapipe-proctoring-test
npm install
```

### Step 2: Download MediaPipe Model

#### **Windows**

1. Create folder for models:
```cmd
mkdir public\models
mkdir public\mediapipe\wasm
```

2. Download model file:
   - Go to: https://storage.googleapis.com/mediapipe-tasks/vision/face_landmarker/face_landmarker.task
   - Or use PowerShell:
```powershell
$ProgressPreference = 'SilentlyContinue'
Invoke-WebRequest -Uri "https://storage.googleapis.com/mediapipe-tasks/vision/face_landmarker/face_landmarker.task" -OutFile "public/models/face_landmarker.task"
```

3. Download WASM files:
```powershell
$url = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
# Download wasm_internal.js and wasm_internal.wasm to public/mediapipe/wasm/
```

#### **Linux**

1. Create folders:
```bash
mkdir -p public/models
mkdir -p public/mediapipe/wasm
```

2. Download model:
```bash
wget -O public/models/face_landmarker.task \
  https://storage.googleapis.com/mediapipe-tasks/vision/face_landmarker/face_landmarker.task
```

3. Download WASM files:
```bash
cd public/mediapipe/wasm

# Download wasm_internal.js
wget https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm/wasm_internal.js

# Download wasm_internal.wasm
wget https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm/wasm_internal.wasm

cd ../../../
```

### Step 3: Folder Structure

After downloading, your `public/` folder should look like:

```
public/
├── models/
│   └── face_landmarker.task    (200+ MB)
│
└── mediapipe/
    └── wasm/
        ├── wasm_internal.js
        └── wasm_internal.wasm
```

### Step 4: Run Project

```bash
npm run dev
```

Then open: http://localhost:5173
