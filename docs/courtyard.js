const about = document.querySelector("#about-list");
for (const line of profile.about) {
  const item = document.createElement("li");
  item.textContent = line;
  about.append(item);
}

const pins = document.querySelector("#pins-list");
for (const { title, url, description } of profile.pins) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  const note = document.createElement("span");
  link.href = url;
  link.textContent = title;
  note.textContent = description;
  link.append(note);
  item.append(link);
  pins.append(item);
}

const courtyard = document.querySelector(".courtyard");
const canvas = document.querySelector("#leaves");
const ctx = canvas.getContext("2d");

if (ctx) {
  const motion = document.querySelector("#motion");
  const scatter = document.querySelector("#scatter");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["#f6c769", "#9cddba", "#d68d69", "#edbb82"];
  const leaves = Array.from({ length: 36 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    size: 5 + Math.random() * 9,
    fall: 20 + Math.random() * 28,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - .5) * 1.8,
    phase: Math.random() * Math.PI * 2,
    color: colors[i % colors.length],
    vx: 0,
    vy: 0,
  }));
  let width = 1;
  let height = 1;
  let pointer = null;
  let paused = true;
  let frame = 0;
  let lastTime = 0;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const leaf of leaves) {
      ctx.save();
      ctx.translate(leaf.x * width, leaf.y * height);
      ctx.rotate(leaf.angle);
      ctx.scale(leaf.size, leaf.size);
      ctx.fillStyle = leaf.color;
      ctx.globalAlpha = .85;
      ctx.beginPath();
      ctx.moveTo(-1, 0);
      ctx.quadraticCurveTo(-.1, -.85, 1, -.1);
      ctx.quadraticCurveTo(.25, .64, -1, 0);
      ctx.fill();
      ctx.strokeStyle = "#18264e";
      ctx.lineWidth = .065;
      ctx.beginPath();
      ctx.moveTo(-.76, 0);
      ctx.quadraticCurveTo(0, .06, .65, -.08);
      ctx.stroke();
      ctx.restore();
    }
  }

  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }

  function repel(x, y, radius, force) {
    for (const leaf of leaves) {
      const dx = leaf.x * width - x;
      const dy = leaf.y * height - y;
      const distance = Math.hypot(dx, dy);
      if (distance >= radius) continue;
      const strength = (1 - distance / radius) * force;
      const angle = distance ? Math.atan2(dy, dx) : leaf.angle;
      leaf.vx += Math.cos(angle) * strength;
      leaf.vy += Math.sin(angle) * strength;
    }
  }

  function animate(time) {
    const dt = lastTime ? Math.min((time - lastTime) / 1000, .04) : 0;
    lastTime = time;
    if (pointer) repel(pointer.x, pointer.y, 130, 1050 * dt);
    for (const leaf of leaves) {
      leaf.phase += dt * 1.4;
      leaf.angle += dt * leaf.spin;
      leaf.x += (Math.sin(leaf.phase) * 20 + leaf.vx) * dt / width;
      leaf.y += (leaf.fall + leaf.vy) * dt / height;
      leaf.vx *= Math.exp(-3.8 * dt);
      leaf.vy *= Math.exp(-3.8 * dt);
      if (leaf.x < -.05) leaf.x = 1.05;
      if (leaf.x > 1.05) leaf.x = -.05;
      if (leaf.y > 1.06) {
        leaf.y = -.06;
        leaf.x = Math.random();
      }
    }
    draw();
    frame = requestAnimationFrame(animate);
  }

  function setPaused(next) {
    paused = next;
    courtyard.classList.toggle("is-paused", paused);
    courtyard.classList.toggle("motion-enabled", !paused);
    motion.textContent = paused ? "Play motion" : "Pause motion";
    scatter.disabled = paused;
    cancelAnimationFrame(frame);
    pointer = null;
    lastTime = 0;
    if (!paused) frame = requestAnimationFrame(animate);
  }

  function trackPointer(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  courtyard.addEventListener("pointermove", (event) => {
    if (!paused && event.pointerType !== "touch") trackPointer(event);
  });
  courtyard.addEventListener("pointerleave", () => { pointer = null; });
  courtyard.addEventListener("pointerdown", (event) => {
    if (paused || event.target.closest("a, button")) return;
    trackPointer(event);
    repel(pointer.x, pointer.y, 190, 290);
    if (event.pointerType === "touch") pointer = null;
  });
  scatter.addEventListener("click", () => repel(width / 2, height / 2, Math.hypot(width, height) / 2, 350));
  motion.addEventListener("click", () => setPaused(!paused));
  preference.addEventListener("change", () => setPaused(preference.matches));
  new ResizeObserver(resize).observe(courtyard);
  resize();
  setPaused(preference.matches);
  document.querySelector(".controls").hidden = false;
}
