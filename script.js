const canvas = document.querySelector("#sky");
const ctx = canvas.getContext("2d");
let width = 0;
let height = 0;
let pointer = { x: 0.5, y: 0.5 };
let audioContext;
let oscillator;

function resize() {
  width = canvas.width = window.innerWidth * window.devicePixelRatio;
  height = canvas.height = window.innerHeight * window.devicePixelRatio;
}

function draw() {
  const px = pointer.x * width;
  const py = pointer.y * height;
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#101637");
  gradient.addColorStop(0.52, "#1d2b91");
  gradient.addColorStop(0.78, "#bc6076");
  gradient.addColorStop(1, "#eaa185");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(px, py, 0, px, py, width * 0.45);
  glow.addColorStop(0, "rgba(111, 137, 255, .2)");
  glow.addColorStop(1, "rgba(111, 137, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  requestAnimationFrame(draw);
}

function updateClock() {
  const now = new Date();
  document.querySelector("#clock").textContent = now.toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

document.addEventListener("pointermove", (event) => {
  pointer = { x: event.clientX / window.innerWidth, y: event.clientY / window.innerHeight };
});

document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => document.querySelector(button.dataset.scroll).scrollIntoView());
});

const soundToggle = document.querySelector(".sound-toggle");
soundToggle.addEventListener("click", () => {
  const active = soundToggle.getAttribute("aria-pressed") !== "true";
  soundToggle.setAttribute("aria-pressed", active);
  document.querySelector(".sound-label").textContent = active ? "Sound on" : "Sound off";

  if (active) {
    audioContext = audioContext || new AudioContext();
    oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 72;
    gain.gain.value = 0.025;
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
  } else if (oscillator) {
    oscillator.stop();
    oscillator = null;
  }
});

const overlay = document.querySelector(".ritual-overlay");
let timer;
document.querySelector(".begin-button").addEventListener("click", () => {
  let seconds = 60;
  overlay.classList.add("active");
  overlay.setAttribute("aria-hidden", "false");
  document.querySelector("#countdown").textContent = seconds;
  clearInterval(timer);
  timer = setInterval(() => {
    seconds -= 1;
    document.querySelector("#countdown").textContent = seconds;
    if (seconds <= 0) clearInterval(timer);
  }, 1000);
});
document.querySelector(".close-overlay").addEventListener("click", () => {
  overlay.classList.remove("active");
  overlay.setAttribute("aria-hidden", "true");
  clearInterval(timer);
});

window.addEventListener("resize", resize);
resize();
draw();
updateClock();
setInterval(updateClock, 1000);
