import * as THREE from 'three';

export class Grid {
  constructor(scene) {
    const grid = new THREE.GridHelper(220, 22, 0x1e90ff, 0x333333);
    grid.position.y = 20;
    scene.add(grid);

    const axes = new THREE.AxesHelper(80);
    axes.position.set(-110, 22, -80);
    scene.add(axes);
  }
}