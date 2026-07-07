import * as THREE from 'three';

export class Lights {
  constructor(scene) {
    const ambient = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(ambient);

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.8);
    mainLight.position.set(180, 280, 180);
    scene.add(mainLight);

    const frontLight = new THREE.DirectionalLight(0xffffff, 1.6);
    frontLight.position.set(0, 180, 260);
    scene.add(frontLight);

    const sideLight = new THREE.DirectionalLight(0xffffff, 1.3);
    sideLight.position.set(-250, 180, -120);
    scene.add(sideLight);
  }
}