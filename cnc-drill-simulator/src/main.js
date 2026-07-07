import './style.css';
 
import * as THREE from 'three';
 
import { Scene3D } from './graphics/Scene.js';
import { Camera3D } from './graphics/Camera.js';
import { Lights } from './graphics/Lights.js';
import { Renderer } from './graphics/Renderer.js';
import { Grid } from './graphics/Grid.js';
 
import { Machine } from './engine/Machine.js';
import { Table } from './engine/Table.js';
import { Vice } from './engine/Vice.js';
import { Piece } from './engine/Piece.js';
import { Tool } from './engine/Tool.js';
 
import { GCodeParser } from './parser/GCodeParser.js';
import { ToolPath } from './simulation/ToolPath.js';
 
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
 
document.querySelector('#app').innerHTML = `
  <div class="app">
    <header class="topbar">
      <div class="brand"><span>CNC</span> Drill Simulator <small>v1.6</small></div>
      <div class="top-actions">
        <button id="newBtn">Nuevo</button>
        <button id="openBtn">Abrir</button>
        <button id="saveBtn">Guardar</button>
        <input type="file" id="fileInput" accept=".nc,.txt,.gcode" style="display:none">
      </div>
    </header>
 
    <main class="layout">
      <aside class="panel left-panel">
        <h2>PROGRAMA G-CODE</h2>
        <textarea id="gcode">%
O1000
G21
G90
G00 X20 Y20 Z10
M03 S1200
G81 X20 Y20 Z-10 R10 F100
G73 X80 Y20 Z-15 R10 Q3 F80
G83 X80 Y60 Z-25 R10 Q5 F60
G82 X20 Y60 Z-8 R10 P700 F90
G01 X50 Y40 Z10 F120
G80
M05
M30
%</textarea>
 
        <div class="controls">
          <button class="run" id="runBtn">▶ Iniciar</button>
          <button class="pause" id="pauseBtn">⏸ Pausa</button>
          <button class="stop" id="resetBtn">■ Reset</button>
        </div>
 
        <div class="controls">
          <button class="pause" id="stepBtn">▷ Paso</button>
          <button class="pause" id="speed1Btn">x1</button>
          <button class="pause" id="speed2Btn">x2</button>
          <button class="pause" id="speed5Btn">x5</button>
        </div>
 
        <h2>PROGRESO</h2>
        <div class="progress-box">
          <div id="progressBar"></div>
        </div>
        <p id="progressText">0%</p>
 
        <h2>LÍNEA ACTUAL</h2>
        <div id="currentLine" class="current-line">Esperando programa...</div>
 
        <h2>CONSOLA</h2>
        <div id="console" class="console">[Sistema] Simulador iniciado correctamente.</div>
      </aside>
 
      <section class="viewer-panel">
        <div class="view-toolbar">
          <button id="isoView">Isométrica</button>
          <button id="topView">Superior</button>
          <button id="frontView">Frontal</button>
          <button id="rightView">Derecha</button>
          <button id="centerView">Centrar</button>
          <button id="pathBtn">Trayectoria</button>
        </div>
        <div id="viewer"></div>
      </section>
 
      <aside class="panel right-panel">
        <h2>COORDENADAS</h2>
        <div class="coord">X <span id="xVal">0.000</span> mm</div>
        <div class="coord">Y <span id="yVal">0.000</span> mm</div>
        <div class="coord">Z <span id="zVal">0.000</span> mm</div>
 
      <h2>HERRAMIENTA</h2>
<label>Tipo de herramienta</label>
<select id="toolSelect" class="select-box">
  <option>Broca HSS</option>
  <option>Broca Carburo</option>
  <option>Fresa Plana</option>
  <option>Avellanador</option>
</select>
<p><b>Diámetro:</b> <span id="toolDiameter">10</span> mm</p>
<p><b>RPM:</b> <span id="rpmVal">1200</span></p>
<p><b>Avance:</b> <span id="feedVal">100</span> mm/min</p>
<p><b>Velocidad:</b> <span id="speedVal">x1</span></p>
 
        <h2>ESTADO</h2>
        <p id="status" class="status">Esperando...</p>
 
<h2>PIEZA</h2>
<label>Forma de pieza</label>
<select id="shapeSelect" class="select-box">
  <option>Rectangular</option>
  <option>Cuadrada</option>
  <option>Disco</option>
</select>

<label>Material</label>
<select id="materialSelect" class="select-box">
  <option>Aluminio</option>
  <option>Acero</option>
  <option>Latón</option>
  <option>Nylon</option>
</select>
 
        <h2>ALARMAS</h2>
        <p id="alarmBox" class="status">Sin alarmas</p>
      </aside>
    </main>
  </div>
`;
 
