import * as THREE from 'three';

export class Renderer {
  constructor(container) {
    this.container = container;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true
    });

    this.renderer.setSize(
      container.clientWidth,
      container.clientHeight
    );

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2)
    );

    this.renderer.shadowMap.enabled = true;

    container.appendChild(this.renderer.domElement);
  }

  getRenderer() {
    return this.renderer;
  }

  resize() {
    this.renderer.setSize(
      this.container.clientWidth,
      this.container.clientHeight
    );
  }
}