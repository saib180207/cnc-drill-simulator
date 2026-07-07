import * as THREE from 'three';

export class Piece {
  constructor(parentGroup) {
    this.parentGroup = parentGroup;
    this.holes = [];

    this.materialType = 'Aluminio';
    this.shapeType = 'Rectangular';

    this.dimensions = {
      width: 100,
      height: 14,
      depth: 80
    };

    this.materials = {
      'Aluminio': {
        color: 0xb8b8b8,
        metalness: 0.9,
        roughness: 0.22
      },
      'Acero': {
        color: 0x7a7a7a,
        metalness: 1,
        roughness: 0.18
      },
      'Latón': {
        color: 0xc9a227,
        metalness: 0.85,
        roughness: 0.25
      },
      'Nylon': {
        color: 0xf2f2f2,
        metalness: 0.1,
        roughness: 0.55
      }
    };

    this.createPiece();
  }

  getMaterialConfig() {
    return this.materials[this.materialType];
  }

  createMaterial() {
    const config = this.getMaterialConfig();

    return new THREE.MeshStandardMaterial({
      color: config.color,
      metalness: config.metalness,
      roughness: config.roughness,
      side: THREE.DoubleSide
    });
  }

  createPiece() {
    if (this.mesh) {
      this.parentGroup.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
    }

    if (this.shapeType === 'Rectangular') {
      this.createRectangularPiece();
    }

    if (this.shapeType === 'Cuadrada') {
      this.createSquarePiece();
    }

    if (this.shapeType === 'Disco') {
      this.createDiscPiece();
    }
  }

  createRectangularPiece() {
    const shape = new THREE.Shape();

    shape.moveTo(-50, -40);
    shape.lineTo(50, -40);
    shape.lineTo(50, 40);
    shape.lineTo(-50, 40);
    shape.lineTo(-50, -40);

    this.addHolesToShape(shape);

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 14,
      bevelEnabled: false,
      steps: 1
    });

    geometry.rotateX(-Math.PI / 2);
    geometry.computeVertexNormals();

    this.mesh = new THREE.Mesh(geometry, this.createMaterial());
    this.mesh.position.set(0, 55, 0);

    this.parentGroup.add(this.mesh);
  }

  createSquarePiece() {
    const shape = new THREE.Shape();

    shape.moveTo(-40, -40);
    shape.lineTo(40, -40);
    shape.lineTo(40, 40);
    shape.lineTo(-40, 40);
    shape.lineTo(-40, -40);

    this.addHolesToShape(shape);

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 14,
      bevelEnabled: false,
      steps: 1
    });

    geometry.rotateX(-Math.PI / 2);
    geometry.computeVertexNormals();

    this.mesh = new THREE.Mesh(geometry, this.createMaterial());
    this.mesh.position.set(0, 55, 0);

    this.parentGroup.add(this.mesh);
  }

  createDiscPiece() {
    const shape = new THREE.Shape();
    shape.absellipse(0, 0, 42, 42, 0, Math.PI * 2, false);

    this.addHolesToShape(shape);

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 14,
      bevelEnabled: false,
      steps: 1
    });

    geometry.rotateX(-Math.PI / 2);
    geometry.computeVertexNormals();

    this.mesh = new THREE.Mesh(geometry, this.createMaterial());
    this.mesh.position.set(0, 55, 0);

    this.parentGroup.add(this.mesh);
  }

  addHolesToShape(shape) {
    this.holes.forEach(hole => {
      const holePath = new THREE.Path();

      holePath.absellipse(
        hole.x - 50,
        40 - hole.y,
        hole.radius,
        hole.radius,
        0,
        Math.PI * 2,
        false
      );

      shape.holes.push(holePath);
    });
  }

  addHole(x, y, radius = 5) {
    const exists = this.holes.some(hole => hole.x === x && hole.y === y);

    if (!exists) {
      this.holes.push({ x, y, radius });
      this.createPiece();
    }
  }

  clearHoles() {
    this.holes = [];
    this.createPiece();
  }

  setMaterial(type) {
    this.materialType = type;
    this.createPiece();
  }

  setShape(type) {
    this.shapeType = type;
    this.clearHoles();
  }

  getMaterialType() {
    return this.materialType;
  }

  getShapeType() {
    return this.shapeType;
  }
}