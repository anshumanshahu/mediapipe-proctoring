// ============================================
// MOVEMENT PROCESSOR
// ============================================
// Handles movement detection and snapshot triggering

export async function processMovement(
  currentDirection,
  eye,
  head,
  movementStart,
  lastSnapshotTime,
  busyRef,
  config,
  saveSnapshotFn
) {
  const now = performance.now() / 1000;

  const directions = ["LEFT", "RIGHT", "UP", "DOWN"];

  if (!directions.includes(currentDirection)) {
    movementStart.current = {};
    return "NORMAL";
  }

  const requiredDuration =
    currentDirection === "LEFT" ||
    currentDirection === "RIGHT"
      ? config.HORIZONTAL_HOLD_SECONDS
      : config.VERTICAL_HOLD_SECONDS;

  Object.keys(movementStart.current).forEach((key) => {
    if (key !== currentDirection) {
      delete movementStart.current[key];
    }
  });

  if (movementStart.current[currentDirection] === undefined) {
    movementStart.current[currentDirection] = now;
  }

  const duration =
    now - movementStart.current[currentDirection];

  const lastTime =
    lastSnapshotTime.current[currentDirection] || 0;

  const cooldownReady =
    now - lastTime >= config.SNAPSHOT_COOLDOWN;

  if (
    duration >= requiredDuration &&
    cooldownReady &&
    !busyRef.current
  ) {
    busyRef.current = true;

    try {
      await saveSnapshotFn(currentDirection, eye, head);

      lastSnapshotTime.current[currentDirection] = now;
      movementStart.current[currentDirection] = now;
    } finally {
      busyRef.current = false;
    }
  }

  return `${currentDirection} - ${duration.toFixed(1)}s`;
}

export async function saveSnapshotV2(
  videoRef,
  direction,
  eye,
  head,
  directoryRef,
  setSnapshots,
  setMessage
) {
  const video = videoRef.current;

  if (!video || !video.videoWidth) return;

  const width = video.videoWidth;
  const height = video.videoHeight;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");

  ctx.drawImage(video, 0, 0, width, height);

  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.fillRect(0, 0, width, 115);

  ctx.fillStyle = "#ff3333";
  ctx.font = "bold 26px Arial";
  ctx.fillText(`FLAGGED MOVEMENT: ${direction}`, 20, 35);

  ctx.fillStyle = "#ffffff";
  ctx.font = "20px Arial";
  ctx.fillText(`EYE: ${eye} | HEAD: ${head}`, 20, 70);
  ctx.fillText(timestamp, 20, 100);

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.9)
  );

  if (!blob) return;

  const filename = `${direction}_${timestamp}.jpg`;

  try {
    if (directoryRef.current) {
      const fileHandle =
        await directoryRef.current.getFileHandle(
          filename,
          { create: true }
        );

      const writable = await fileHandle.createWritable();

      await writable.write(blob);
      await writable.close();
    } else {
      // Fallback for browsers without File System Access API.
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = filename;
      link.click();

      URL.revokeObjectURL(url);
    }

    setSnapshots((previous) => [
      {
        filename,
        direction,
        time: new Date().toLocaleTimeString(),
      },
      ...previous,
    ]);

    setMessage(`SNAPSHOT SAVED: ${direction}`);

  } catch (err) {
    console.error("Snapshot error:", err);
    setMessage("SNAPSHOT SAVE FAILED");
  }
}

export async function chooseSnapshotFolderV2(
  directoryRef,
  setMessage
) {
  if (!("showDirectoryPicker" in window)) {
    setMessage(
      "Folder picker unavailable. Snapshots will download instead."
    );
    return;
  }

  try {
    directoryRef.current =
      await window.showDirectoryPicker({
        mode: "readwrite",
      });
  } catch (err) {
    if (err.name !== "AbortError") {
      console.error(err);
      setMessage("Could not access selected folder.");
    }
  }
}
