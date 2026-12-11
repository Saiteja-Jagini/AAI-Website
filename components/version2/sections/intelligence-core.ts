/**
 * Canvas animation for the Palette3 hero. A few hundred points in 3D tell the
 * story in three shapes: scattered (a drifting cloud), connected (an orbiting
 * globe) and working (an ordered, layered system). Palette1 labels orbit the globe.
 */

import { drawHeroIcon } from "./hero-icons";

type Point = [number, number, number];
type Link = [number, number];

const random = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

function scattered(count: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const radius = 0.35 + random(i) * 1.35;
    const around = random(i + 1000) * Math.PI * 2;
    const up = Math.acos(2 * random(i + 2000) - 1);
    return [radius * Math.sin(up) * Math.cos(around) * 1.25, radius * Math.cos(up), radius * Math.sin(up) * Math.sin(around)];
  });
}

/** Points spread evenly over a globe. */
function globe(count: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const around = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(around) * ring, y, Math.sin(around) * ring];
  });
}

/** Four evenly filled plates, stacked. */
function layers(count: number, evenPlates = false): Point[] {
  const perLayer = Math.ceil(count / 4);
  const side = Math.ceil(Math.sqrt(perLayer));
  let rows = Math.floor(Math.sqrt(perLayer));
  while (rows > 1 && perLayer % rows !== 0) rows--;
  const columns = perLayer / rows;
  return Array.from({ length: count }, (_, i) => {
    const layer = Math.floor(i / perLayer);
    const at = i % perLayer;
    const across = evenPlates ? columns : side;
    const deep = evenPlates ? rows : side;
    const x = ((at % across) / (across - 1) - 0.5) * 1.6;
    const z = (Math.floor(at / across) / Math.max(1, deep - 1) - 0.5) * 1.6;
    return [x, (layer / 3 - 0.5) * 1.35, z];
  });
}

/** Joins each point to its closest neighbours. */
function neighbours(points: Point[], each: number): Link[] {
  const seen = new Set<string>();
  const links: Link[] = [];
  points.forEach((point, i) => {
    points
      .map((other, j) => [j, (point[0] - other[0]) ** 2 + (point[1] - other[1]) ** 2 + (point[2] - other[2]) ** 2])
      .filter(([j]) => j !== i)
      .sort((a, b) => a[1] - b[1])
      .slice(0, each)
      .forEach(([j]) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        links.push([i, j]);
      });
  });
  return links;
}

