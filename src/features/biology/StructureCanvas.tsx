import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, RotateCw } from 'lucide-react';
import type { MolecularStructure } from './structureData';

const ELEMENT_COLORS: Record<string, string> = {
  H: '#e8ece8', C: '#58756e', N: '#668ab1', O: '#c97868', S: '#d39b4c', P: '#a47cac', F: '#74a98b', CL: '#79a77a', BR: '#986e52', I: '#80639a',
};

const ELEMENT_RADII: Record<string, number> = { H: 0.09, C: 0.17, N: 0.16, O: 0.15, S: 0.19, P: 0.19, F: 0.14, CL: 0.18, BR: 0.19, I: 0.2 };

function disposeObject(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    mesh.geometry?.dispose();
    if (Array.isArray(mesh.material)) mesh.material.forEach((material) => material.dispose());
    else mesh.material?.dispose();
  });
}

function confidenceColor(confidence?: number) {
  if (confidence === undefined || !Number.isFinite(confidence)) return '#568b7d';
  if (confidence >= 90) return '#347b6e';
  if (confidence >= 70) return '#d39b4c';
  return '#c87569';
}

function addSphere(root: THREE.Group, position: THREE.Vector3, radius: number, color: string, scale = new THREE.Vector3(1, 1, 1), opacity = 1) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.01, transparent: opacity < 1, opacity });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 22, 16), material);
  sphere.position.copy(position);
  sphere.scale.copy(scale);
  root.add(sphere);
  return sphere;
}

function addTube(root: THREE.Group, points: THREE.Vector3[], radius: number, color: string, segments = 48) {
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, 9, false),
    new THREE.MeshStandardMaterial({ color, roughness: 0.56 }),
  );
  root.add(mesh);
  return mesh;
}

function buildConcept(root: THREE.Group, model: Extract<MolecularStructure, { kind: 'concept' }>['model']) {
  const palette = { green: '#438273', greenLight: '#b4cfc0', red: '#bd756c', redDark: '#8f5c59', gold: '#d5a458', cream: '#f3e4c4', purple: '#927b9c' };
  if (model === 'kidney-filter') {
    addTube(root, [new THREE.Vector3(-4, 0.9, 0), new THREE.Vector3(-3, 0.9, 0), new THREE.Vector3(-2.2, 0.7, 0)], 0.12, palette.red, 22);
    const coil = Array.from({ length: 150 }, (_, index) => {
      const progress = index / 149;
      const angle = progress * Math.PI * 4.8;
      return new THREE.Vector3(-0.4 + Math.cos(angle) * (1.18 - progress * 0.25), Math.sin(angle) * (0.98 - progress * 0.2), Math.sin(angle * 0.45) * 0.5);
    });
    addTube(root, coil, 0.095, palette.red, 210);
    addTube(root, [new THREE.Vector3(0.55, -0.68, 0), new THREE.Vector3(1.1, -1.1, 0.15), new THREE.Vector3(2.05, -1.15, 0.15), new THREE.Vector3(3.4, -1.6, 0.15)], 0.15, palette.green, 36);
    for (let index = 0; index < 5; index += 1) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.1, 8), new THREE.MeshStandardMaterial({ color: '#9fb9aa', roughness: 0.6 }));
      bar.position.set(1.15, -0.72 + index * 0.36, 0);
      bar.rotation.z = Math.PI / 2;
      root.add(bar);
    }
    for (const [x, y, z] of [[0.5, -0.95, 0.38], [1, -1.1, 0.35], [1.55, -1.12, 0.25], [2.15, -1.27, 0.2]]) addSphere(root, new THREE.Vector3(x, y, z), 0.13, palette.gold);
    addSphere(root, new THREE.Vector3(-2.8, 0.9, 0.18), 0.095, palette.cream);
    addSphere(root, new THREE.Vector3(-2.2, 0.7, 0.16), 0.095, palette.cream);
    return;
  }

  if (model === 'blood-cells') {
    const redCells = [[-2.1, 1.35, -0.5], [-0.8, 1.65, 0.45], [1.8, 1.3, -0.25], [2.3, -1.2, 0.2], [-2, -1.1, 0.5], [0.5, -1.7, -0.55]];
    for (const [x, y, z] of redCells) {
      addSphere(root, new THREE.Vector3(x, y, z), 0.77, palette.red, new THREE.Vector3(1, 0.43, 0.88));
      addSphere(root, new THREE.Vector3(x, y + 0.07, z + 0.44), 0.36, palette.redDark, new THREE.Vector3(1, 0.2, 0.84));
    }
    addSphere(root, new THREE.Vector3(0, 0, 0), 1.05, palette.greenLight, new THREE.Vector3(1, 0.9, 0.95), 0.62);
    for (const [x, y, z] of [[-0.45, 0.15, 0.82], [0.08, 0.38, 0.94], [0.42, -0.02, 0.86], [0.08, -0.38, 0.77], [-0.42, -0.18, 0.74]]) {
      addSphere(root, new THREE.Vector3(x, y, z), 0.32, palette.purple, new THREE.Vector3(0.94, 1.1, 0.85));
    }
    return;
  }

  if (model === 'platelet-plug') {
    const wallMaterial = new THREE.MeshStandardMaterial({ color: '#d99b8e', roughness: 0.62, side: THREE.DoubleSide });
    for (const x of [-2.4, 2.4]) {
      const vessel = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 3, 40, 1, true), wallMaterial);
      vessel.rotation.z = Math.PI / 2;
      vessel.position.x = x;
      root.add(vessel);
    }
    for (let index = 0; index < 22; index += 1) {
      const angle = index * 2.399;
      const radius = 0.18 + (index % 4) * 0.13;
      const x = Math.sin(angle) * radius;
      const y = Math.cos(angle) * radius;
      const z = Math.sin(angle * 0.72) * 0.52;
      addSphere(root, new THREE.Vector3(x, y, z), index % 3 === 0 ? 0.25 : 0.19, index % 4 === 0 ? '#e7bd72' : palette.gold, new THREE.Vector3(1, 0.72, 0.92));
    }
    addSphere(root, new THREE.Vector3(-0.55, -0.62, 0.2), 0.16, palette.gold);
    addSphere(root, new THREE.Vector3(0.62, 0.68, -0.15), 0.16, palette.gold);
    return;
  }

  // LDL and HDL use the same simplified particle layout; the report does not contain a particle reconstruction.
  addSphere(root, new THREE.Vector3(0, 0, 0), 1.62, '#dfb86e', new THREE.Vector3(1, 0.96, 0.92));
  addSphere(root, new THREE.Vector3(0, 0, 0.1), 1.9, palette.greenLight, new THREE.Vector3(1, 0.96, 0.92), 0.42);
  for (let index = 0; index < 22; index += 1) {
    const angle = (index / 22) * Math.PI * 2;
    const y = Math.sin(angle) * Math.cos(index * 1.37) * 0.86;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const position = new THREE.Vector3(Math.cos(angle) * ring * 1.9, y * 1.9, Math.sin(angle) * ring * 1.9);
    addSphere(root, position, index % 4 === 0 ? 0.21 : 0.13, index % 4 === 0 ? palette.red : palette.green, new THREE.Vector3(0.9, 1.2, 0.9));
  }
  for (const [x, y, z] of [[-0.6, 0.6, 1.63], [0.75, -0.42, 1.65], [0.15, 0.93, 1.58], [-1.24, -0.2, 1.35], [1.16, 0.5, 1.35]]) addSphere(root, new THREE.Vector3(x, y, z), 0.12, palette.cream);
}

