const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
function draw() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    d = Math.min(2, devicePixelRatio);
  canvas.width = w * d;
  canvas.height = h * d;
  ctx.scale(d, d);
  const g = ctx.createLinearGradient(0, 0, w, 0);
  ["#4737ff", "#887bff", "#467bff", "#20c4f5", "#475dff", "#7935ff"].forEach(
    (v, i) => g.addColorStop(i / 5, v),
  );
  ctx.strokeStyle = g;
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 95; i++) {
      const t = i / 95;
      ctx.beginPath();
      ctx.globalAlpha = 0.12 + 0.4 * t * t;
      ctx.lineWidth = 0.68;
      for (let x = 0; x <= w + 4; x += 3) {
        const u = x / w;
        const y =
          h *
          (0.49 +
            0.23 * Math.cos((u - 0.49) * 6.5 + t * 1.35 + j * 0.79 - 0.9) +
            0.12 * Math.sin(11 * u + t * 2 + j * 0.8) +
            t * 0.25 +
            j * 0.05);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
}
draw();
window.addEventListener("resize", draw);
