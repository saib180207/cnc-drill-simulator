import * as THREE from 'three';

export class Scene3D {
  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf4f4f4);
  }

  getScene() {
    return this.scene;
  }
}