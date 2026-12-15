import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react';
import type { MolecularStructure, StructureAtom } from './structureData';

const ELEMENT_COLORS: Record<string, string> = {
  H: '#e8ece8', C: '#58756e', N: '#4f7ca8', O: '#c97868', S: '#d39b4c', P: '#a47cac', FE: '#c4493c', F: '#74a98b', CL: '#79a77a',
};

const ELEMENT_RADII: Record<string, number> = {
  H: 0.09, C: 0.17, N: 0.16, O: 0.15, S: 0.19, P: 0.19, FE: 0.24, F: 0.14, CL: 0.18,
};

const CHAIN_COLORS = ['#2f7b6b', '#567f99', '#c27f41', '#886d94', '#4e8a78', '#b0695e'];

function disposeObject(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    mesh.geometry?.dispose();
    if (Array.isArray(mesh.material)) mesh.material.forEach((material) => material.dispose());
    else mesh.material?.dispose();
  });
}

function confidenceColor(confidence?: number): string {
  if (confidence === undefined || !Number.isFinite(confidence)) return '#568b7d';
  if (confidence >= 90) return '#2d7b6c';
  if (confidence >= 70) return '#d39b4c';
  return '#c87569';
}

function addSphere(
  root: THREE.Group,
  position: THREE.Vector3,
  radius: number,
  color: string,
  scale = new THREE.Vector3(1, 1, 1),
  opacity = 1,
) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.52,
    metalness: 0.02,
    transparent: opacity < 1,
    opacity,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 22, 16), material);
  sphere.position.copy(position);
  sphere.scale.copy(scale);
  root.add(sphere);
  return sphere;
}

function addTube(root: THREE.Group, points: THREE.Vector3[], radius: number, color: string, segments = 48) {
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, 10, false),
    new THREE.MeshStandardMaterial({ color, roughness: 0.5 }),
  );
  root.add(mesh);
  return mesh;
}

interface ConceptAnimEntry {
  mesh: THREE.Object3D;
  update: (t: number) => void;
}

