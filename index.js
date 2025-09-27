let mediaRecorder;
let recordedChunks = [];
const preview = document.getElementById("preview");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const downloadBtn = document.getElementById("downloadBtn");
const screenBtn = document.getElementById("screenBtn");
const cameraBtn = document.getElementById("cameraBtn");

let currentStream;

async function startScreenRecording() {
  stopCurrentStream();
  try {
    const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const combinedStream = new MediaStream([
      ...screenStream.getTracks(),
      ...audioStream.getTracks()
    ]);

    currentStream = combinedStream;
    preview.srcObject = combinedStream;
    setupRecorder(combinedStream);
  } catch (err) {
    console.error("Error accessing screen or audio:", err);
  }
}

async function startCameraRecording() {
  stopCurrentStream();
  currentStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  preview.srcObject = currentStream;
  setupRecorder(currentStream);
}

function stopCurrentStream() {
  if (currentStream) {
    currentStream.getTracks().forEach(track => track.stop());
  }
}

function setupRecorder(stream) {
  mediaRecorder = new MediaRecorder(stream);
  recordedChunks = [];

  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) recordedChunks.push(e.data);
  };

  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);

    preview.srcObject = null;
    preview.src = url;
    preview.controls = true;
    preview.play();

    downloadBtn.href = url;
    downloadBtn.hidden = false;
  };
}

startBtn.addEventListener("click", () => {
  if (mediaRecorder) {
    mediaRecorder.start();
    startBtn.disabled = true;
    stopBtn.disabled = false;
    downloadBtn.hidden = true;
  }
});

stopBtn.addEventListener("click", () => {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
    startBtn.disabled = false;
    stopBtn.disabled = true;
  }
});

screenBtn.addEventListener("click", startScreenRecording);
cameraBtn.addEventListener("click", startCameraRecording);