export function startIntelligenceCore(canvas: HTMLCanvasElement, tags: readonly (readonly string[])[], nanobots = false, opening?: { bounds: HTMLElement; progress: () => number }) {
  const context = canvas.getContext("2d");
  if (!context) return { stop: () => {}, setStage: () => {} };

  const style = getComputedStyle(canvas);
  const color = (name: string) => style.getPropertyValue(name).trim();
  let accent = color("--lavender");
  let gold = color("--gold");
  let text = color("--mist");
  let soft = color("--muted");
  let panel = color("--panel");
  const font = style.fontFamily;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let shapes: Point[][] = [];
  let links: Link[][] = [];
  let now: Point[] = [];
  let screen: { x: number; y: number; depth: number }[] = [];
  /** How strongly each shape's links show, so they cross-fade. */
  const strength = [0, 0, 0];
  let stage = 0;
  let frame = 0;
  let previous = 0;
  let time = 0;
  let visible = true;
  let yaw = 0;
  let pitch = 0;
  const pointer = { x: -9999, y: -9999 };
  const logo: { x: number; y: number }[] = [];
  const logoImage = opening ? new Image() : null;
  if (logoImage) {
    logoImage.onload = () => {
      const mask = document.createElement("canvas");
      mask.width = logoImage.naturalWidth; mask.height = logoImage.naturalHeight;
      const ctx = mask.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(logoImage, 0, 0);
      const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
      for (let y = 0; y < mask.height; y += 2) for (let x = 0; x < mask.width; x += 2) {
        if (pixels[(y * mask.width + x) * 4 + 3] > 170) logo.push({ x: x / mask.width - 0.5, y: (y - mask.height / 2) / mask.width });
      }
      run();
    };
    logoImage.src = "/logo.png";
  }

  const draw = (elapsed: number) => {
    // Matches the layout: from here up the headline sits to the left.
    const wide = window.innerWidth >= 1024;
    const centre = { x: width * (wide && !nanobots ? 0.72 : 0.5), y: height * 0.5 };
    const radius = Math.min(height * 0.33, width * (wide && !nanobots ? 0.2 : 0.28));
    const follow = still ? 1 : Math.min(1, elapsed * 2.2);

    const targetYaw = pointer.x > -999 ? (pointer.x / width - 0.5) * 0.7 : 0;
    const targetPitch = pointer.y > -999 ? (pointer.y / height - 0.5) * 0.35 : 0;
    yaw += (targetYaw - yaw) * follow;
    pitch += (targetPitch - pitch) * follow;

    const equatorial = nanobots && stage === 1;
    const equatorRotation = still ? 0 : time * 0.32;
    const spin = equatorial ? equatorRotation : time * 0.16 + yaw;
    const tilt = equatorial ? 0 : -0.32 + pitch;
    const project = ([x, y, z]: Point) => {
      const x1 = x * Math.cos(spin) - z * Math.sin(spin);
      const z1 = x * Math.sin(spin) + z * Math.cos(spin);
      const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
      const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
      const scale = 3.2 / (3.2 + z2);
      return { x: centre.x + x1 * radius * scale, y: centre.y + y1 * radius * scale, depth: scale };
    };

    const canvasBox = canvas.getBoundingClientRect();
    const bounds = opening?.bounds.getBoundingClientRect();
    const offsetX = bounds ? bounds.left - canvasBox.left : 0;
    const offsetY = bounds ? bounds.top - canvasBox.top : 0;
    const progress = opening ? opening.progress() : 1;
    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    context.save();
    context.translate(offsetX, offsetY);

    // Soft light behind the shape.
    context.globalAlpha = nanobots ? 0.04 : 0.22 + 0.06 * Math.sin(time * 1.4);
    const glow = context.createRadialGradient(centre.x, centre.y, 0, centre.x, centre.y, radius * 1.7);
    glow.addColorStop(0, accent);
    // The same colour, fully clear: fading to "transparent" turns grey.
    glow.addColorStop(1, `${accent}00`);
    context.fillStyle = glow;
    context.fillRect(centre.x - radius * 1.7, centre.y - radius * 1.7, radius * 3.4, radius * 3.4);

    // Orbits with a travelling light.
    for (let orbit = 0; orbit < (nanobots ? 0 : 3); orbit++) {
      const lean = orbit * 1.05 - 0.9;
      const at = (angle: number): Point => {
        const r = 1.42 + orbit * 0.14;
        return [Math.cos(angle) * r, Math.sin(angle) * r * Math.sin(lean) * 0.55, Math.sin(angle) * r * Math.cos(lean)];
      };
      context.globalAlpha = 0.16 + strength[1] * 0.12;
      context.strokeStyle = accent;
      context.lineWidth = 1;
      context.beginPath();
      for (let step = 0; step <= 72; step++) {
        const point = project(at((step / 72) * Math.PI * 2));
        if (step) context.lineTo(point.x, point.y);
        else context.moveTo(point.x, point.y);
      }
      context.stroke();
      for (let tail = 0; tail < 14; tail++) {
        const point = project(at(time * (0.55 + orbit * 0.17) + orbit * 2 - tail * 0.035));
        context.globalAlpha = (1 - tail / 14) * 0.9;
        context.fillStyle = gold;
        context.beginPath();
        context.arc(point.x, point.y, (2.8 - tail * 0.15) * point.depth, 0, Math.PI * 2);
        context.fill();
      }
    }

    // Each point glides to its place in the current shape, some sooner than others.
    now.forEach((point, i) => {
      const target = shapes[stage][i];
      const pace = still ? 1 : Math.min(1, elapsed * (1.4 + random(i + 7) * 2.4));
      const drift = equatorial ? 0 : stage === 0 && !still ? 0.1 : 0.008;
      point[0] += (target[0] + Math.sin(time * 0.7 + i) * drift - point[0]) * pace;
      point[1] += (target[1] + Math.cos(time * 0.6 + i * 1.7) * drift - point[1]) * pace;
      point[2] += (target[2] + Math.sin(time * 0.5 + i * 0.4) * drift - point[2]) * pace;
      if (equatorial) {
        for (let axis = 0; axis < 3; axis++) {
          if (Math.abs(target[axis] - point[axis]) < 0.0001) point[axis] = target[axis];
        }
      }
      const flat = project(point);
      const dx = flat.x - pointer.x;
      const dy = flat.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (nanobots && stage === 1 && distance < 105) {
        // Scatter only nearby sphere dots. Independent directions avoid a ring-shaped hole.
        const influence = (1 - distance / 105) ** 2;
        const angle = random(i + 5100) * Math.PI * 2;
        const scatter = influence * (22 + random(i + 6100) * 42);
        flat.x += Math.cos(angle) * scatter;
        flat.y += Math.sin(angle) * scatter;
      } else if (distance < 100 && distance > 0) {
        const push = (1 - distance / 100) ** 2 * 38;
        flat.x += (dx / distance) * push;
        flat.y += (dy / distance) * push;
      }
      if (opening && logo.length && progress < 1) {
        const mark = logo[Math.floor(i * logo.length / now.length)];
        const markWidth = Math.min(canvas.clientWidth * 0.82, 1220);
        const x = canvas.clientWidth * 0.54 + mark.x * markWidth - offsetX;
        const y = canvas.clientHeight * 0.5 + mark.y * markWidth - offsetY;
        flat.x = x + (flat.x - x) * progress;
        flat.y = y + (flat.y - y) * progress;
        flat.depth = 1 + (flat.depth - 1) * progress;
      }
      screen[i] = flat;
    });

    links.forEach((set, shape) => {
      strength[shape] += ((shape === stage ? 1 : 0) - strength[shape]) * (still ? 1 : Math.min(1, elapsed * (shape === stage ? 1.3 : 6)));
      if (Math.abs((shape === stage ? 1 : 0) - strength[shape]) < 0.001) strength[shape] = shape === stage ? 1 : 0;
      if (strength[shape] < 0.02 || nanobots) return;
      context.strokeStyle = accent;
      context.lineWidth = 1;
      for (const [a, b] of set) {
        const depth = (screen[a].depth + screen[b].depth) / 2;
        context.globalAlpha = strength[shape] * Math.max(0, depth - 0.65) * (nanobots ? 0.28 : shape === 0 ? 0.35 : 0.85);
        context.beginPath();
        context.moveTo(screen[a].x, screen[a].y);
        context.lineTo(screen[b].x, screen[b].y);
        context.stroke();
      }
      // Signals running along the links.
      if (nanobots || shape === 0) return;
      for (let signal = 0; signal < 26; signal++) {
        const run = time * (0.5 + random(signal) * 0.7) + random(signal + 50);
        const [a, b] = set[Math.floor(random(signal * 31 + Math.floor(run)) * set.length)];
        const along = run % 1;
        const x = screen[a].x + (screen[b].x - screen[a].x) * along;
        const y = screen[a].y + (screen[b].y - screen[a].y) * along;
        context.fillStyle = gold;
        context.globalAlpha = strength[shape] * 0.22;
        context.beginPath();
        context.arc(x, y, 7, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = strength[shape];
        context.beginPath();
        context.arc(x, y, 2.2, 0, Math.PI * 2);
        context.fill();
      }
    });

    screen.forEach((point, i) => {
      context.globalAlpha = Math.min(1, Math.max(0.15, (point.depth - 0.65) * 1.7));
      if (nanobots) {
        context.fillStyle = i % 7 === 0 ? accent : text;
        const size = Math.max(0.7, (stage === 2 ? 2.1 : 1.45) * point.depth);
        if (stage === 2) {
          context.beginPath();
          context.arc(point.x, point.y, size / 2, 0, Math.PI * 2);
          context.fill();
        } else context.fillRect(point.x - size / 2, point.y - size / 2, size, size);
        return;
      }
      context.fillStyle = i % 11 === 0 ? gold : stage === 0 && i % 3 ? soft : accent;
      context.beginPath();
      context.arc(point.x, point.y, Math.max(0.6, (i % 11 === 0 ? 3 : 1.9) * point.depth ** 2), 0, Math.PI * 2);
      context.fill();
    });

    // Labels orbit only in the sphere state, with an even gap around the equator.
    const names = opening && progress < 0.95 ? [] : tags[stage] ?? [];
    context.font = `600 ${nanobots ? (wide ? 16 : 14) : (wide ? 13 : 11)}px ${font}`;
    context.textBaseline = "middle";
    names.forEach((name, n) => {
      const anchor = screen[Math.floor(((n + 0.35) / names.length) * screen.length)];
      const side = n % 2 ? 1 : -1;
      const box = context.measureText(name).width + (nanobots ? 46 : 24);
      const spot = centre.x + side * radius * 1.12 - box / 2;
      const orbiting = nanobots && stage === 1;
      // A true circle in world-space X/Z: fixed radius, y=0, quarter-turn spacing.
      // The level camera projects the equator edge-on; depth and foreshortening
      // convey its curvature without introducing vertical motion or a tilted ring.
      const baseAngle = (n / names.length) * Math.PI * 2;
      const angle = baseAngle + equatorRotation;
      const orbitRadius = 1.2;
      const orbitZ = Math.sin(angle) * orbitRadius;
      // The shared projection rotates sphere and ring together, exactly once.
      const orbit = project([Math.cos(baseAngle) * orbitRadius, 0, Math.sin(baseAngle) * orbitRadius]);
      let x = orbiting ? orbit.x - box / 2 : Math.min(width - box - 8, Math.max(8, spot));
      let y = orbiting ? centre.y : centre.y + ((n + 0.5) / names.length - 0.5) * radius * 2.1 + (nanobots ? 0 : Math.sin(time + n * 2) * 5);
      const shown = Math.max(0, strength[stage] * 1.4 - 0.4);
      context.save();
      if (orbiting) {
        if (orbitZ > 0) {
          // Occlude rear cards with the sphere's projected silhouette. Side
          // portions disappear progressively instead of switching off a whole card.
          context.beginPath();
          context.rect(0, 0, width, height);
          const silhouette = radius * 3.2 / Math.sqrt(3.2 ** 2 - 1);
          context.moveTo(centre.x + silhouette, centre.y);
          context.arc(centre.x, centre.y, silhouette, 0, Math.PI * 2);
          context.clip("evenodd");
        }
        const perspective = orbit.depth * (3.2 - orbitRadius) / 3.2;
        // Yaw toward the ring's tangent, with modest billboarding for readable text.
        const facing = Math.abs((3.2 * Math.sin(angle) + orbitRadius) / Math.hypot(3.2 + orbitZ, Math.cos(angle) * orbitRadius));
        context.translate(x + box / 2, y);
        context.scale(perspective * (0.45 + facing * 0.55), perspective);
        x = -box / 2;
        y = 0;
      }
      context.globalAlpha = shown * 0.55;
      context.strokeStyle = accent;
      if (!nanobots) {
        context.beginPath();
        context.moveTo(x + box / 2, y);
        context.lineTo(anchor.x, anchor.y);
        context.stroke();
      }
      context.globalAlpha = shown;
      context.fillStyle = panel;
      context.beginPath();
      context.roundRect(x, y - 16, box, 32, nanobots ? 6 : 14);
      context.fill();
      context.stroke();
      context.fillStyle = text;
      if (nanobots) drawHeroIcon(context, stage, n, x + 10, y - 7, accent);
      context.fillText(name, x + (nanobots ? 32 : 12), y + 1);
      context.restore();
    });
    context.globalAlpha = 1;
    context.restore();
  };

  const tick = (stamp: number) => {
    const elapsed = Math.min(0.05, (stamp - (previous || stamp)) / 1000);
    previous = stamp;
    time += elapsed;
    draw(elapsed);
    frame = requestAnimationFrame(tick);
  };

  const run = () => {
    cancelAnimationFrame(frame);
    previous = 0;
    if (still) draw(0);
    else if (visible) frame = requestAnimationFrame(tick);
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = opening?.bounds.clientWidth ?? canvas.clientWidth;
    height = opening?.bounds.clientHeight ?? canvas.clientHeight;
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = nanobots ? (width < 700 ? 800 : 1200) : width < 700 ? 240 : 440;
    if (count !== now.length) {
      shapes = [scattered(count), globe(count), layers(count, nanobots)];
      links = nanobots
        ? [[], [], []]
        : [neighbours(shapes[0], 1).filter((_, i) => i % 3 === 0), neighbours(shapes[1], 3), neighbours(shapes[2], 2)];
      now = shapes[0].map((point) => [...point] as Point);
      screen = [];
    }
    run();
  };

  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = event.clientX - (opening?.bounds.getBoundingClientRect().left ?? box.left);
    pointer.y = event.clientY - (opening?.bounds.getBoundingClientRect().top ?? box.top);
    if (still && visible && nanobots && stage > 0) draw(0);
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  if (opening) sizes.observe(opening.bounds);
  // Nothing is drawn while the hero is off screen.
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  sight.observe(canvas);
  window.addEventListener("pointermove", move, { passive: true });
  const recolor = () => {
    accent = color("--lavender"); gold = color("--gold"); text = color("--mist");
    soft = color("--muted"); panel = color("--panel");
    if (now.length) run();
  };
  window.addEventListener("nano-theme", recolor);

  return {
    setStage: (next: number) => {
      stage = next;
      if (still && now.length) draw(0);
    },
    stop: () => {
      cancelAnimationFrame(frame);
      if (logoImage) logoImage.onload = null;
      sizes.disconnect();
      sight.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("nano-theme", recolor);
    },
  };
}
