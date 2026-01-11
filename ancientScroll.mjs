import * as THREE from "three";

export class AncientScroll {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    this.width = options.width || 960;
    this.height = options.height || 960;
    this.isOpen = false;
    this.onUpdate = options.onUpdate || null; // 回呼函數，用來同步 HTML

    this.init();
  }

  init() {
    // 1. 初始化渲染器
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // 2. 場景與相機 (1:1 比例)
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    this.camera.position.z = 12;

    // 3. 燈光
    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambient);
    const point = new THREE.PointLight(0xffe0b0, 1.5);
    point.position.set(5, 5, 10);
    this.scene.add(point);

    // 4. 捲軸建立 (沿用之前的 Shader 邏輯)
    this.params = { progress: 0, scrollW: 12, scrollH: 7 };
    const geo = new THREE.PlaneGeometry(
      this.params.scrollW,
      this.params.scrollH,
      150,
      30
    );
    geo.translate(-this.params.scrollW / 2, 0, 0);

    this.material = new THREE.MeshStandardMaterial({
      color: 0xead9b6,
      side: THREE.DoubleSide,
      transparent: true,
      roughness: 0.8,
    });

    this.setupShader();

    this.mesh = new THREE.Mesh(geo, this.material);
    this.group = new THREE.Group();
    this.group.add(this.mesh);
    this.group.position.set(4, 0, 0); // 調整在 960x960 畫布中的初始位置
    this.scene.add(this.group);

    this.animate();
  }

  setupShader() {
    this.material.onBeforeCompile = (shader) => {
      shader.uniforms.uProgress = { value: 0 };
      shader.uniforms.uTime = { value: 0 };

      shader.vertexShader =
        `
                uniform float uProgress;
                uniform float uTime;
                varying vec2 vUv;
            ` + shader.vertexShader;

      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
                vUv = uv;
                float x = -position.x;
                float activeWidth = 12.0 * uProgress;
                vec3 transformed = vec3(position);
                if (x > activeWidth) {
                    float angle = (x - activeWidth) / 0.35;
                    transformed.x = -(activeWidth + 0.35 * sin(angle));
                    transformed.z = 0.35 - 0.35 * cos(angle);
                }
                transformed.z += sin(uv.x * 10.0 + uTime) * 0.03;
            `
      );

      // (片段著色器的破損邏輯同上，此處略以簡化)
      this.material.userData.shader = shader;
    };
  }

  toggle() {
    this.isOpen = !this.isOpen;
    gsap.to(this.params, {
      progress: this.isOpen ? 1 : 0,
      duration: 2,
      ease: "elastic.out(1, 0.8)",
      onUpdate: () => {
        if (this.material.userData.shader) {
          this.material.userData.shader.uniforms.uProgress.value =
            this.params.progress;
        }
        // 將 progress 傳回給外部使用
        if (this.onUpdate) this.onUpdate(this.params.progress);
      },
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const t = performance.now() / 1000;
    if (this.material.userData.shader) {
      this.material.userData.shader.uniforms.uTime.value = t;
    }
    this.renderer.render(this.scene, this.camera);
  }
}
