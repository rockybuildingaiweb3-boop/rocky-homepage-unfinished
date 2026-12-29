import * as THREE from 'three';
import { getFragmentShaders, vertexShader } from './shaders';
import { computeMeshCenterOffsetX, type GalleryPose } from './studioLoopLogic';

export class StudioImageMesh {
  element: HTMLImageElement;
  dimensionsNode: HTMLElement;
  scene: THREE.Scene;
  offset: THREE.Vector2;
  sizes: THREE.Vector2;
  material!: THREE.ShaderMaterial;
  geometry!: THREE.PlaneGeometry;
  mesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  activeFragmentShader: string = '';
  texture: THREE.Texture | null = null;

  cachedBaseLeft: number = 0;
  cachedWidth: number = 0;
  cachedHeight: number = 0;
  cachedImgWidth: number = 300;
  cachedImgHeight: number = 400;

  hasLoaded: boolean = false;
  hasFailed: boolean = false;
  isDisposed: boolean = false;
  private startTimeMs: number;
  private onTextureReady?: () => void;

  shaders: {
    fragment: { vertical: string; horizontal: string };
    vertex: string;
  };

  uniforms: {
    uTexture: { value: THREE.Texture | null };
    uMeshSize: { value: THREE.Vector2 };
    uImgSize: { value: THREE.Vector2 };
    uTime: { value: number };
    uOffset: { value: THREE.Vector2 };
    uAlpha: { value: number };
    uReveal: { value: THREE.Vector2 };
  };

  constructor(
    element: HTMLImageElement,
    scene: THREE.Scene,
    dimensionsNode: HTMLElement,
    private readonly container: HTMLElement,
    initialTrackX: number = 0,
    viewportWidth: number = typeof window !== 'undefined' ? window.innerWidth : 1200,
    onTextureReady?: () => void
  ) {
    this.element = element;
    this.scene = scene;
    this.dimensionsNode = dimensionsNode;
    this.offset = new THREE.Vector2(0, 0);
    this.sizes = new THREE.Vector2(0, 0);
    this.startTimeMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.onTextureReady = onTextureReady;

    const frags = getFragmentShaders();
    this.shaders = {
      vertex: vertexShader,
      fragment: {
        vertical: frags.vertical,
        horizontal: frags.horizontal,
      },
    };

    this.uniforms = {
      uTexture: { value: null },
      uMeshSize: { value: new THREE.Vector2(0, 0) },
      uImgSize: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0.0 },
      uOffset: { value: new THREE.Vector2(0.0, 0.0) },
      uAlpha: { value: 1 },
      uReveal: { value: new THREE.Vector2(1, -1) },
    };

