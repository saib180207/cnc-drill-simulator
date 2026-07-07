import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";
import { OrbitControls } from "https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js";

const viewer = document.getElementById("viewer");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1f1f1f);

const camera = new THREE.PerspectiveCamera(
  60,
  viewer.clientWidth / viewer.clientHeight,
  0.1,
  1000
);

camera.position.set(120, 120, 120);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(viewer.clientWidth, viewer.clientHeight);
viewer.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Luces
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(100, 150, 80);
scene.add(directionalLight);

// Mesa
const tableGeometry = new THREE.BoxGeometry(160, 10, 120);
const tableMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
const table = new THREE.Mesh(tableGeometry, tableMaterial);
table.position.y = -8;
scene.add(table);

// Pieza rectangular
const pieceGeometry = new THREE.BoxGeometry(100, 20, 80);
const pieceMaterial = new THREE.MeshStandardMaterial({ color: 0x9a9a9a });
const piece = new THREE.Mesh(pieceGeometry, pieceMaterial);
piece.position.y = 5;
scene.add(piece);

// Broca
const drillGroup = new THREE.Group();

const bodyGeometry = new THREE.CylinderGeometry(6, 6, 35, 32);
const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x777777 });
const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
body.position.y = 35;
drillGroup.add(body);

const bitGeometry = new THREE.CylinderGeometry(2.5, 2.5, 40, 32);
const bitMaterial = new THREE.MeshStandardMaterial({ color: 0xc28c2c });
const bit = new THREE.Mesh(bitGeometry, bitMaterial);
bit.position.y = 0;
drillGroup.add(bit);

drillGroup.position.set(-30, 55, -20);
scene.add(drillGroup);

// Agujeros
let holes = [];

function createHole(x, z) {
  const holeGeometry = new THREE.CylinderGeometry(5, 5, 2, 32);
  const holeMaterial = new THREE.MeshStandardMaterial({ color: 0x050505 });
  const hole = new THREE.Mesh(holeGeometry, holeMaterial);

  hole.rotation.x = Math.PI / 2;
  hole.position.set(x - 50, 16, z - 40);

  scene.add(hole);
  holes.push(hole);
}

function updateCoordinates(x, y, z) {
  document.getElementById("xVal").textContent = x.toFixed(2);
  document.getElementById("yVal").textContent = y.toFixed(2);
  document.getElementById("zVal").textContent = z.toFixed(2);
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function moveToolTo(x, z, height = 55) {
  const targetX = x - 50;
  const targetZ = z - 40;
  const startX = drillGroup.position.x;
  const startZ = drillGroup.position.z;

  for (let i = 1; i <= 40; i++) {
    drillGroup.position.x = startX + (targetX - startX) * i / 40;
    drillGroup.position.z = startZ + (targetZ - startZ) * i / 40;
    drillGroup.position.y = height;
    updateCoordinates(x, z, 5);
    await wait(15);
  }
}

async function drillAt(x, z, depth) {
  await moveToolTo(x, z, 55);

  document.getElementById("status").textContent = "Taladrando...";

  for (let i = 0; i <= 40; i++) {
    drillGroup.position.y = 55 - i * 0.7;
    updateCoordinates(x, z, -Math.abs(depth) * (i / 40));
    await wait(20);
  }

  createHole(x, z);
  await wait(250);

  for (let i = 0; i <= 40; i++) {
    drillGroup.position.y = 27 + i * 0.7;
    updateCoordinates(x, z, -Math.abs(depth) * (1 - i / 40));
    await wait(15);
  }

  document.getElementById("status").textContent = "Barreno terminado";
}

function getValue(line, letter) {
  const match = line.match(new RegExp(letter + "(-?\\d+(\\.\\d+)?)"));
  return match ? parseFloat(match[1]) : null;
}

async function startSimulation() {
  document.getElementById("status").textContent = "Simulación iniciada";

  for (const hole of holes) {
    scene.remove(hole);
  }
  holes = [];

  const lines = document.getElementById("gcode").value.split("\n");

  for (let line of lines) {
    line = line.trim().toUpperCase();

    if (line === "" || line.startsWith("%")) continue;

    const x = getValue(line, "X");
    const y = getValue(line, "Y");
    const z = getValue(line, "Z");

    if (line.includes("M03")) {
      document.getElementById("status").textContent = "Husillo encendido";
      await wait(400);
    }

    if (line.includes("G00")) {
      await moveToolTo(x ?? 0, y ?? 0, z ?? 55);
    }

    if (line.includes("G81")) {
      await drillAt(x ?? 0, y ?? 0, z ?? -10);
    }

    if (line.includes("M05")) {
      document.getElementById("status").textContent = "Husillo apagado";
      await wait(400);
    }

    if (line.includes("M30")) {
      document.getElementById("status").textContent = "Programa terminado";
      break;
    }
  }
}

document.getElementById("startBtn").addEventListener("click", startSimulation);

function animate() {
  requestAnimationFrame(animate);

  bit.rotation.y += 0.15;
  body.rotation.y += 0.05;

  controls.update();
  renderer.render(scene, camera);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = viewer.clientWidth / viewer.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(viewer.clientWidth, viewer.clientHeight);
});