const viewer = document.getElementById('viewer');
 
const scene3D = new Scene3D();
const camera3D = new Camera3D(viewer.clientWidth, viewer.clientHeight);
const renderer3D = new Renderer(viewer);
 
new Lights(scene3D.getScene());
new Grid(scene3D.getScene());
 
const machine = new Machine(scene3D.getScene());
 
new Table(machine.getTableGroup());
new Vice(machine.getTableGroup());
const piece = new Piece(machine.getTableGroup());
 
const tool = new Tool(machine.getHeadGroup());
 
const parser = new GCodeParser();
const toolPath = new ToolPath(scene3D.getScene());
 
let holes = [];
let isRunning = false;
let isPaused = false;
let stepIndex = 0;
let currentFeed = 100;
let currentRPM = 1200;
let speedMultiplier = 1;
 
tool.setPauseChecker(() => isPaused);
tool.setSpeedMultiplier(speedMultiplier);
 
const controls = new OrbitControls(
  camera3D.getCamera(),
  renderer3D.getRenderer().domElement
);
 
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(0, 25, 0);
controls.update();
 
function log(message) {
  const consoleBox = document.getElementById('console');
  consoleBox.innerHTML += `<br>${message}`;
  consoleBox.scrollTop = consoleBox.scrollHeight;
}
 
function setStatus(message) {
  document.getElementById('status').textContent = message;
}
 
function setAlarm(message) {
  document.getElementById('alarmBox').textContent = message;
}
 
function clearAlarm() {
  document.getElementById('alarmBox').textContent = 'Sin alarmas';
}
 
function updateProgress(current, total) {
  const percent = Math.round((current / total) * 100);
  document.getElementById('progressBar').style.width = `${percent}%`;
  document.getElementById('progressText').textContent = `${percent}%`;
}
 
function setCurrentLine(line) {
  document.getElementById('currentLine').textContent = line;
}
 
function createHole(x, y) {
  piece.addHole(x, y, 5);
  log(`[Pieza] Agujero generado en X${x} Y${y}.`);
}
 
function getProgramInstructions() {
  const gcodeText = document.getElementById('gcode').value;
  return parser.parseProgram(gcodeText);
}
 
function drawCurrentToolPath() {
  const instructions = getProgramInstructions();
  toolPath.draw(instructions);
  log('[Trayectoria] Recorrido azul generado.');
}
 
function validateInstruction(instruction) {
  if (
    instruction.z !== null &&
    instruction.z < -40
  ) {
    setAlarm(`ALARMA: Profundidad excesiva en ${instruction.raw}`);
    log(`[ALARMA] Profundidad excesiva: ${instruction.z}`);
    return false;
  }
 
  if (
    instruction.x !== null &&
    (instruction.x < 0 || instruction.x > 100)
  ) {
    setAlarm(`ALARMA: X fuera de pieza en ${instruction.raw}`);
    log(`[ALARMA] X fuera de rango: ${instruction.x}`);
    return false;
  }
 
  if (
    instruction.y !== null &&
    (instruction.y < 0 || instruction.y > 80)
  ) {
    setAlarm(`ALARMA: Y fuera de pieza en ${instruction.raw}`);
    log(`[ALARMA] Y fuera de rango: ${instruction.y}`);
    return false;
  }
 
  clearAlarm();
  return true;
}
 
