import * as THREE from 'three';

class HelixCurve extends THREE.Curve {
  constructor(radius, height, turns, phase = 0) {
    super();
    this.radius = radius;
    this.height = height;
    this.turns = turns;
    this.phase = phase;
  }

  getPoint(t) {
    const angle = this.phase + t * Math.PI * 2 * this.turns;
    return new THREE.Vector3(
      Math.cos(angle) * this.radius,
      -6 - t * this.height,
      Math.sin(angle) * this.radius
    );
  }
}

export class Tool {
  constructor(parentGroup) {
    this.group = new THREE.Group();
    this.spindleOn = false;
    this.speedMultiplier = 1;
    this.pauseChecker = () => false;

    this.toolConfig = {
      type: 'Broca HSS',
      diameter: 10,
      color: 0x1e90ff
    };

    parentGroup.add(this.group);
    this.createTool();
    this.group.position.set(-30, 126, -20);
  }

  createTool() {
    this.group.clear();

    const steel = new THREE.MeshStandardMaterial({
      color: 0xe6e6e6,
      metalness: 1,
      roughness: 0.12
    });

    const toolColor = new THREE.MeshStandardMaterial({
      color: this.toolConfig.color,
      metalness: 0.8,
      roughness: 0.18
    });

    const chuck = new THREE.Mesh(
      new THREE.CylinderGeometry(8, 8, 16, 32),
      toolColor
    );
    this.group.add(chuck);

    const radius = this.toolConfig.diameter / 2;

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, 42, 32),
      steel
    );
    body.position.y = -24;
    this.group.add(body);

    if (this.toolConfig.type.includes('Broca')) {
      const helix1 = new THREE.Mesh(
        new THREE.TubeGeometry(new HelixCurve(radius * 0.75, 34, 2.1, 0), 80, 0.2, 8, false),
        toolColor
      );
      this.group.add(helix1);

      const helix2 = new THREE.Mesh(
        new THREE.TubeGeometry(new HelixCurve(radius * 0.75, 34, 2.1, Math.PI), 80, 0.2, 8, false),
        toolColor
      );
      this.group.add(helix2);

      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.75, 10, 32),
        steel
      );
      tip.position.y = -51;
      tip.rotation.x = Math.PI;
      this.group.add(tip);
    } else if (this.toolConfig.type.includes('Fresa')) {
      const cutter = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.7, radius * 0.7, 16, 32),
        steel
      );
      cutter.position.y = -50;
      this.group.add(cutter);
    } else {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(radius, 18, 32),
        steel
      );
      cone.position.y = -48;
      cone.rotation.x = Math.PI;
      this.group.add(cone);
    }
  }

  setTool(type) {
    const tools = {
      'Broca HSS': { diameter: 10, color: 0x1e90ff },
      'Broca Carburo': { diameter: 8, color: 0xffc400 },
      'Fresa Plana': { diameter: 12, color: 0x00c2ff },
      'Avellanador': { diameter: 16, color: 0xff6b00 }
    };

    this.toolConfig = {
      type,
      diameter: tools[type].diameter,
      color: tools[type].color
    };

    this.createTool();
  }

  getToolInfo() {
    return this.toolConfig;
  }

  setPauseChecker(callback) {
    this.pauseChecker = callback;
  }

  setSpeedMultiplier(value) {
    this.speedMultiplier = value;
  }

  async waitWhilePaused() {
    while (this.pauseChecker()) {
      await this.wait(80);
    }
  }

  mapX(x) {
    return x - 50;
  }

  mapY(y) {
    return y - 40;
  }

  getCncX() {
    return this.group.position.x + 50;
  }

  getCncY() {
    return this.group.position.z + 40;
  }

  getCncZ() {
    return this.group.position.y - 116;
  }

  setSpindleOn(value) {
    this.spindleOn = value;
  }

  rotate() {
    if (this.spindleOn && !this.pauseChecker()) {
      this.group.rotation.y += 0.22 * this.speedMultiplier;
    }
  }

  async moveTo(x, y, z = 10) {
    const targetX = this.mapX(x);
    const targetY = 116 + z;
    const targetZ = this.mapY(y);

    const startX = this.group.position.x;
    const startY = this.group.position.y;
    const startZ = this.group.position.z;

    const steps = 45;

    for (let i = 1; i <= steps; i++) {
      await this.waitWhilePaused();

      this.group.position.x = startX + (targetX - startX) * i / steps;
      this.group.position.y = startY + (targetY - startY) * i / steps;
      this.group.position.z = startZ + (targetZ - startZ) * i / steps;

      await this.wait(18 / this.speedMultiplier);
    }
  }

  async linearMove(x, y, z = 10) {
    await this.moveTo(x, y, z);
  }

  async drill(x, y, depth, r = 10) {
    await this.moveTo(x, y, r);
    await this.moveTo(x, y, depth);
    await this.wait(200 / this.speedMultiplier);
    await this.moveTo(x, y, r);
  }

  async drillDwell(x, y, depth, r = 10, p = 500) {
    await this.moveTo(x, y, r);
    await this.moveTo(x, y, depth);
    await this.wait(p / this.speedMultiplier);
    await this.moveTo(x, y, r);
  }

  async drillPeckBreakChip(x, y, depth, r = 10, q = 3) {
    await this.moveTo(x, y, r);

    let currentZ = r;

    while (currentZ > depth) {
      const nextZ = Math.max(currentZ - q, depth);
      await this.moveTo(x, y, nextZ);
      await this.wait(120 / this.speedMultiplier);
      await this.moveTo(x, y, nextZ + 1.5);
      currentZ = nextZ;
    }

    await this.moveTo(x, y, r);
  }

  async drillDeep(x, y, depth, r = 10, q = 5) {
    await this.moveTo(x, y, r);

    let currentZ = r;

    while (currentZ > depth) {
      const nextZ = Math.max(currentZ - q, depth);
      await this.moveTo(x, y, nextZ);
      await this.wait(120 / this.speedMultiplier);
      await this.moveTo(x, y, r);
      currentZ = nextZ;

      if (currentZ > depth) {
        await this.moveTo(x, y, currentZ + 1);
      }
    }

    await this.moveTo(x, y, r);
  }

  reset() {
    this.group.position.set(-30, 126, -20);
    this.group.rotation.y = 0;
    this.spindleOn = false;
  }

  wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}