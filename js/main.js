
import { startCamera, stopCamera, isLive } from "./camera.js?v=2";

const video = document.getElementById("video");
const statusText = document.getElementById("status");
const info = document.getElementById("info");
const startButton = document.getElementById("startButton");
const switchButton = document.getElementById("switchButton");
const fullButton = document.getElementById("fullButton");

let facing = "user";
let wantOn = false;
let running = false;
let busy = false;
let attempt = 0;
let wakeLock = null;
let locking = false;

const nameOf = (value) => (value === "environment" ? "Rear" : "Front");

function errorMessage(error) {
  switch (error.name) {
    case "NotAllowedError":
      return "Camera blocked. Allow it in the site settings (icon beside the address), then tap Start.";
    case "NotFoundError":
      return "No camera found.";
    case "NotReadableError":
      return "Camera is busy. Close other camera apps and try again.";
    case "OverconstrainedError":
      return "This camera does not support the requested settings.";
    case "UnsupportedError":
    case "SecurityError":
      return "Camera unavailable. Open the https link in Chrome, not inside another app.";
    default:
      return "Camera error: " + error.name;
  }
}

function render() {
  startButton.disabled = busy;
  startButton.textContent = running ? "Stop" : "Start";
  switchButton.disabled = busy;
  switchButton.textContent = facing === "user" ? "Use rear" : "Use front";
  video.classList.toggle("mirrored", facing === "user");
}

function showSize() {
  info.textContent = running && video.videoWidth
    ? `${nameOf(facing)} · ${video.videoWidth}×${video.videoHeight}`
    : "";
}

function release(message) {
  attempt += 1;
  stopCamera(video);
  running = false;
  busy = false;
  wakeLock?.release().catch(() => {});
  wakeLock = null;
  statusText.textContent = message;
  showSize();
  render();
}

function cameraEnded() {
  wantOn = false;
  release("Camera stopped. Tap Start.");
}

async function start(wanted, retries = 0) {
  const previous = facing;
  const wasRunning = running;
  const mine = ++attempt;
  wantOn = true;
  busy = true;
  running = false;
  facing = wanted;
  statusText.textContent = `Opening ${nameOf(wanted).toLowerCase()} camera…`;
  showSize();
  render();

  try {
    const opened = await open(wanted);
    if (mine !== attempt) return;
    if (!opened) {
      wantOn = false;
      return release("Camera did not start. Tap Start.");
    }
  } catch (error) {
    if (mine !== attempt) return;

    if (retries > 0 && ["NotReadableError", "AbortError"].includes(error.name)) {
      await new Promise((done) => setTimeout(done, 700));
      if (mine === attempt) return start(wanted, retries - 1);
      return;
    }

    facing = previous;
    let restored = false;

    if (wasRunning && previous !== wanted) {
      restored = await open(previous).catch(() => false);
      if (mine !== attempt) return;
    }

    if (!restored) {
      wantOn = false;
      return release(errorMessage(error));
    }

    statusText.textContent =
      `Could not open ${nameOf(wanted).toLowerCase()} camera. ${errorMessage(error)}`;
  }

  busy = false;
  render();
}

async function open(wanted) {
  const result = await startCamera(video, wanted, cameraEnded);
  if (!result) return false;

  running = true;
  facing = result.facing;
  statusText.textContent = result.facing === wanted
    ? "Camera on"
    : `Phone gave the ${nameOf(result.facing).toLowerCase()} camera instead.`;

  showSize();
  keepAwake();
  return true;
}

async function keepAwake() {
  if (!("wakeLock" in navigator) || locking || (wakeLock && !wakeLock.released)) return;

  locking = true;

  try {
    const lock = await navigator.wakeLock.request("screen");
    if (running) wakeLock = lock;
    else lock.release().catch(() => {});
  } catch {
    // Optional: the screen may dim, but the camera still works.
  }

  locking = false;
}

function pause() {
  if (running || busy) release("Camera paused");
}

function resume() {
  if (document.hidden || !wantOn || busy) return;

  if (!running) {
    start(facing, 3);
    return;
  }

  if (!isLive()) {
    cameraEnded();
    return;
  }

  video.play().catch(() => {
    if (running && !busy) start(facing, 3);
  });

  keepAwake();
}

function enterFullScreen() {
  document.documentElement.requestFullscreen?.({ navigationUI: "hide" })?.catch(() => {});
}

startButton.addEventListener("click", () => {
  if (running) {
    wantOn = false;
    release("Camera off");
    return;
  }

  enterFullScreen();
  start(facing);
});

switchButton.addEventListener("click", () => {
  const other = facing === "user" ? "environment" : "user";

  if (running) {
    start(other);
    return;
  }

  facing = other;
  render();
});

fullButton.hidden = !document.documentElement.requestFullscreen;

fullButton.addEventListener("click", () => {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else {
    enterFullScreen();
  }
});

document.addEventListener("fullscreenchange", () => {
  fullButton.textContent = document.fullscreenElement ? "Exit full" : "Full screen";
});

video.addEventListener("loadedmetadata", showSize);
video.addEventListener("resize", showSize);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
  else resume();
});

window.addEventListener("pagehide", pause);
window.addEventListener("pageshow", resume);

statusText.textContent = "Tap Start and allow the camera.";
startButton.disabled = false;
render();