async function executeInstruction(instruction) {
  setCurrentLine(instruction.raw);
 
  if (!validateInstruction(instruction)) {
    setStatus('Alarma activa');
    isRunning = false;
    tool.setSpindleOn(false);
    return;
  }
 
  const x = instruction.x;
  const y = instruction.y;
  const z = instruction.z;
  const r = instruction.r ?? 10;
  const q = instruction.q ?? 5;
  const p = instruction.p ?? 500;
 
  if (instruction.f !== null) {
    currentFeed = instruction.f;
    document.getElementById('feedVal').textContent = currentFeed;
    log(`[F] Avance actualizado a ${currentFeed} mm/min.`);
  }
 
  if (instruction.s !== null) {
    currentRPM = instruction.s;
    document.getElementById('rpmVal').textContent = currentRPM;
    log(`[S] RPM actualizadas a ${currentRPM}.`);
  }
 
  switch (instruction.command) {
    case 'G21':
      log('[G21] Unidades en milímetros.');
      await tool.wait(200 / speedMultiplier);
      break;
 
    case 'G90':
      log('[G90] Programación absoluta activada.');
      await tool.wait(200 / speedMultiplier);
      break;
 
    case 'G00':
    case 'G0':
      log(`[G00] Movimiento rápido a X${x ?? '-'} Y${y ?? '-'} Z${z ?? '-'}`);
      await tool.moveTo(
        x ?? tool.getCncX(),
        y ?? tool.getCncY(),
        z ?? tool.getCncZ()
      );
      break;
 
    case 'G01':
    case 'G1':
      log(`[G01] Movimiento lineal a X${x ?? '-'} Y${y ?? '-'} Z${z ?? '-'}`);
      await tool.linearMove(
        x ?? tool.getCncX(),
        y ?? tool.getCncY(),
        z ?? tool.getCncZ()
      );
      break;
 
    case 'G81':
      log(`[G81] Taladrado simple X${x ?? tool.getCncX()} Y${y ?? tool.getCncY()} Z${z ?? -10} R${r}`);
      await tool.drill(
        x ?? tool.getCncX(),
        y ?? tool.getCncY(),
        z ?? -10,
        r
      );
      createHole(x ?? tool.getCncX(), y ?? tool.getCncY());
      log('[G81] Barreno terminado.');
      break;
 
    case 'G82':
      log(`[G82] Taladrado con espera X${x ?? tool.getCncX()} Y${y ?? tool.getCncY()} Z${z ?? -10} P${p}`);
      await tool.drillDwell(
        x ?? tool.getCncX(),
        y ?? tool.getCncY(),
        z ?? -10,
        r,
        p
      );
      createHole(x ?? tool.getCncX(), y ?? tool.getCncY());
      log('[G82] Barreno con espera terminado.');
      break;
 
    case 'G73':
      log(`[G73] Taladrado con rompimiento de viruta X${x ?? tool.getCncX()} Y${y ?? tool.getCncY()} Z${z ?? -10} Q${q}`);
      await tool.drillPeckBreakChip(
        x ?? tool.getCncX(),
        y ?? tool.getCncY(),
        z ?? -10,
        r,
        q
      );
      createHole(x ?? tool.getCncX(), y ?? tool.getCncY());
      log('[G73] Ciclo terminado.');
      break;
 
    case 'G83':
      log(`[G83] Taladrado profundo X${x ?? tool.getCncX()} Y${y ?? tool.getCncY()} Z${z ?? -10} Q${q}`);
      await tool.drillDeep(
        x ?? tool.getCncX(),
        y ?? tool.getCncY(),
        z ?? -10,
        r,
        q
      );
      createHole(x ?? tool.getCncX(), y ?? tool.getCncY());
      log('[G83] Ciclo terminado.');
      break;
 
    case 'G80':
      log('[G80] Ciclo de taladrado cancelado.');
      await tool.wait(250 / speedMultiplier);
      break;
 
    case 'M03':
    case 'M3':
      tool.setSpindleOn(true);
      log('[M03] Husillo encendido.');
      setStatus('Husillo encendido');
      await tool.wait(400 / speedMultiplier);
      break;
 
    case 'M05':
    case 'M5':
      tool.setSpindleOn(false);
      log('[M05] Husillo apagado.');
      setStatus('Husillo apagado');
      await tool.wait(400 / speedMultiplier);
      break;
 
    case 'M30':
      log('[M30] Programa terminado.');
      setStatus('Programa terminado');
      tool.setSpindleOn(false);
      break;
 
    default:
      log(`[Aviso] Línea reconocida pero aún no simulada: ${instruction.raw}`);
      await tool.wait(200 / speedMultiplier);
      break;
  }
}
 