function buildConcept(
  root: THREE.Group,
  model: Extract<MolecularStructure, { kind: 'concept' }>['model'],
  animations: ConceptAnimEntry[],
) {
  const palette = {
    green: '#387f6f',
    greenLight: '#b4cfc0',
    red: '#bd756c',
    redDark: '#8f5c59',
    gold: '#d5a458',
    cream: '#f3e4c4',
    purple: '#8e749b',
    coral: '#cb7a6e',
  };

  if (model === 'kidney-filter') {
    addTube(root, [new THREE.Vector3(-4, 0.9, 0), new THREE.Vector3(-3, 0.9, 0), new THREE.Vector3(-2.2, 0.7, 0)], 0.12, palette.red, 22);
    const coil = Array.from({ length: 150 }, (_, index) => {
      const progress = index / 149;
      const angle = progress * Math.PI * 4.8;
      return new THREE.Vector3(-0.4 + Math.cos(angle) * (1.18 - progress * 0.25), Math.sin(angle) * (0.98 - progress * 0.2), Math.sin(angle * 0.45) * 0.5);
    });
    addTube(root, coil, 0.095, palette.red, 210);
    const filtrateCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, -0.68, 0),
      new THREE.Vector3(1.1, -1.1, 0.15),
      new THREE.Vector3(2.05, -1.15, 0.15),
      new THREE.Vector3(3.4, -1.6, 0.15),
    ]);
    addTube(root, filtrateCurve.getPoints(36), 0.15, palette.green, 36);
    for (let index = 0; index < 5; index += 1) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.1, 8), new THREE.MeshStandardMaterial({ color: '#9fb9aa', roughness: 0.6 }));
      bar.position.set(1.15, -0.72 + index * 0.36, 0);
      bar.rotation.z = Math.PI / 2;
      root.add(bar);
    }
    for (let i = 0; i < 6; i += 1) {
      const sphere = addSphere(root, new THREE.Vector3(0.5, -0.95, 0.3), 0.12, palette.gold);
      animations.push({
        mesh: sphere,
        update: (t) => {
          const u = ((t * 0.25 + i / 6) % 1);
          const pt = filtrateCurve.getPointAt(u);
          sphere.position.set(pt.x, pt.y + 0.18, pt.z + 0.12);
        },
      });
    }
    addSphere(root, new THREE.Vector3(-2.8, 0.9, 0.18), 0.1, palette.cream);
    addSphere(root, new THREE.Vector3(-2.2, 0.7, 0.16), 0.1, palette.cream);
    return;
  }

  if (model === 'blood-cells') {
    const redCells: [number, number, number][] = [
      [-2.1, 1.35, -0.5], [-0.8, 1.65, 0.45], [1.8, 1.3, -0.25], [2.3, -1.2, 0.2], [-2, -1.1, 0.5], [0.5, -1.7, -0.55],
    ];
    redCells.forEach(([x, y, z], idx) => {
      const cell = addSphere(root, new THREE.Vector3(x, y, z), 0.77, palette.red, new THREE.Vector3(1, 0.43, 0.88));
      const dimple = addSphere(root, new THREE.Vector3(x, y + 0.07, z + 0.44), 0.36, palette.redDark, new THREE.Vector3(1, 0.2, 0.84));
      animations.push({
        mesh: cell,
        update: (t) => {
          const dy = Math.sin(t * 1.4 + idx) * 0.14;
          cell.position.y = y + dy;
          dimple.position.y = y + 0.07 + dy;
        },
      });
    });
    const wbcShell = addSphere(root, new THREE.Vector3(0, 0, 0), 1.05, palette.greenLight, new THREE.Vector3(1, 0.92, 0.95), 0.62);
    const lobes = [[-0.42, 0.15, 0.35], [0.08, 0.36, 0.42], [0.42, -0.02, 0.36], [0.08, -0.36, 0.32], [-0.38, -0.18, 0.3]].map(([x, y, z]) =>
      addSphere(root, new THREE.Vector3(x, y, z), 0.3, palette.purple, new THREE.Vector3(0.94, 1.1, 0.85)),
    );
    animations.push({
      mesh: wbcShell,
      update: (t) => {
        const s = 1 + Math.sin(t * 1.8) * 0.035;
        wbcShell.scale.set(s, 0.92 * s, 0.95 * s);
        lobes.forEach((lobe, idx) => {
          lobe.rotation.y = t * 0.3 + idx;
        });
      },
    });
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
      const basePos = new THREE.Vector3(Math.sin(angle) * radius, Math.cos(angle) * radius, Math.sin(angle * 0.72) * 0.52);
      const platelet = addSphere(root, basePos, index % 3 === 0 ? 0.24 : 0.18, index % 4 === 0 ? '#e7bd72' : palette.gold, new THREE.Vector3(1, 0.72, 0.92));
      animations.push({
        mesh: platelet,
        update: (t) => {
          const pulse = 1 + Math.sin(t * 2.2 + index * 0.4) * 0.08;
          platelet.position.set(basePos.x * pulse, basePos.y * pulse, basePos.z);
        },
      });
    }
    addSphere(root, new THREE.Vector3(-0.55, -0.62, 0.2), 0.16, palette.gold);
    addSphere(root, new THREE.Vector3(0.62, 0.68, -0.15), 0.16, palette.gold);
    return;
  }

  if (model === 'ldl-particle') {
    // Large spherical LDL core + wrapped ApoB-100 belt + cholesterol droplets
    addSphere(root, new THREE.Vector3(0, 0, 0), 1.65, '#ddb05d', new THREE.Vector3(1, 0.98, 0.96));
    addSphere(root, new THREE.Vector3(0, 0, 0), 1.92, '#efe0c0', new THREE.Vector3(1, 0.98, 0.96), 0.36);
    const apoBeltPts = Array.from({ length: 65 }, (_, i) => {
      const a = (i / 64) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * 1.98, Math.sin(a * 2) * 0.42, Math.sin(a) * 1.98);
    });
    const apoBelt = addTube(root, apoBeltPts, 0.13, palette.coral, 80);
    for (let index = 0; index < 20; index += 1) {
      const angle = (index / 20) * Math.PI * 2;
      const y = Math.sin(angle) * Math.cos(index * 1.37) * 0.86;
      const ring = Math.sqrt(Math.max(0, 1 - y * y));
      const position = new THREE.Vector3(Math.cos(angle) * ring * 1.9, y * 1.9, Math.sin(angle) * ring * 1.9);
      addSphere(root, position, 0.13, index % 3 === 0 ? palette.cream : '#e6c17a');
    }
    animations.push({
      mesh: apoBelt,
      update: (t) => {
        apoBelt.rotation.y = t * 0.35;
      },
    });
    return;
  }

  // hdl-particle: compact discoidal/spherical lipoprotein with dual ApoA-I belts
  addSphere(root, new THREE.Vector3(0, 0, 0), 1.25, '#89b7a4', new THREE.Vector3(1.12, 0.66, 1.12));
  addSphere(root, new THREE.Vector3(0, 0, 0), 1.44, palette.greenLight, new THREE.Vector3(1.12, 0.68, 1.12), 0.38);
  const belt1 = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 47) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 1.56, 0.14, Math.sin(a) * 1.56);
  });
  const belt2 = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 47) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 1.56, -0.14, Math.sin(a) * 1.56);
  });
  const b1 = addTube(root, belt1, 0.11, palette.green, 64);
  const b2 = addTube(root, belt2, 0.11, '#265c50', 64);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    addSphere(root, new THREE.Vector3(Math.cos(a) * 1.32, (i % 2 === 0 ? 1 : -1) * 0.56, Math.sin(a) * 1.32), 0.14, palette.cream);
  }
  animations.push({
    mesh: b1,
    update: (t) => {
      b1.rotation.y = t * 0.45;
      b2.rotation.y = -t * 0.32;
    },
  });
}

