import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RotateCw, Maximize2, Eye, Compass } from 'lucide-react';

export interface ThreeCanvasContainerProps {
  onSetupScene: (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => () => void;
  dimensionBadges?: { label: string; value: string }[];
  title?: string;
  className?: string;
}

export const ThreeCanvasContainer: React.FC<ThreeCanvasContainerProps> = ({
  onSetupScene,
  dimensionBadges = [],
  title,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Viewer state
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isWireframe, setIsWireframe] = useState<boolean>(false);

  // References to keep animation loop & controls running
  const controlsRef = useRef<{
    camera: THREE.PerspectiveCamera | null;
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    spherical: { radius: number; theta: number; phi: number };
    target: THREE.Vector3;
    isDragging: boolean;
    previousMousePosition: { x: number; y: number };
    autoRotate: boolean;
  }>({
    camera: null,
    renderer: null,
    scene: null,
    spherical: { radius: 10, theta: Math.PI / 4, phi: Math.PI / 3 },
    target: new THREE.Vector3(0, 0, 0),
    isDragging: false,
    previousMousePosition: { x: 0, y: 0 },
    autoRotate: true,
  });

  // Keep autoRotate ref updated
  useEffect(() => {
    controlsRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  // Reset camera view
  const handleResetView = useCallback(() => {
    controlsRef.current.spherical = {
      radius: 10,
      theta: Math.PI / 4,
      phi: Math.PI / 3,
    };
    controlsRef.current.target.set(0, 0, 0);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a); // Slate-900 dark elegant background

    // Subtle grid helper for spatial reference
    const gridHelper = new THREE.GridHelper(20, 20, 0x334155, 0x1e293b);
    gridHelper.position.y = -0.01;
    scene.add(gridHelper);

    // 2. Camera
    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(6, 5, 8);
    camera.lookAt(0, 0, 0);

    // 3. Renderer with antialias
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(10, 15, 10);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.5); // Soft cyan rim light
    dirLight2.position.set(-10, -5, -10);
    scene.add(dirLight2);

    controlsRef.current.camera = camera;
    controlsRef.current.renderer = renderer;
    controlsRef.current.scene = scene;

    // Call scene setup callback which adds 3D meshes and returns cleanup
    const cleanupSceneObjects = onSetupScene(scene, camera);

    // 5. Lightweight Smooth Orbit Interaction
    let animationFrameId: number;

    const updateCameraPosition = () => {
      const { radius, theta, phi } = controlsRef.current.spherical;
      const target = controlsRef.current.target;

      camera.position.x = target.x + radius * Math.sin(phi) * Math.sin(theta);
      camera.position.y = target.y + radius * Math.cos(phi);
      camera.position.z = target.z + radius * Math.sin(phi) * Math.cos(theta);
      camera.lookAt(target);
    };

    const render = () => {
      if (controlsRef.current.autoRotate && !controlsRef.current.isDragging) {
        controlsRef.current.spherical.theta += 0.005;
      }
      updateCameraPosition();
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    // Mouse / Touch Event Handlers
    const onMouseDown = (e: MouseEvent) => {
      controlsRef.current.isDragging = true;
      controlsRef.current.previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!controlsRef.current.isDragging) return;
      const deltaX = e.clientX - controlsRef.current.previousMousePosition.x;
      const deltaY = e.clientY - controlsRef.current.previousMousePosition.y;

      controlsRef.current.spherical.theta -= deltaX * 0.008;
      controlsRef.current.spherical.phi = Math.max(
        0.1,
        Math.min(Math.PI - 0.1, controlsRef.current.spherical.phi - deltaY * 0.008)
      );

      controlsRef.current.previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      controlsRef.current.isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      controlsRef.current.spherical.radius = Math.max(
        2,
        Math.min(30, controlsRef.current.spherical.radius + e.deltaY * 0.015)
      );
    };

    // Touch events for mobile/tablet
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        controlsRef.current.isDragging = true;
        controlsRef.current.previousMousePosition = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!controlsRef.current.isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - controlsRef.current.previousMousePosition.x;
      const deltaY = e.touches[0].clientY - controlsRef.current.previousMousePosition.y;

      controlsRef.current.spherical.theta -= deltaX * 0.008;
      controlsRef.current.spherical.phi = Math.max(
        0.1,
        Math.min(Math.PI - 0.1, controlsRef.current.spherical.phi - deltaY * 0.008)
      );

      controlsRef.current.previousMousePosition = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };

    const onTouchEnd = () => {
      controlsRef.current.isDragging = false;
    };

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newWidth = entry.contentRect.width;
        const newHeight = entry.contentRect.height;
        if (newWidth > 0 && newHeight > 0) {
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(newWidth, newHeight);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      cleanupSceneObjects();
      resizeObserver.disconnect();
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      renderer.dispose();
    };
  }, [onSetupScene]);

