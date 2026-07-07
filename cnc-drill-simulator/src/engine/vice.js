import * as THREE from 'three';

export class Vice {
  constructor(scene) {
    const dark = new THREE.MeshStandardMaterial({
      color: 0x333333,
      metalness: 0.8,
      roughness: 0.3
    });

    const jawMaterial = new THREE.MeshStandardMaterial({
      color: 0x555555,
      metalness: 0.8,
      roughness: 0.25
    });

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(120, 10, 70),
      dark
    );
    base.position.set(0, 28, 0);
    scene.add(base);

    const leftJaw = new THREE.Mesh(
      new THREE.BoxGeometry(15, 25, 70),
      jawMaterial
    );
    leftJaw.position.set(-50, 45, 0);
    scene.add(leftJaw);

    const rightJaw = new THREE.Mesh(
      new THREE.BoxGeometry(15, 25, 70),
      jawMaterial
    );
    rightJaw.position.set(50, 45, 0);
    scene.add(rightJaw);
  }
}