function buildRibbon(root: THREE.Group, points: THREE.Vector3[], colorFn: (index: number) => string, radius = 0.085) {
  if (points.length < 4) return;
  const curve = new THREE.CatmullRomCurve3(points);
  const tubularSegments = Math.min(340, Math.max(48, points.length * 2));
  const radialSegments = 7;
  const geometry = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  const posAttr = geometry.getAttribute('position');
  const colors = new Float32Array(posAttr.count * 3);
  const c = new THREE.Color();

  for (let i = 0; i <= tubularSegments; i += 1) {
    const atomIdx = Math.min(points.length - 1, Math.round((i / tubularSegments) * (points.length - 1)));
    c.set(colorFn(atomIdx));
    for (let j = 0; j <= radialSegments; j += 1) {
      const idx = i * (radialSegments + 1) + j;
      if (idx < posAttr.count) colors.set([c.r, c.g, c.b], idx * 3);
    }
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.44, metalness: 0.04 }),
  );
  root.add(mesh);
}

function normalizePoints(allRaw: StructureAtom[][], targetRadius: number) {
  const flat = allRaw.flat();
  if (!flat.length) return { center: new THREE.Vector3(), scale: 1 };
  const center = flat
    .reduce((acc, atom) => acc.add(new THREE.Vector3(atom.x, atom.y, atom.z)), new THREE.Vector3())
    .multiplyScalar(1 / flat.length);
  let maxDist = 0.01;
  for (const atom of flat) {
    const d = Math.hypot(atom.x - center.x, atom.y - center.y, atom.z - center.z);
    if (d > maxDist) maxDist = d;
  }
  return { center, scale: targetRadius / maxDist };
}