function conceptLegend(model: Extract<MolecularStructure, { kind: 'concept' }>['model']) {
  if (model === 'kidney-filter') return <><span><i className="legend-blood" />Blood path</span><span><i className="legend-filter" />Filter barrier</span><span><i className="legend-filtrate" />Filtrate path</span></>;
  if (model === 'blood-cells') return <><span><i className="legend-rbc" />Red cells</span><span><i className="legend-wbc" />White cell</span><span><i className="legend-nucleus" />Cell nucleus</span></>;
  if (model === 'platelet-plug') return <><span><i className="legend-vessel" />Vessel wall</span><span><i className="legend-platelet" />Platelets</span></>;
  return <><span><i className="legend-lipid" />Lipid core</span><span><i className="legend-shell" />Particle surface</span><span><i className="legend-cholesterol" />Cholesterol</span></>;
}

export function StructureCanvas({ structure }: { structure: MolecularStructure }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<{ rotate: (direction: number) => void; reset: () => void } | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setUnavailable(true);
      return;
    }

    setUnavailable(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-label', `Interactive 3D ${structure.label}`);
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.tabIndex = -1;
    host.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, structure.kind === 'protein' ? 15.5 : 12.5);
    scene.add(new THREE.HemisphereLight(0xf8fbf6, 0x687d76, 2.3));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 8);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xd8eadf, 1.3);
    fillLight.position.set(-5, -2, 4);
    scene.add(fillLight);

    const root = new THREE.Group();
    scene.add(root);
    let centered: THREE.Vector3[] = [];
    if (structure.kind !== 'concept') {
      const points = structure.atoms.map((atom) => new THREE.Vector3(atom.x, atom.y, atom.z));
      const center = points.reduce((sum, point) => sum.add(point), new THREE.Vector3()).multiplyScalar(1 / points.length);
      centered = points.map((point) => point.sub(center));
      const maximumDistance = Math.max(...centered.map((point) => point.length()), 0.01);
      const scale = (structure.kind === 'protein' ? 4.4 : 3.5) / maximumDistance;
      centered.forEach((point) => point.multiplyScalar(scale));
    }

    if (structure.kind === 'concept') {
      buildConcept(root, structure.model);
    } else if (structure.kind === 'compound') {
      for (const bond of structure.bonds) {
        const start = centered[bond.from];
        const end = centered[bond.to];
        const direction = end.clone().sub(start);
        const length = direction.length();
        if (!length) continue;
        const geometry = new THREE.CylinderGeometry(0.035 + (bond.order - 1) * 0.008, 0.035 + (bond.order - 1) * 0.008, length, 8);
        const material = new THREE.MeshStandardMaterial({ color: '#81948c', roughness: 0.7 });
        const cylinder = new THREE.Mesh(geometry, material);
        cylinder.position.copy(start).add(end).multiplyScalar(0.5);
        cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
        root.add(cylinder);
      }

      structure.atoms.forEach((atom, index) => {
        const element = atom.element.toUpperCase();
        const geometry = new THREE.SphereGeometry(ELEMENT_RADII[element] ?? 0.16, 18, 14);
        const material = new THREE.MeshStandardMaterial({ color: ELEMENT_COLORS[element] ?? '#71857d', roughness: 0.34, metalness: 0.02 });
        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.copy(centered[index]);
        root.add(sphere);
      });
    } else {
      const positions = new Float32Array(centered.length * 3);
      const colors = new Float32Array(centered.length * 3);
      centered.forEach((point, index) => {
        positions.set([point.x, point.y, point.z], index * 3);
        const color = new THREE.Color(confidenceColor(structure.atoms[index].confidence));
        colors.set([color.r, color.g, color.b], index * 3);
      });
      const backboneGeometry = new THREE.BufferGeometry();
      backboneGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      backboneGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const backbone = new THREE.Line(backboneGeometry, new THREE.LineBasicMaterial({ vertexColors: true, linewidth: 2 }));
      root.add(backbone);

      structure.atoms.forEach((atom, index) => {
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(0.072, 10, 8),
          new THREE.MeshStandardMaterial({ color: confidenceColor(atom.confidence), roughness: 0.55 }),
        );
        sphere.position.copy(centered[index]);
        root.add(sphere);
      });
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = false;
    controls.enablePan = false;
    controls.minDistance = structure.kind === 'protein' ? 6 : 4;
    controls.maxDistance = structure.kind === 'protein' ? 20 : 15;

    const draw = () => renderer.render(scene, camera);
    const resize = () => {
      if (!host.clientWidth) return;
      const width = host.clientWidth;
      const height = host.clientHeight || 300;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      draw();
    };

    controls.addEventListener('change', draw);
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    controlsRef.current = {
      rotate: (direction) => { root.rotation.y += direction * Math.PI / 8; draw(); },
      reset: () => { root.rotation.set(0, 0, 0); controls.reset(); draw(); },
    };

    return () => {
      observer.disconnect();
      controls.removeEventListener('change', draw);
      controls.dispose();
      controlsRef.current = null;
      disposeObject(root);
      renderer.dispose();
      host.replaceChildren();
    };
  }, [structure]);

  return (
    <div className="structure-viewer">
      {unavailable ? (
        <div className="structure-unavailable" role="status">This browser could not open a 3D scene. Use the stage diagram above or open the public structure source.</div>
      ) : (
        <div className="structure-canvas" ref={hostRef} />
      )}
      <div className="structure-controls" aria-label="3D model controls">
        <span>Drag to rotate, or use the controls</span>
        <button type="button" aria-label="Rotate model left" onClick={() => controlsRef.current?.rotate(-1)}><RotateCcw size={14} aria-hidden="true" /> Rotate left</button>
        <button type="button" aria-label="Rotate model right" onClick={() => controlsRef.current?.rotate(1)}><RotateCw size={14} aria-hidden="true" /> Rotate right</button>
        <button type="button" aria-label="Reset 3D model view" onClick={() => controlsRef.current?.reset()}><RotateCcw size={14} aria-hidden="true" /> Reset</button>
      </div>
      {structure.kind === 'concept' ? (
        <div className="structure-legend" aria-label="Concept scene legend">{conceptLegend(structure.model)}</div>
      ) : structure.kind === 'protein' ? (
        <div className="structure-legend" aria-label="AlphaFold model confidence legend">
          <span><i className="confidence-high" /> Higher model confidence ≥90</span>
          <span><i className="confidence-medium" /> Intermediate 70–89</span>
          <span><i className="confidence-low" /> Lower &lt;70</span>
        </div>
      ) : (
        <div className="structure-legend" aria-label="Atom color legend">
          <span><i className="element-carbon" /> Carbon</span><span><i className="element-nitrogen" /> Nitrogen</span><span><i className="element-oxygen" /> Oxygen</span>
        </div>
      )}
      <span className="visually-hidden">{structure.label} structure, shown as an interactive scientific model.</span>
    </div>
  );
}
