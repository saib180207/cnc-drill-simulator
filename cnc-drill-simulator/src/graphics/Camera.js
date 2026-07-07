import * as THREE from 'three';

export class Camera3D {
  constructor(width, height) {
    this.camera = new THREE.PerspectiveCamera(
      55,
      width / height,
      0.1,
      3000
    );

    this.setIsometric();
  }

  setIsometric() {
    this.camera.position.set(280, 220, 280);
    this.camera.lookAt(20, 30, 0);
  }

  setTop() {
    this.camera.position.set(20, 520, 0.1);
    this.camera.lookAt(20, 20, 0);
  }

  setFront() {
    this.camera.position.set(20, 130, 520);
    this.camera.lookAt(20, 30, 0);
  }

  setRight() {
    this.camera.position.set(520, 130, 0);
    this.camera.lookAt(20, 30, 0);
  }

  getCamera() {
    return this.camera;
  }
}