function conceptLegend(model: Extract<MolecularStructure, { kind: 'concept' }>['model']) {
  if (model === 'kidney-filter') {
    return (
      <>
        <span><i className="legend-blood" />Blood path</span>
        <span><i className="legend-filter" />Filter barrier</span>
        <span><i className="legend-filtrate" />Filtrate particles</span>
      </>
    );
  }
  if (model === 'blood-cells') {
    return (
      <>
        <span><i className="legend-rbc" />Red cells</span>
        <span><i className="legend-wbc" />White cell</span>
        <span><i className="legend-nucleus" />Multi-lobed nucleus</span>
      </>
    );
  }
  if (model === 'platelet-plug') {
    return (
      <>
        <span><i className="legend-vessel" />Vessel wall</span>
        <span><i className="legend-platelet" />Platelet plug</span>
      </>
    );
  }
  if (model === 'hdl-particle') {
    return (
      <>
        <span><i className="legend-cholesterol" />ApoA-I belt</span>
        <span><i className="legend-shell" />Particle coat</span>
        <span><i className="legend-lipid" />Collected cholesterol</span>
      </>
    );
  }
  return (
    <>
      <span><i className="legend-lipid" />Lipid core</span>
      <span><i className="legend-blood" />ApoB-100 belt</span>
      <span><i className="legend-shell" />Surface coat</span>
    </>
  );
}