  // Wireframe toggle
  useEffect(() => {
    const scene = controlsRef.current.scene;
    if (!scene) return;
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat) => {
            if (mat && 'wireframe' in mat) {
              (mat as any).wireframe = isWireframe;
            }
          });
        } else if (mesh.material && 'wireframe' in mesh.material) {
          (mesh.material as any).wireframe = isWireframe;
        }
      }
    });
  }, [isWireframe]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[340px] sm:min-h-[420px] bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-inner flex flex-col ${className}`}
    >
      <canvas ref={canvasRef} className="w-full h-full cursor-grab active:cursor-grabbing block" />

      {/* Top Header Controls Overlay */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none select-none">
        {title ? (
          <div className="bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-700/60 text-slate-200 text-xs font-semibold flex items-center gap-1.5 shadow-xs">
            <Compass className="w-3.5 h-3.5 text-teal-400" />
            <span>{title}</span>
          </div>
        ) : <div />}

        <div className="flex items-center gap-1.5 pointer-events-auto">
          {/* Auto Rotate Toggle */}
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`p-1.5 rounded-lg border text-xs transition-colors shadow-xs ${
              autoRotate
                ? 'bg-teal-600/90 text-white border-teal-500 hover:bg-teal-600'
                : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title={autoRotate ? 'Matikan Putar Otomatis' : 'Aktifkan Putar Otomatis'}
            aria-label="Putar otomatis"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          {/* Wireframe Toggle */}
          <button
            type="button"
            onClick={() => setIsWireframe((prev) => !prev)}
            className={`p-1.5 rounded-lg border text-xs transition-colors shadow-xs ${
              isWireframe
                ? 'bg-blue-600/90 text-white border-blue-500 hover:bg-blue-600'
                : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title="Toggle Wireframe Rangka"
            aria-label="Wireframe rangka"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          {/* Reset Camera View */}
          <button
            type="button"
            onClick={handleResetView}
            className="p-1.5 rounded-lg border bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700 text-xs transition-colors shadow-xs"
            title="Reset Sudut Pandang Kamera"
            aria-label="Reset kamera"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Dimension Badges Overlay */}
      {dimensionBadges.length > 0 && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none select-none">
          <div className="flex items-center gap-1.5 flex-wrap">
            {dimensionBadges.map((badge, idx) => (
              <span
                key={idx}
                className="bg-slate-900/85 backdrop-blur-md px-2 py-0.5 rounded-md border border-slate-700/60 text-[10px] font-mono text-teal-300 shadow-2xs"
              >
                <strong className="text-slate-400 font-normal mr-1">{badge.label}:</strong>
                {badge.value}
              </span>
            ))}
          </div>
          <span className="text-[10px] text-slate-500 hidden sm:inline bg-slate-900/70 px-2 py-0.5 rounded">
            Drag untuk rotasi • Scroll untuk zoom
          </span>
        </div>
      )}
    </div>
  );
};
