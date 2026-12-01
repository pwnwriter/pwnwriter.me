import {
  AmbientLight, CanvasTexture, DirectionalLight, Mesh, MeshStandardMaterial,
  OrthographicCamera, Raycaster, Scene, SRGBColorSpace, Vector2, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { playUiClick } from "./ui-sounds";

const placements = [
  [-.89, .77, .05], [.89, .9, -.1], [-.89, -.68, .05], [.89, -.55, -.1],
];

function paintFace(ctx, photo, color) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, height);
  if (!photo.complete || !photo.naturalWidth) return;

  ctx.drawImage(photo, 0, 0, width, height);
  const blend = ctx.createLinearGradient(width * .16, 0, width * .74, height * .82);
  blend.addColorStop(0, color);
  blend.addColorStop(.31, color);
  blend.addColorStop(.76, `${color}04`);
  blend.addColorStop(1, `${color}00`);
  ctx.fillStyle = blend;
  ctx.fillRect(0, 0, width, height);
}

export function mountPhotoCubes(widget) {
  const canvas = widget.querySelector("canvas");
  const stage = widget.querySelector(".cube-scene");
  const motionButton = widget.querySelector(".cube-motion");
  const paletteControls = widget.querySelector(".cube-palette");
  const palettes = [...paletteControls.querySelectorAll("button")];
  const photos = [...widget.querySelectorAll(".cube-fallback img")];
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-2, 2, 2, -2, .1, 40);
  camera.position.set(3.25, 2.7, 8.7);
  camera.lookAt(0, .05, 0);
  scene.add(new AmbientLight(0xffffff, 1.6));
  const key = new DirectionalLight(0xfff5eb, 2.4);
  key.position.set(-4, 6, 5);
  const fill = new DirectionalLight(0xdcecff, .65);
  fill.position.set(4, 1, -3);
  scene.add(key, fill);

  const geometry = new RoundedBoxGeometry(1.48, 1.22, 1.18, 5, .24);
  const cubes = photos.map((photo, index) => {
    const surface = document.createElement("canvas");
    surface.width = 400;
    surface.height = 330;
    const context = surface.getContext("2d");
    const texture = new CanvasTexture(surface);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const shell = new MeshStandardMaterial({ roughness: .56 });
    const face = new MeshStandardMaterial({ map: texture, roughness: .62 });
    const mesh = new Mesh(geometry, [shell, shell, shell, shell, face, shell]);
    mesh.userData.photoIndex = index;
    const base = placements[index];
    mesh.position.set(...base);
    scene.add(mesh);
    return { mesh, shell, context, texture, base, photo };
  });
  const meshes = cubes.map(({ mesh }) => mesh);
  const ray = new Raycaster();
  const pointer = new Vector2();
  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(meshes, false)[0]?.object.userData.photoIndex;
  }
  canvas.addEventListener("click", (event) => {
    const index = pick(event);
    if (index !== undefined) {
      if (event.isTrusted) playUiClick("open");
      photos[index].closest("a")?.click();
    }
  });
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") canvas.style.cursor = pick(event) === undefined ? "" : "pointer";
  });

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let colors = palettes[0].dataset.colors.split(",");
  let paused = reduced.matches, onscreen = false, frame = 0, previous = 0, elapsed = 0, lost = false;

  function render() {
    if (!lost) renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    const aspect = width / height;
    const halfHeight = Math.max(1.93, 2.02 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }

  function setColors() {
    cubes.forEach(({ shell, context, texture, photo }, index) => {
      shell.color.set(colors[index]);
      paintFace(context, photo, colors[index]);
      texture.needsUpdate = true;
    });
    render();
  }

  function tick(timestamp) {
    if (previous) elapsed += Math.min(32, timestamp - previous) / 1000;
    previous = timestamp;
    cubes.forEach(({ mesh, base }, index) => {
      const phase = elapsed * 1.4 + index * 1.33;
      mesh.position.y = base[1] + Math.sin(phase) * .09;
      mesh.rotation.x = Math.sin(phase * .77) * .065;
      mesh.rotation.y = Math.cos(phase * .86) * .1;
    });
    render();
    frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    motionButton.toggleAttribute("data-paused", paused);
    const label = paused ? "Play cubes" : "Pause cubes";
    motionButton.setAttribute("aria-label", label);
    motionButton.title = label;
    if (!paused && onscreen && !document.hidden && !lost) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = previous = 0;
    }
  }

  setColors();
  resize();
  widget.dataset.cubeReady = "";
  paletteControls.hidden = motionButton.hidden = false;
  for (const photo of photos) {
    if (!photo.complete) photo.addEventListener("load", setColors, { once: true });
  }
  for (const button of palettes) {
    button.addEventListener("click", () => {
      colors = button.dataset.colors.split(",");
      for (const option of palettes) option.setAttribute("aria-pressed", String(option === button));
      setColors();
    });
  }
  motionButton.addEventListener("click", () => { paused = !paused; syncMotion(); });
  reduced.addEventListener("change", () => { paused = reduced.matches; syncMotion(); });
  document.addEventListener("visibilitychange", syncMotion);
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => { onscreen = entry.isIntersecting; syncMotion(); }).observe(stage);
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    delete widget.dataset.cubeReady;
    syncMotion();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    resize();
    widget.dataset.cubeReady = "";
    syncMotion();
  });
  syncMotion();
}
