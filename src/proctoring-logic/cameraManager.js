// ============================================
// CAMERA MANAGER
// ============================================

import { CAMERA_WIDTH, CAMERA_HEIGHT } from "./config.js";

export async function startCamera(videoRef, streamRef, setCameraReady) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Camera access is not supported.");
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: "user",
      width: { ideal: CAMERA_WIDTH },
      height: { ideal: CAMERA_HEIGHT },
      frameRate: {
        ideal: 30,
        max: 30,
      },
    },
    audio: false,
  });

  streamRef.current = stream;

  const video = videoRef.current;

  if (!video) {
    throw new Error("Camera video element not found.");
  }

  video.srcObject = stream;

  if (video.readyState < 1) {
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;

      video.onerror = () => {
        reject(new Error("Unable to load camera video."));
      };
    });
  }

  await video.play();

  setCameraReady(true);
}

export function stopCamera(videoRef, streamRef, setCameraReady) {
  if (streamRef.current) {
    streamRef.current.getTracks().forEach((track) => {
      track.stop();
    });

    streamRef.current = null;
  }

  if (videoRef.current) {
    videoRef.current.srcObject = null;
  }

  setCameraReady(false);
}
