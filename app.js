const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const colorInput = document.getElementById("color");
const sizeInput = document.getElementById("size");
const sizeValue = document.getElementById("sizeValue");
const penBtn = document.getElementById("pen");
const eraserBtn = document.getElementById("eraser");
const undoBtn = document.getElementById("undo");
const clearBtn = document.getElementById("clear");

let drawing = false;
let isEraser = false;
let lastX = 0;
let lastY = 0;
const history = [];
const MAX_HISTORY = 30;

function resizeCanvas() {
  const wrap = canvas.parentElement;
  const dpr = window.devicePixelRatio || 1;
  const width = wrap.clientWidth - 16;
  const height = Math.min(500, Math.max(320, window.innerHeight * 0.55));

  const snapshot = history.length ? history[history.length - 1] : null;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  if (snapshot) {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
    };
    img.src = snapshot;
  }
}

function saveState() {
  if (history.length >= MAX_HISTORY) history.shift();
  history.push(canvas.toDataURL());
}

function undo() {
  if (history.length <= 1) return;
  history.pop();
  const img = new Image();
  img.onload = () => {
    const width = canvas.width / (window.devicePixelRatio || 1);
    const height = canvas.height / (window.devicePixelRatio || 1);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
  };
  img.src = history[history.length - 1];
}

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / (window.devicePixelRatio || 1) / rect.width;
  const scaleY = canvas.height / (window.devicePixelRatio || 1) / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

function startDraw(e) {
  if (e.button !== undefined && e.button !== 0) return;
  drawing = true;
  const { x, y } = getPos(e);
  lastX = x;
  lastY = y;
  ctx.beginPath();
  ctx.moveTo(x, y);
}

function draw(e) {
  if (!drawing) return;
  e.preventDefault();
  const { x, y } = getPos(e);
  const size = Number(sizeInput.value);

  ctx.strokeStyle = isEraser ? "#ffffff" : colorInput.value;
  ctx.lineWidth = isEraser ? size * 2 : size;
  ctx.globalCompositeOperation = isEraser ? "destination-out" : "source-over";

  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);

  lastX = x;
  lastY = y;
}

function endDraw() {
  if (!drawing) return;
  drawing = false;
  ctx.globalCompositeOperation = "source-over";
  ctx.closePath();
  saveState();
}

function setMode(eraser) {
  isEraser = eraser;
  penBtn.classList.toggle("active", !eraser);
  penBtn.setAttribute("aria-pressed", String(!eraser));
  eraserBtn.classList.toggle("active", eraser);
  eraserBtn.setAttribute("aria-pressed", String(eraser));
  canvas.style.cursor = eraser ? "cell" : "crosshair";
}

sizeInput.addEventListener("input", () => {
  sizeValue.textContent = sizeInput.value;
});

penBtn.addEventListener("click", () => setMode(false));
eraserBtn.addEventListener("click", () => setMode(true));
undoBtn.addEventListener("click", undo);
clearBtn.addEventListener("click", () => {
  if (!confirm("キャンバスをすべて消しますか？")) return;
  const width = canvas.width / (window.devicePixelRatio || 1);
  const height = canvas.height / (window.devicePixelRatio || 1);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  saveState();
});

canvas.addEventListener("pointerdown", (e) => {
  canvas.setPointerCapture(e.pointerId);
  startDraw(e);
});
canvas.addEventListener("pointermove", draw);
canvas.addEventListener("pointerup", endDraw);
canvas.addEventListener("pointerleave", endDraw);
canvas.addEventListener("pointercancel", endDraw);

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
saveState();