export function StructureCanvas({ structure }: { structure: MolecularStructure }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<{ rotate: (direction: number) => void; reset: () => void } | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [animateConcept, setAnimateConcept] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const animateRef = useRef(animateConcept);
  animateRef.current = animateConcept;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
    } catch {
      setUnavailable(true);
      return;
    }

    setUnavailable(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0xfafafa, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-label', `Interactive 3D ${structure.label}`);
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.tabIndex = -1;
    host.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, structure.kind === 'protein' || structure.kind === 'pdb' ? 14.8 : 11.8);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7280, 2.2));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(4, 6, 8);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xd8eadf, 1.3);
    fillLight.position.set(-5, -2, 4);
    scene.add(fillLight);

    const root = new THREE.Group();
    scene.add(root);
    const animations: ConceptAnimEntry[] = [];

    if (structure.kind === 'concept') {
      buildConcept(root, structure.model, animations);
    } else if (structure.kind === 'compound') {
      const { center, scale } = normalizePoints([structure.atoms], 3.4);
      const pts = structure.atoms.map((a) => new THREE.Vector3((a.x - center.x) * scale, (a.y - center.y) * scale, (a.z - center.z) * scale));
      for (const bond of structure.bonds) {
        const start = pts[bond.from];
        const end = pts[bond.to];
        const dir = end.clone().sub(start);
        const len = dir.length();
        if (!len) continue;
        const cyl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036 + (bond.order - 1) * 0.008, 0.036 + (bond.order - 1) * 0.008, len, 8),
          new THREE.MeshStandardMaterial({ color: '#81948c', roughness: 0.65 }),
        );
        cyl.position.copy(start).add(end).multiplyScalar(0.5);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        root.add(cyl);
      }
      structure.atoms.forEach((atom, i) => {
        const el = atom.element.toUpperCase();
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(ELEMENT_RADII[el] ?? 0.16, 18, 14),
          new THREE.MeshStandardMaterial({ color: ELEMENT_COLORS[el] ?? '#71857d', roughness: 0.34, metalness: 0.02 }),
        );
        sphere.position.copy(pts[i]);
        root.add(sphere);
      });
    } else if (structure.kind === 'protein') {
      const { center, scale } = normalizePoints([structure.atoms], 4.4);
      const pts = structure.atoms.map((a) => new THREE.Vector3((a.x - center.x) * scale, (a.y - center.y) * scale, (a.z - center.z) * scale));
      buildRibbon(root, pts, (idx) => confidenceColor(structure.atoms[idx]?.confidence), 0.09);
    } else {
      const allAtomGroups = [...structure.chains.map((c) => c.atoms), structure.ligands];
      const { center, scale } = normalizePoints(allAtomGroups, 4.6);
      structure.chains.forEach((chain, chainIdx) => {
        const pts = chain.atoms.map((a) => new THREE.Vector3((a.x - center.x) * scale, (a.y - center.y) * scale, (a.z - center.z) * scale));
        const chainColor = CHAIN_COLORS[chainIdx % CHAIN_COLORS.length];
        buildRibbon(root, pts, () => chainColor, 0.075);
      });
      structure.ligands.forEach((lig) => {
        const el = lig.element.toUpperCase();
        const isIron = el === 'FE';
        const pos = new THREE.Vector3((lig.x - center.x) * scale, (lig.y - center.y) * scale, (lig.z - center.z) * scale);
        addSphere(root, pos, isIron ? 0.22 : 0.09, isIron ? '#c93a2b' : ELEMENT_COLORS[el] ?? '#d5a458');
      });
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = structure.kind === 'protein' || structure.kind === 'pdb' ? 5.5 : 4;
    controls.maxDistance = structure.kind === 'protein' || structure.kind === 'pdb' ? 20 : 15;

    let disposed = false;
    let rafId = 0;
    const start = performance.now();

    const draw = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      if (disposed) return;
      const elapsed = (now - start) / 1000;
      const hasConceptMotion = structure.kind === 'concept' && animations.length > 0 && animateRef.current;
      if (hasConceptMotion) {
        animations.forEach((entry) => entry.update(elapsed));
      }
      const moved = controls.update();
      draw();
      if (hasConceptMotion || moved) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const kick = () => {
      if (!disposed && !rafId) rafId = window.requestAnimationFrame(tick);
    };

    const resize = () => {
      if (!host.clientWidth) return;
      const width = host.clientWidth;
      const height = host.clientHeight || 286;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      draw();
    };

    controls.addEventListener('change', kick);
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    if (structure.kind === 'concept' && animations.length > 0 && animateRef.current) kick();

    controlsRef.current = {
      rotate: (direction) => {
        root.rotation.y += (direction * Math.PI) / 8;
        draw();
      },
      reset: () => {
        root.rotation.set(0, 0, 0);
        controls.reset();
        draw();
      },
    };

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      controls.removeEventListener('change', kick);
      controls.dispose();
      controlsRef.current = null;
      disposeObject(root);
      renderer.dispose();
      host.replaceChildren();
    };
  }, [structure, animateConcept]);

  return (
    <div className="structure-viewer">
      {unavailable ? (
        <div className="structure-unavailable" role="status">
          This browser could not open a 3D scene. Use the interactive simulation above or open the public reference source.
        </div>
      ) : (
        <div className="structure-canvas" ref={hostRef} />
      )}
      <div className="structure-controls" aria-label="3D model controls">
        <span>Drag to rotate, scroll to zoom, or use controls</span>
        {structure.kind === 'concept' && (
          <button type="button" onClick={() => setAnimateConcept((v) => !v)}>
            {animateConcept ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            {animateConcept ? 'Pause flow' : 'Animate'}
          </button>
        )}
        <button type="button" aria-label="Rotate model left" onClick={() => controlsRef.current?.rotate(-1)}>
          <RotateCcw size={14} aria-hidden="true" /> Rotate left
        </button>
        <button type="button" aria-label="Rotate model right" onClick={() => controlsRef.current?.rotate(1)}>
          <RotateCw size={14} aria-hidden="true" /> Rotate right
        </button>
        <button type="button" aria-label="Reset 3D model view" onClick={() => controlsRef.current?.reset()}>
          <RotateCcw size={14} aria-hidden="true" /> Reset
        </button>
      </div>
      {structure.kind === 'concept' ? (
        <div className="structure-legend" aria-label="Concept scene legend">{conceptLegend(structure.model)}</div>
      ) : structure.kind === 'pdb' ? (
        <div className="structure-legend" aria-label="Experimental protein complex legend">
          <span><i className="confidence-high" /> Polypeptide chains</span>
          <span><i className="legend-blood" /> Heme / cofactor ligands</span>
        </div>
      ) : structure.kind === 'protein' ? (
        <div className="structure-legend" aria-label="AlphaFold model confidence legend">
          <span><i className="confidence-high" /> Higher model confidence ≥90</span>
          <span><i className="confidence-medium" /> Intermediate 70–89</span>
          <span><i className="confidence-low" /> Lower &lt;70</span>
        </div>
      ) : (
        <div className="structure-legend" aria-label="Atom color legend">
          <span><i className="element-carbon" /> Carbon</span>
          <span><i className="element-nitrogen" /> Nitrogen</span>
          <span><i className="element-oxygen" /> Oxygen</span>
        </div>
      )}
      <span className="visually-hidden">{structure.label} structure, shown as an interactive scientific model.</span>
    </div>
  );
}