    this.createMesh(initialTrackX, viewportWidth);
  }

  /**
   * Measures DOM layout rects and caches base horizontal offset relative to trackX = 0.
   * Called only on init, ResizeObserver changes, or explicit transition sync — never on every steady frame.
   */
  updateLayoutCache(currentTrackX: number, viewportWidth: number): void {
    if (this.isDisposed) return;

    const rect = this.dimensionsNode.getBoundingClientRect();

    // The DOM plate may already be receding when a texture arrives. Start
    // with its untransformed box and apply the same pose exactly once.
    this.cachedWidth = this.dimensionsNode.offsetWidth;
    this.cachedHeight = this.dimensionsNode.offsetHeight;
    // On short landscape screens the carousel sits beside the title.
    this.cachedBaseLeft = rect.left - this.container.getBoundingClientRect().left - currentTrackX;
    // The DOM image box already has the cropped ratio. Use the source aspect
    // ratio so the shader matches object-fit: cover on both portrait and landscape art.
    this.cachedImgWidth = this.element.naturalWidth || this.element.width || 300;
    this.cachedImgHeight = this.element.naturalHeight || this.element.height || 400;

    this.sizes.set(this.cachedWidth, this.cachedHeight);
    this.uniforms.uMeshSize.value.set(this.cachedWidth, this.cachedHeight);
    this.uniforms.uImgSize.value.set(this.cachedImgWidth, this.cachedImgHeight);

    if (this.mesh) {
      this.mesh.scale.set(this.cachedWidth || 1, this.cachedHeight || 1, 1);
    }

    this.applyCachedPosition(currentTrackX, viewportWidth);
  }

  applyCachedPosition(currentTrackX: number, viewportWidth: number): void {
    const offsetX = computeMeshCenterOffsetX(
      this.cachedBaseLeft,
      currentTrackX,
      this.cachedWidth,
      viewportWidth
    );
    this.offset.set(offsetX, 0);
    if (this.mesh) {
      this.mesh.position.set(offsetX, 0, 0);
    }
  }

  createMesh(initialTrackX: number, viewportWidth: number): void {
    // 32x32 subdivisions ensure smooth vertex deformation and wave ripple
    this.geometry = new THREE.PlaneGeometry(1, 1, 32, 32);

    this.activeFragmentShader = this.loadFragmentShader;
    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: this.shaders.vertex,
      fragmentShader: this.activeFragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    // Keep mesh hidden until texture finishes loading so original HTML <img> remains visible with zero flash
    this.mesh.visible = false;
    this.updateLayoutCache(initialTrackX, viewportWidth);
    this.scene.add(this.mesh);

    // Keep the DOM picture until the first frame that actually draws this mesh.
    // A suspended tab or an offscreen plate can spend a long time between
    // decoding the bitmap and uploading it to the GPU.
    this.mesh.onAfterRender = () => {
      if (this.element.style.opacity !== '0') this.element.style.opacity = '0';
    };
    this.element.addEventListener('load', this.usePrint);
    this.element.addEventListener('error', this.showFallback);
    if (this.element.complete && this.element.naturalWidth) this.usePrint();
  }

  // The picture is the sole owner of network priority, cancellation and
  // format fallback. Never let a separate texture loader race the first print.
  private usePrint = () => {
    if (this.isDisposed || !this.element.naturalWidth) return;
    // A failed full-size request can fire a second load for the small proof.
    // Leave that proof in the HTML layer, even when the renderer starts late.
    if (this.element.currentSrc.includes('/studio/thumbs/')) {
      this.showFallback();
      return;
    }
    this.texture?.dispose();
    this.texture = new THREE.Texture(this.element);
    this.texture.needsUpdate = true;
    this.uniforms.uTexture.value = this.texture;
    this.hasLoaded = true;
    this.hasFailed = false;
    this.cachedImgWidth = this.element.naturalWidth;
    this.cachedImgHeight = this.element.naturalHeight;
    this.uniforms.uImgSize.value.set(this.cachedImgWidth, this.cachedImgHeight);
    this.checkShader();
    this.onTextureReady?.();
  };

  private showFallback = () => {
    this.hasFailed = true;
    this.hasLoaded = false;
    this.mesh.visible = false;
    this.element.style.opacity = '';
    this.texture?.dispose();
    this.texture = null;
    this.uniforms.uTexture.value = null;
    this.onTextureReady?.();
  };

  render(speed: number, currentTrackX: number, viewportWidth: number, pose?: GalleryPose): void {
    if (this.isDisposed || this.hasFailed || !this.hasLoaded || !this.mesh) return;

    if (pose) {
      this.mesh.visible = pose.opacity > 0;
      this.mesh.position.set(pose.x, 0, 0);
      this.mesh.scale.set(this.cachedWidth * pose.scale, this.cachedHeight * pose.scale, 1);
      this.uniforms.uAlpha.value = pose.opacity;
      this.uniforms.uReveal.value.set(pose.x < 0 ? -1 : 1, pose.cut);
    } else {
      this.applyCachedPosition(currentTrackX, viewportWidth);
    }
    this.checkShader();

    // Keep displacement inside the print subtle, including on long jumps.
    const factorX = -0.00012;
    const factorY = 0.00003;
    const clampedOffsetX = Math.max(-0.06, Math.min(0.06, speed * factorX));
    const clampedOffsetY = Math.max(0, Math.min(0.02, Math.abs(speed * factorY)));
    this.uniforms.uOffset.value.set(clampedOffsetX, clampedOffsetY);
    this.uniforms.uTime.value = (performance.now() - this.startTimeMs) * 0.0008;
  }

  checkShader(): void {
    const targetShader = this.loadFragmentShader;
    if (targetShader === this.activeFragmentShader) return;
    this.activeFragmentShader = targetShader;

    if (this.material) {
      this.material.fragmentShader = this.activeFragmentShader;
      this.material.needsUpdate = true;
    }
  }

  private get loadFragmentShader(): string {
    if (this.sizes.y > 0 && this.sizes.x / this.sizes.y < this.cachedImgWidth / this.cachedImgHeight) {
      return this.shaders.fragment.horizontal;
    } else {
      return this.shaders.fragment.vertical;
    }
  }

  dispose(): void {
    this.isDisposed = true;
    this.element.removeEventListener('load', this.usePrint);
    this.element.removeEventListener('error', this.showFallback);
    if (this.mesh && this.scene) {
      this.scene.remove(this.mesh);
    }
    if (this.geometry) {
      this.geometry.dispose();
    }
    if (this.material) {
      this.material.dispose();
    }
    if (this.texture) {
      this.texture.dispose();
      this.texture = null;
    }
    if (this.element) {
      this.element.style.opacity = '';
    }
  }
}
