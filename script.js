const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let tool = { x: 0, y: 0, z: 5 };
let holes = [];
let path = [];

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Mesa
  ctx.fillStyle = "#2b2b2b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Pieza
  ctx.fillStyle = "#8c8c8c";
  ctx.fillRect(120, 80, 450, 300);

  // Trayectoria
  ctx.strokeStyle = "#39ff14";
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  path.forEach((p, i) => {
    let sx = 120 + p.x * 4.5;
    let sy = 80 + p.y * 3.75;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Barrenos
  holes.forEach(h => {
    let sx = 120 + h.x * 4.5;
    let sy = 80 + h.y * 3.75;
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(sx, sy, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  // Broca
  let bx = 120 + tool.x * 4.5;
  let by = 80 + tool.y * 3.75;

  ctx.fillStyle = "#d4a017";
  ctx.beginPath();
  ctx.arc(bx, by, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "white";
  ctx.beginPath();
  ctx.moveTo(bx, by - 35);
  ctx.lineTo(bx, by);
  ctx.stroke();

  document.getElementById("xVal").textContent = tool.x.toFixed(2);
  document.getElementById("yVal").textContent = tool.y.toFixed(2);
  document.getElementById("zVal").textContent = tool.z.toFixed(2);
}

function getValue(line, letter) {
  const match = line.match(new RegExp(letter + "(-?\\d+(\\.\\d+)?)"));
  return match ? parseFloat(match[1]) : null;
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function moveTo(x, y, z, rapid = true) {
  let steps = 30;
  let startX = tool.x;
  let startY = tool.y;
  let startZ = tool.z;

  for (let i = 1; i <= steps; i++) {
    tool.x = startX + (x - startX) * i / steps;
    tool.y = startY + (y - startY) * i / steps;
    tool.z = startZ + (z - startZ) * i / steps;
    draw();
    await wait(rapid ? 15 : 35);
  }
}

async function startSimulation() {
  holes = [];
  path = [];
  tool = { x: 0, y: 0, z: 5 };
  draw();

  const lines = document.getElementById("gcode").value.split("\n");

  for (let line of lines) {
    line = line.trim().toUpperCase();
    if (line === "" || line.startsWith("%")) continue;

    document.getElementById("status").textContent = "Ejecutando: " + line;

    let x = getValue(line, "X");
    let y = getValue(line, "Y");
    let z = getValue(line, "Z");

    if (line.includes("G00")) {
      await moveTo(x ?? tool.x, y ?? tool.y, z ?? tool.z, true);
      path.push({ x: tool.x, y: tool.y });
    }

    if (line.includes("G81")) {
      await moveTo(x ?? tool.x, y ?? tool.y, 5, true);
      path.push({ x: tool.x, y: tool.y });
      await moveTo(tool.x, tool.y, z ?? -10, false);
      holes.push({ x: tool.x, y: tool.y });
      draw();
      await wait(300);
      await moveTo(tool.x, tool.y, 5, true);
    }

    if (line.includes("M03")) {
      document.getElementById("status").textContent = "Husillo encendido";
      await wait(300);
    }

    if (line.includes("M05")) {
      document.getElementById("status").textContent = "Husillo apagado";
      await wait(300);
    }

    if (line.includes("M30")) {
      document.getElementById("status").textContent = "Programa terminado";
      break;
    }
  }
}

draw();