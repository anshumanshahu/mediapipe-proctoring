// ============================================
// MEDIAPIPE INITIALIZATION
// ============================================

import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { MODEL_PATH, WASM_PATH } from "./config.js";

export async function initializeLandmarker(landmarkerRef) {
  if (landmarkerRef.current) {
    return landmarkerRef.current;
  }

  const vision = await FilesetResolver.forVisionTasks(
    WASM_PATH
  );

  const options = {
    runningMode: "VIDEO",
    numFaces: 1,
    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: true,
  };

  let landmarker;

  try {
    landmarker = await FaceLandmarker.createFromOptions(
      vision,
      {
        ...options,
        baseOptions: {
          modelAssetPath: MODEL_PATH,
          delegate: "GPU",
        },
      }
    );
  } catch (gpuError) {
    console.warn(
      "GPU initialization failed. Falling back to CPU.",
      gpuError
    );

    landmarker = await FaceLandmarker.createFromOptions(
      vision,
      {
        ...options,
        baseOptions: {
          modelAssetPath: MODEL_PATH,
          delegate: "CPU",
        },
      }
    );
  }

  landmarkerRef.current = landmarker;

  return landmarker;
}