async function runProgram() {
  if (isRunning) return;
 
  const instructions = getProgramInstructions();
 
  if (instructions.length === 0) {
    log('[Error] No hay código G-Code para ejecutar.');
    return;
  }
 
  drawCurrentToolPath();
 
  isRunning = true;
  isPaused = false;
  stepIndex = 0;
 
  document.getElementById('runBtn').disabled = true;
  document.getElementById('stepBtn').disabled = true;
  document.getElementById('pauseBtn').textContent = '⏸ Pausa';
 
  setStatus('Simulando...');
  log('[Simulación] Programa iniciado.');
 
  for (let i = 0; i < instructions.length; i++) {
    if (!isRunning) break;
 
    await executeInstruction(instructions[i]);
 
    stepIndex = i + 1;
    updateProgress(i + 1, instructions.length);
  }
 
  isRunning = false;
  isPaused = false;
 
  document.getElementById('runBtn').disabled = false;
  document.getElementById('stepBtn').disabled = false;
  document.getElementById('pauseBtn').textContent = '⏸ Pausa';
 
  if (stepIndex >= instructions.length) {
    setCurrentLine('Programa finalizado.');
    setStatus('Programa terminado');
  }
}
 
async function stepProgram() {
  if (isRunning) return;
 
  const instructions = getProgramInstructions();
 
  if (instructions.length === 0) {
    log('[Error] No hay código G-Code para ejecutar.');
    return;
  }
 
  if (stepIndex === 0) {
    drawCurrentToolPath();
  }
 
  if (stepIndex >= instructions.length) {
    log('[Paso] Ya no hay más líneas por ejecutar.');
    setCurrentLine('Programa terminado por pasos.');
    setStatus('Programa terminado');
    return;
  }
 
  setStatus('Ejecutando paso...');
  log(`[Paso] Ejecutando línea ${stepIndex + 1} de ${instructions.length}.`);
 
  await executeInstruction(instructions[stepIndex]);
 
  stepIndex++;
  updateProgress(stepIndex, instructions.length);
 
  if (stepIndex >= instructions.length) {
    setStatus('Programa terminado');
    setCurrentLine('Programa finalizado por pasos.');
  } else {
    setStatus('Esperando siguiente paso...');
  }
}
 
function togglePause() {
  if (!isRunning) {
    log('[Pausa] No hay simulación activa.');
    return;
  }
 
  isPaused = !isPaused;
 
  if (isPaused) {
    document.getElementById('pauseBtn').textContent = '▶ Reanudar';
    setStatus('Pausado');
    log('[Pausa] Simulación pausada.');
  } else {
    document.getElementById('pauseBtn').textContent = '⏸ Pausa';
    setStatus('Simulando...');
    log('[Pausa] Simulación reanudada.');
  }
}
 
function setSpeed(value) {
  speedMultiplier = value;
  tool.setSpeedMultiplier(value);
  document.getElementById('speedVal').textContent = `x${value}`;
  log(`[Velocidad] Simulación en x${value}.`);
}
 
function resetSimulation() {
  piece.clearHoles();
  holes = [];
 
  toolPath.clear();
  machine.resetAxes();
  tool.reset();
 
  document.getElementById('console').innerHTML = '[Sistema] Simulador reiniciado.';
  setStatus('Esperando...');
  clearAlarm();
 
  document.getElementById('currentLine').textContent = 'Esperando programa...';
  document.getElementById('progressBar').style.width = '0%';
  document.getElementById('progressText').textContent = '0%';
  document.getElementById('feedVal').textContent = '100';
  document.getElementById('rpmVal').textContent = '1200';
  document.getElementById('speedVal').textContent = `x${speedMultiplier}`;
  document.getElementById('pauseBtn').textContent = '⏸ Pausa';
 
  document.getElementById('runBtn').disabled = false;
  document.getElementById('stepBtn').disabled = false;
 
  isRunning = false;
  isPaused = false;
  stepIndex = 0;
  currentFeed = 100;
  currentRPM = 1200;
}
 
function openGCodeFile() {
  document.getElementById('fileInput').click();
}
 
function readSelectedFile(event) {
  const file = event.target.files[0];
 
  if (!file) return;
 
  const reader = new FileReader();
 
  reader.onload = function (e) {
    document.getElementById('gcode').value = e.target.result;
    resetSimulation();
    drawCurrentToolPath();
    log(`[Archivo] Programa cargado: ${file.name}`);
    setStatus('Archivo cargado');
  };
 
  reader.onerror = function () {
    log('[Error] No se pudo leer el archivo.');
  };
 
  reader.readAsText(file);
}
 
