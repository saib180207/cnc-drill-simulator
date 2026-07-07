import * as THREE from 'three';

export class Machine {
  constructor(scene) {
    this.scene = scene;

    this.fixedGroup = new THREE.Group();
    this.headGroup = new THREE.Group();
    this.tableGroup = new THREE.Group();

    scene.add(this.fixedGroup);
    scene.add(this.headGroup);
    scene.add(this.tableGroup);

    const dark = new THREE.MeshStandardMaterial({
      color: 0x2f2f2f,
      metalness: 0.8,
      roughness: 0.28
    });

    const gray = new THREE.MeshStandardMaterial({
      color: 0x777777,
      metalness: 0.75,
      roughness: 0.25
    });

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(360, 22, 250),
      gray
    );
    base.position.set(0, -11, 0);
    this.fixedGroup.add(base);

    const column = new THREE.Mesh(
      new THREE.BoxGeometry(65, 250, 70),
      dark
    );
    column.position.set(-135, 125, 0);
    this.fixedGroup.add(column);

    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(270, 38, 75),
      dark
    );
    arm.position.set(-20, 235, 0);
    this.fixedGroup.add(arm);

    const headTop = new THREE.Mesh(
      new THREE.BoxGeometry(210, 14, 115),
      dark
    );
    headTop.position.set(45, 205, 0);
    this.headGroup.add(headTop);

    const headLeft = new THREE.Mesh(
      new THREE.BoxGeometry(14, 95, 115),
      gray
    );
    headLeft.position.set(-55, 158, 0);
    this.headGroup.add(headLeft);

    const headRight = new THREE.Mesh(
      new THREE.BoxGeometry(14, 95, 115),
      gray
    );
    headRight.position.set(145, 158, 0);
    this.headGroup.add(headRight);

    const headFront = new THREE.Mesh(
      new THREE.BoxGeometry(210, 95, 14),
      gray
    );
    headFront.position.set(45, 158, 50);
    this.headGroup.add(headFront);

    const headBack = new THREE.Mesh(
      new THREE.BoxGeometry(210, 95, 14),
      gray
    );
    headBack.position.set(45, 158, -50);
    this.headGroup.add(headBack);

    const rearSupport = new THREE.Mesh(
      new THREE.BoxGeometry(80, 35, 95),
      dark
    );
    rearSupport.position.set(-95, 185, 0);
    this.fixedGroup.add(rearSupport);
  }

  getHeadGroup() {
    return this.headGroup;
  }

  getTableGroup() {
    return this.tableGroup;
  }

  resetAxes() {
    this.headGroup.position.set(0, 0, 0);
    this.tableGroup.position.set(0, 0, 0);
  }
}