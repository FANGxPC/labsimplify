import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { BodySystemId } from '../report/model';

interface BodyMapProps {
  selectedSystem: BodySystemId;
  onSelect: (system: BodySystemId) => void;
  counts: Partial<Record<BodySystemId, number>>;
}

const systems: Array<{ id: Exclude<BodySystemId, 'other'>; label: string }> = [
  { id: 'kidney', label: 'Kidney function' },
  { id: 'liver', label: 'Liver' },
  { id: 'glucose', label: 'Glucose regulation' },
  { id: 'blood', label: 'Blood' },
  { id: 'circulation', label: 'Circulation' },
];

function BodyFallback({ selectedSystem, onSelect }: Pick<BodyMapProps, 'selectedSystem' | 'onSelect'>) {
  return (
    <svg className="body-fallback" viewBox="0 0 240 350" role="img" aria-label="Illustrative body map with selectable system markers">
      <ellipse cx="120" cy="39" rx="21" ry="25" />
      <path className="fallback-body" d="M94 72 Q82 76 67 91 L48 155 Q46 166 57 170 L73 126 L80 180 L84 260 L76 325 Q91 335 105 328 L111 256 L129 256 L135 328 Q150 335 164 325 L156 260 L160 180 L167 126 L183 170 Q194 166 192 155 L173 91 Q158 76 146 72Z" />
      <path className="fallback-body" d="M94 71 Q120 83 146 71 L139 96 L101 96Z" />
      {systems.slice(0, 5).map((system, index) => {
        const points: Record<string, [number, number]> = { kidney: [120, 203], liver: [132, 166], glucose: [120, 185], blood: [120, 126], circulation: [121, 142] };
        const [cx, cy] = points[system.id];
        return <circle key={system.id} className={selectedSystem === system.id ? 'fallback-dot selected' : 'fallback-dot'} cx={cx + (index === 0 ? -12 : index === 1 ? 10 : 0)} cy={cy} r="8" onClick={() => onSelect(system.id)} />;
      })}
      <text x="120" y="344" textAnchor="middle">Illustrative map</text>
    </svg>
  );
}

