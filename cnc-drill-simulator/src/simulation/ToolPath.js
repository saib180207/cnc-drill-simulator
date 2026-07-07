import * as THREE from 'three';

export class ToolPath {
  constructor(scene) {
    this.scene = scene;
    this.objects = [];
    this.material = new THREE.LineBasicMaterial({
      color: 0x1e90ff
    });
  }

  mapX(x) {
    return x - 50;
  }

  mapY(y) {
    return y - 40;
  }

  cncToThree(x, y, z = 10) {
    return new THREE.Vector3(
      this.mapX(x),
      116 + z,
      this.mapY(y)
    );
  }

  clear() {
    this.objects.forEach(obj => this.scene.remove(obj));
    this.objects = [];
  }

  draw(instructions) {
    this.clear();

    let currentX = 0;
    let currentY = 0;
    let currentZ = 10;

    const points = [];

    instructions.forEach(instruction => {
      const x = instruction.x ?? currentX;
      const y = instruction.y ?? currentY;
      const z = instruction.z ?? currentZ;
      const r = instruction.r ?? 10;
      const q = instruction.q ?? 5;

      if (
        instruction.command === 'G00' ||
        instruction.command === 'G0' ||
        instruction.command === 'G01' ||
        instruction.command === 'G1'
      ) {
        points.push(this.cncToThree(currentX, currentY, currentZ));
        points.push(this.cncToThree(x, y, z));

        currentX = x;
        currentY = y;
        currentZ = z;
      }

      if (instruction.command === 'G81' || instruction.command === 'G82') {
        const depthZ = z ?? -10;

        points.push(this.cncToThree(currentX, currentY, currentZ));
        points.push(this.cncToThree(x, y, r));

        points.push(this.cncToThree(x, y, r));
        points.push(this.cncToThree(x, y, depthZ));

        points.push(this.cncToThree(x, y, depthZ));
        points.push(this.cncToThree(x, y, r));

        currentX = x;
        currentY = y;
        currentZ = r;
      }

      if (instruction.command === 'G73') {
        const depthZ = z ?? -10;
        let tempZ = r;

        points.push(this.cncToThree(currentX, currentY, currentZ));
        points.push(this.cncToThree(x, y, r));

        while (tempZ > depthZ) {
          const nextZ = Math.max(tempZ - q, depthZ);

          points.push(this.cncToThree(x, y, tempZ));
          points.push(this.cncToThree(x, y, nextZ));

          points.push(this.cncToThree(x, y, nextZ));
          points.push(this.cncToThree(x, y, nextZ + 1.5));

          tempZ = nextZ;
        }

        points.push(this.cncToThree(x, y, tempZ));
        points.push(this.cncToThree(x, y, r));

        currentX = x;
        currentY = y;
        currentZ = r;
      }

      if (instruction.command === 'G83') {
        const depthZ = z ?? -10;
        let tempZ = r;

        points.push(this.cncToThree(currentX, currentY, currentZ));
        points.push(this.cncToThree(x, y, r));

        while (tempZ > depthZ) {
          const nextZ = Math.max(tempZ - q, depthZ);

          points.push(this.cncToThree(x, y, tempZ));
          points.push(this.cncToThree(x, y, nextZ));

          points.push(this.cncToThree(x, y, nextZ));
          points.push(this.cncToThree(x, y, r));

          tempZ = nextZ;

          if (tempZ > depthZ) {
            points.push(this.cncToThree(x, y, r));
            points.push(this.cncToThree(x, y, tempZ + 1));
          }
        }

        currentX = x;
        currentY = y;
        currentZ = r;
      }
    });

    if (points.length < 2) return;

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.LineSegments(geometry, this.material);

    this.scene.add(line);
    this.objects.push(line);
  }
}