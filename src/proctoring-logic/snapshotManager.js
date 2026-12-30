// ============================================
// SNAPSHOT MANAGER
// ============================================

export function downloadSnapshot(blob, filename) {
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export async function saveSnapshot(
  videoRef,
  canvasRef,
  eventDirection,
  eye,
  head,
  directoryRef,
  snapshotUrlsRef,
  snapshotsRef,
  setSnapshots
) {
  const video = videoRef.current;
  const canvas = canvasRef.current;

  if (!video || !canvas || !video.videoWidth) {
    return;
  }

  const context = canvas.getContext("2d");

  if (!context) return;

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  context.save();

  context.translate(canvas.width, 0);
  context.scale(-1, 1);

  context.drawImage(
    video,
    0,
    0,
    canvas.width,
    canvas.height
  );

  context.restore();

  context.fillStyle = "rgba(0,0,0,0.78)";
  context.fillRect(0, 0, canvas.width, 110);

  context.fillStyle = "#ffffff";
  context.font = "bold 24px Arial";

  context.fillText(
    `Suspicious movement: ${eventDirection}`,
    20,
    35
  );

  context.font = "18px Arial";
  context.fillText(`Eye: ${eye}`, 20, 67);
  context.fillText(`Head: ${head}`, 20, 95);

  const timestamp = new Date();

  const filename =
    `proctoring_${eventDirection}_` +
    timestamp.toISOString().replace(/[:.]/g, "-") +
    ".jpg";

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.88);
  });

  if (!blob) {
    throw new Error("Unable to create snapshot.");
  }

  if (directoryRef.current) {
    try {
      const fileHandle =
        await directoryRef.current.getFileHandle(
          filename,
          { create: true }
        );

      const writable = await fileHandle.createWritable();

      await writable.write(blob);
      await writable.close();
    } catch (saveError) {
      console.error("Folder save failed:", saveError);
      downloadSnapshot(blob, filename);
    }
  } else {
    downloadSnapshot(blob, filename);
  }

  const imageUrl = URL.createObjectURL(blob);

  snapshotUrlsRef.current.add(imageUrl);

  const newSnapshot = {
    id: `${Date.now()}-${Math.random()}`,
    filename,
    direction: eventDirection,
    timestamp: timestamp.toLocaleTimeString(),
    url: imageUrl,
  };

  snapshotsRef.current = [
    newSnapshot,
    ...snapshotsRef.current,
  ];

  setSnapshots(snapshotsRef.current);
}

export async function chooseSnapshotFolder(directoryRef, setSavingMode, setError) {
  if (!("showDirectoryPicker" in window)) {
    setSavingMode("DOWNLOAD");

    setError(
      "Folder picker unavailable. Using browser downloads."
    );

    return;
  }

  try {
    const directory = await window.showDirectoryPicker({
      mode: "readwrite",
    });

    directoryRef.current = directory;

    setSavingMode("FOLDER");
    setError("");

  } catch (folderError) {
    if (folderError.name !== "AbortError") {
      console.error(folderError);

      setError("Could not access selected folder.");
    }
  }
}