export function BodyMap({ selectedSystem, onSelect, counts }: BodyMapProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setWebgl(false);
      return;
    }
    setWebgl(true);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
    camera.position.set(0, 0.05, 6.4);
    const rendererPixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
    renderer.setPixelRatio(rendererPixelRatio);
    renderer.setClearColor(0xf7f8f4, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xf5faf4, 0x61756c, 2.2));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(-3, 4, 5);
    scene.add(keyLight);
    const fill = new THREE.DirectionalLight(0xa7c8ba, 1.35);
    fill.position.set(3, 1, -2);
    scene.add(fill);

    const group = new THREE.Group();
    groupRef.current = group;
    scene.add(group);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xc3d2ca, roughness: 0.56, metalness: 0.04 });
    const limbMat = new THREE.MeshStandardMaterial({ color: 0xd0ddd4, roughness: 0.6 });
    const organMats: Record<Exclude<BodySystemId, 'other'>, THREE.MeshStandardMaterial> = {
      kidney: new THREE.MeshStandardMaterial({ color: 0x7da995, emissive: 0x000000, roughness: 0.35 }),
      liver: new THREE.MeshStandardMaterial({ color: 0xb88459, emissive: 0x000000, roughness: 0.4 }),
      glucose: new THREE.MeshStandardMaterial({ color: 0xd4a065, emissive: 0x000000, roughness: 0.4 }),
      blood: new THREE.MeshStandardMaterial({ color: 0xc87b70, emissive: 0x000000, roughness: 0.45 }),
      circulation: new THREE.MeshStandardMaterial({ color: 0x7695aa, emissive: 0x000000, roughness: 0.4 }),
    };

    function addMesh(geometry: THREE.BufferGeometry, material: THREE.Material, system?: BodySystemId, position?: [number, number, number], scale?: [number, number, number], rotationZ = 0) {
      const mesh = new THREE.Mesh(geometry, material);
      if (position) mesh.position.set(...position);
      if (scale) mesh.scale.set(...scale);
      mesh.rotation.z = rotationZ;
      if (system) mesh.userData.systemId = system;
      group.add(mesh);
      return mesh;
    }

    // Original low-poly anatomy illustration: a neutral mannequin plus simple system markers.
    addMesh(new THREE.SphereGeometry(0.32, 24, 20), baseMat, undefined, [0, 1.5, 0]);
    addMesh(new THREE.CylinderGeometry(0.12, 0.14, 0.24, 16), baseMat, undefined, [0, 1.19, 0]);
    addMesh(new THREE.CapsuleGeometry(0.48, 1.05, 6, 20), baseMat, undefined, [0, 0.24, 0]);
    addMesh(new THREE.SphereGeometry(0.4, 20, 16), baseMat, undefined, [0, -0.55, 0]);
    addMesh(new THREE.CapsuleGeometry(0.12, 0.98, 4, 12), limbMat, undefined, [-0.67, 0.14, 0], [1, 1, 1], 0.16);
    addMesh(new THREE.CapsuleGeometry(0.12, 0.98, 4, 12), limbMat, undefined, [0.67, 0.14, 0], [1, 1, 1], -0.16);
    addMesh(new THREE.CapsuleGeometry(0.14, 1.22, 4, 12), limbMat, undefined, [-0.24, -1.52, 0], [1, 1, 1], -0.03);
    addMesh(new THREE.CapsuleGeometry(0.14, 1.22, 4, 12), limbMat, undefined, [0.24, -1.52, 0], [1, 1, 1], 0.03);
    addMesh(new THREE.SphereGeometry(0.25, 16, 12), organMats.liver, 'liver', [0.23, 0.36, 0.44], [1.45, 0.65, 0.72], -0.16);
    addMesh(new THREE.SphereGeometry(0.13, 16, 12), organMats.kidney, 'kidney', [-0.22, -0.28, 0.48], [0.72, 1.25, 0.78], -0.3);
    addMesh(new THREE.SphereGeometry(0.13, 16, 12), organMats.kidney, 'kidney', [0.22, -0.28, 0.48], [0.72, 1.25, 0.78], 0.3);
    addMesh(new THREE.CapsuleGeometry(0.075, 0.26, 4, 12), organMats.glucose, 'glucose', [0, -0.02, 0.48], [1.65, 0.78, 1], 1.42);
    addMesh(new THREE.SphereGeometry(0.13, 16, 12), organMats.circulation, 'circulation', [0.08, 0.62, 0.49], [1, 1.15, 0.75]);
    const vessel = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.02, 0.42), new THREE.Vector3(0.02, 0.62, 0.48), new THREE.Vector3(0, 0.12, 0.46), new THREE.Vector3(0, -0.34, 0.43)]);
    addMesh(new THREE.TubeGeometry(vessel, 32, 0.035, 8, false), organMats.blood, 'blood');

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    controls.enabled = !motionPreference.matches;
    controls.minDistance = 4.8;
    controls.maxDistance = 8;
    controls.target.set(0, 0.05, 0);
    controls.update();

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();
    let frame = 0;
    let animation = 0;
    const draw = () => {
      animation = window.requestAnimationFrame(draw);
      controls.update();
      renderer.render(scene, camera);
      frame += 1;
    };
    draw();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onClick = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const system = raycaster.intersectObjects(group.children, false).map((hit) => hit.object.userData.systemId).find(Boolean) as BodySystemId | undefined;
      if (system && system !== 'other') onSelect(system);
    };
    renderer.domElement.addEventListener('pointerup', onClick);

    return () => {
      window.cancelAnimationFrame(animation);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerup', onClick);
      controls.dispose();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose?.();
        if (Array.isArray(mesh.material)) mesh.material.forEach((material) => material.dispose());
        else mesh.material?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
      groupRef.current = null;
    };
  }, [onSelect]);

  useEffect(() => {
    groupRef.current?.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || !mesh.userData.systemId || Array.isArray(mesh.material)) return;
      const material = mesh.material as THREE.MeshStandardMaterial;
      const systemId = mesh.userData.systemId as BodySystemId;
      const active = systemId === selectedSystem && (counts[systemId] ?? 0) > 0;
      material.emissive.set(active ? material.color : 0x000000);
      material.emissiveIntensity = active ? 0.3 : 0;
    });
  }, [selectedSystem, webgl, counts]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = host?.querySelector('canvas');
    if (!host || !canvas || !webgl) return;
    // Keep the renderer interaction deliberately manual; the selected system is also visible in the accessible list.
    canvas.setAttribute('aria-label', 'Drag to rotate the illustrative body map. Choose a system in the list below.');
    canvas.setAttribute('role', 'img');
  }, [webgl]);

  return (
    <div className="body-map-wrap">
      <div className="body-map-stage" ref={hostRef}>
        {!webgl && <BodyFallback selectedSystem={selectedSystem} onSelect={onSelect} />}
        <div className="map-axis map-axis-top">FRONT VIEW <span>↻ Drag to rotate</span></div>
        <div className="map-caption">System links come from reviewed test descriptions.</div>
      </div>
      <div className="system-picker" role="group" aria-label="Choose an associated body system">
        <button type="button" className={selectedSystem === 'other' ? 'system-chip active' : 'system-chip'} onClick={() => onSelect('other')}>
          <span className="system-dot dot-all" />
          <span>All tests</span>
          <strong>{counts.other ?? 0}</strong>
        </button>
        {systems.map((system) => (
          <button key={system.id} type="button" className={selectedSystem === system.id ? 'system-chip active' : 'system-chip'} onClick={() => onSelect(system.id)}>
            <span className={`system-dot dot-${system.id}`} />
            <span>{system.label}</span>
            <strong>{counts[system.id] ?? 0}</strong>
          </button>
        ))}
      </div>
      <p className="map-limit">Highlighted regions show systems associated with confirmed tests, not a diagnosis.</p>
    </div>
  );
}