function saveGCodeFile() {
  const text = document.getElementById('gcode').value;
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
 
  const link = document.createElement('a');
  link.href = url;
  link.download = 'programa_cnc.nc';
  link.click();
 
  URL.revokeObjectURL(url);
 
  log('[Archivo] Programa guardado como programa_cnc.nc');
}
 
function newProgram() {
  document.getElementById('gcode').value = `%
O1000
G21
G90
G00 X0 Y0 Z10
M03 S1200
G81 X20 Y20 Z-10 R10 F100
G73 X50 Y20 Z-15 R10 Q3 F80
G83 X50 Y50 Z-25 R10 Q5 F60
G82 X20 Y50 Z-8 R10 P700 F90
G80
M05
M30
%`;
 
  resetSimulation();
  drawCurrentToolPath();
  log('[Archivo] Nuevo programa creado.');
}
 
function updateCoordinates() {
  document.getElementById('xVal').textContent = tool.getCncX().toFixed(3);
  document.getElementById('yVal').textContent = tool.getCncY().toFixed(3);
  document.getElementById('zVal').textContent = tool.getCncZ().toFixed(3);
}
 
document.getElementById('runBtn').addEventListener('click', runProgram);
document.getElementById('stepBtn').addEventListener('click', stepProgram);
document.getElementById('resetBtn').addEventListener('click', resetSimulation);
document.getElementById('pauseBtn').addEventListener('click', togglePause);
 
document.getElementById('speed1Btn').addEventListener('click', () => setSpeed(1));
document.getElementById('speed2Btn').addEventListener('click', () => setSpeed(2));
document.getElementById('speed5Btn').addEventListener('click', () => setSpeed(5));
 
document.getElementById('newBtn').addEventListener('click', newProgram);
document.getElementById('openBtn').addEventListener('click', openGCodeFile);
document.getElementById('saveBtn').addEventListener('click', saveGCodeFile);
document.getElementById('fileInput').addEventListener('change', readSelectedFile);
 
document.getElementById('pathBtn').addEventListener('click', drawCurrentToolPath);
document.getElementById('toolSelect').addEventListener('change', event => {
  tool.setTool(event.target.value);

  const info = tool.getToolInfo();
  document.getElementById('toolDiameter').textContent = info.diameter;

  log(`[Herramienta] Cambiada a ${info.type}, diámetro ${info.diameter} mm.`);
});

document.getElementById('materialSelect').addEventListener('change', event => {
  piece.setMaterial(event.target.value);
  log(`[Material] Material cambiado a ${event.target.value}.`);
});

document.getElementById('shapeSelect').addEventListener('change', event => {
  piece.setShape(event.target.value);
  drawCurrentToolPath();
  log(`[Pieza] Forma cambiada a ${event.target.value}.`);
});
 
document.getElementById('isoView').addEventListener('click', () => {
  camera3D.setIsometric();
  controls.target.set(0, 25, 0);
  controls.update();
});
 
document.getElementById('topView').addEventListener('click', () => {
  camera3D.setTop();
  controls.target.set(0, 20, 0);
  controls.update();
});
 
document.getElementById('frontView').addEventListener('click', () => {
  camera3D.setFront();
  controls.target.set(0, 25, 0);
  controls.update();
});
 
document.getElementById('rightView').addEventListener('click', () => {
  camera3D.setRight();
  controls.target.set(0, 25, 0);
  controls.update();
});
 
document.getElementById('centerView').addEventListener('click', () => {
  camera3D.setIsometric();
  controls.target.set(0, 25, 0);
  controls.update();
});
 
function animate() {
  requestAnimationFrame(animate);
 
  controls.update();
  tool.rotate();
  updateCoordinates();
 
  renderer3D.getRenderer().render(
    scene3D.getScene(),
    camera3D.getCamera()
  );
}
 
animate();
 
window.addEventListener('resize', () => {
  const renderer = renderer3D.getRenderer();
  const camera = camera3D.getCamera();
 
  camera.aspect = viewer.clientWidth / viewer.clientHeight;
  camera.updateProjectionMatrix();
 
  renderer.setSize(viewer.clientWidth, viewer.clientHeight);
});
 
drawCurrentToolPath();
