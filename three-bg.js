/**
 * Three.js Synthwave Cyber-Grid Background
 * Wrapped so failures never block script.js (theme toggle, etc.).
 */
(function () {
  'use strict';
  if (typeof THREE === 'undefined') {
    return;
  }
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) {
    return;
  }

  // Scene setup
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050505, 0.025);

  // Camera setup
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 3, 10);
  camera.lookAt(0, 0, -10);

  // Renderer setup
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);

  // ===== Grid Construction ===== //
  const gridSize = 200;
  const gridDivisions = 50;

  const gridColors = {
    dark: { center: 0x334155, lines: 0x60a5fa },
    light: { center: 0x1e40af, lines: 0x0b1121 },
  };

  const fogByTheme = {
    dark: { color: 0x050505, density: 0.025 },
    light: { color: 0x60a5fa, density: 0.055 },
  };

  function applyFogTheme(light) {
    const f = light ? fogByTheme.light : fogByTheme.dark;
    scene.fog.color.setHex(f.color);
    scene.fog.density = f.density;
  }

  function createGrid() {
    const light = document.body.classList.contains('light-mode');
    applyFogTheme(light);
    const c = light ? gridColors.light : gridColors.dark;
    const g = new THREE.GridHelper(gridSize, gridDivisions, c.center, c.lines);
    g.material.transparent = true;
    g.material.opacity = light ? 0.35 : 0.5;
    g.position.y = -5;
    return g;
  }

  let grid = createGrid();
  scene.add(grid);

  function applyGridTheme() {
    scene.remove(grid);
    grid.geometry.dispose();
    grid.material.dispose();
    grid = createGrid();
    scene.add(grid);
  }

  const modeToggle = document.getElementById('modeToggle');
  if (modeToggle) {
    modeToggle.addEventListener('change', applyGridTheme);
  }

  // ===== Animation Loop ===== //
  const clock = new THREE.Clock();
  const gridSquareSize = gridSize / gridDivisions;

  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const time = clock.getElapsedTime();
    const speed = 12;

    grid.position.z += speed * delta;
    if (grid.position.z > gridSquareSize) {
      grid.position.z = (grid.position.z % gridSquareSize);
    }

    camera.position.x = Math.sin(time * 0.5) * 2;
    camera.position.y = 3 + Math.cos(time * 0.3) * 0.5;
    camera.lookAt(Math.cos(time * 0.2) * 2, 0, -20);

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
