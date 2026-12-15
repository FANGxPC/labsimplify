import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Eye, HeartPulse, Info, Layers, MapPin, RotateCcw } from 'lucide-react';
import { getRangeStatus, systemForMarker, type BodySystemId, type LabResult, type RangeStatus } from '../report/model';
import {
  CAMERA_FOCUSES,
  describeFmaPart,
  focusForSystem,
  HIDDEN_ANATOMY_IDS,
  HUMAN_BODY_ATTRIBUTION,
  systemForFmaPart,
  type CameraFocusId,
  type MappedSystemId,
  type OrganMetadata,
} from './anatomyCatalog';

export interface BodyMapProps {
  selectedSystem: BodySystemId;
  onSelect: (system: BodySystemId) => void;
  counts: Partial<Record<BodySystemId, number>>;
  systemStatuses?: Partial<Record<BodySystemId, RangeStatus[]>>;
  results?: LabResult[];
}

const systems: Array<{ id: MappedSystemId; label: string; organName: string }> = [
  { id: 'kidney', label: 'Kidney function', organName: 'Kidneys' },
  { id: 'liver', label: 'Liver', organName: 'Liver' },
  { id: 'glucose', label: 'Blood sugar', organName: 'Pancreas' },
  { id: 'blood', label: 'Blood cells', organName: 'Blood / Spleen' },
  { id: 'circulation', label: 'Heart & vessels', organName: 'Heart & Vessels' },
];

const STATE_COLUMNS = 256;

interface LayerExtras {
  layer: 'organs' | 'arteries' | 'skin';
  parts: string[];
  boxes?: Array<[number, number, number, number, number, number]>;
}

interface LoadedAnatomyLayer {
  kind: 'organs' | 'arteries' | 'skin';
  root: THREE.Object3D;
  meshes: THREE.Mesh[];
  parts: string[];
  anchors: Partial<Record<MappedSystemId, THREE.Vector3>>;
  stateData: Uint8Array;
  stateTexture: THREE.DataTexture;
}

function statusBadgeForSystem(statuses?: RangeStatus[]): { tone: 'above' | 'below' | 'within' | 'none'; label: string } {
  if (!statuses?.length) return { tone: 'none', label: 'No test' };
  if (statuses.includes('above')) return { tone: 'above', label: 'Above range' };
  if (statuses.includes('below')) return { tone: 'below', label: 'Below range' };
  if (statuses.every((s) => s === 'within')) return { tone: 'within', label: 'Within range' };
  return { tone: 'none', label: 'Check' };
}

function colorForSystem(
  system: MappedSystemId | undefined,
  selectedSystem: BodySystemId,
  counts: Partial<Record<BodySystemId, number>>,
  systemStatuses?: Partial<Record<BodySystemId, RangeStatus[]>>,
  showBackgroundOrgans = false,
): { hex: string; alpha: number } {
  if (!system) {
    return { hex: '#dcd6cd', alpha: showBackgroundOrgans ? 225 : 0 };
  }
  const statuses = systemStatuses?.[system] ?? [];
  const hasTests = (counts[system] ?? 0) > 0;
  if (!hasTests) {
    // Organ is NOT mentioned in the uploaded report: keep muted stone when showing all organs, otherwise hide so report organs stand out.
    return { hex: '#d8d3ca', alpha: showBackgroundOrgans ? 190 : 0 };
  }

  const focused = selectedSystem === 'other' || selectedSystem === system;

  if (statuses.includes('above')) {
    return { hex: focused ? '#ea580c' : '#d97228', alpha: 255 };
  }
  if (statuses.includes('below')) {
    return { hex: focused ? '#2563eb' : '#4b83c3', alpha: 255 };
  }
  return { hex: focused ? '#16a34a' : '#4fa36d', alpha: 255 };
}

function createPartLayerMaterial(stateTexture: THREE.DataTexture, seeThrough: boolean): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    roughness: seeThrough ? 0.82 : 0.56,
    metalness: 0.02,
    transparent: seeThrough,
    depthWrite: !seeThrough,
    side: THREE.FrontSide,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.partState = { value: stateTexture };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float _part;
uniform sampler2D partState;
flat out int vPart;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vPart = int(_part + 0.5);
vec4 partTexelV = texelFetch(partState, ivec2(vPart % ${STATE_COLUMNS}, vPart / ${STATE_COLUMNS}), 0);`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
if (partTexelV.a < 0.01) {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D partState;
flat in int vPart;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
vec4 partTexelF = texelFetch(partState, ivec2(vPart % ${STATE_COLUMNS}, vPart / ${STATE_COLUMNS}), 0);
diffuseColor.rgb = partTexelF.rgb;
${seeThrough ? 'diffuseColor.a = partTexelF.a;' : ''}`,
      );
  };
  material.customProgramCacheKey = () => (seeThrough ? 'labsimplify-part-seethrough' : 'labsimplify-part-opaque');
  return material;
}

function computeOrganAnchors(parts: string[], boxes?: Array<[number, number, number, number, number, number]>): Partial<Record<MappedSystemId, THREE.Vector3>> {
  const buckets: Record<MappedSystemId, THREE.Vector3[]> = {
    kidney: [],
    liver: [],
    glucose: [],
    blood: [],
    circulation: [],
  };

  if (Array.isArray(boxes) && boxes.length === parts.length) {
    parts.forEach((partId, idx) => {
      const sys = systemForFmaPart('organs', partId);
      const box = boxes[idx];
      if (!sys || !box || box.length !== 6) return;
      const cx = (box[0] + box[3]) * 0.5;
      const cy = (box[1] + box[4]) * 0.5;
      const cz = (box[2] + box[5]) * 0.5;
      buckets[sys].push(new THREE.Vector3(cx, cy, cz));
    });
  }

  const anchors: Partial<Record<MappedSystemId, THREE.Vector3>> = {};
  (Object.keys(buckets) as MappedSystemId[]).forEach((sys) => {
    const pts = buckets[sys];
    if (!pts.length) return;
    if (sys === 'kidney') {
      // Pick the kidney facing closer to viewer (+x side right kidney / left kidney) rather than midpoint inside spine
      anchors[sys] = pts[0].clone();
    } else {
      const avg = pts.reduce((acc, p) => acc.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
      anchors[sys] = avg;
    }
  });
  return anchors;
}

function readHumanBodyLayer(
  gltfScene: THREE.Object3D,
  kind: 'organs' | 'arteries' | 'skin',
): LoadedAnatomyLayer | null {
  let tableNode: THREE.Object3D | null = null;
  gltfScene.traverse((obj) => {
    if (!tableNode && obj.userData?.humanBody) tableNode = obj;
  });
  if (!tableNode) return null;
  const extras = (tableNode as THREE.Object3D).userData.humanBody as Partial<LayerExtras>;
  if (!Array.isArray(extras.parts)) return null;

  const partCount = extras.parts.length;
  const width = STATE_COLUMNS;
  const height = Math.max(1, Math.ceil(partCount / STATE_COLUMNS));
  const stateData = new Uint8Array(width * height * 4);
  const stateTexture = new THREE.DataTexture(stateData, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  stateTexture.colorSpace = THREE.SRGBColorSpace;
  stateTexture.magFilter = THREE.NearestFilter;
  stateTexture.minFilter = THREE.NearestFilter;
  stateTexture.generateMipmaps = false;
  stateTexture.needsUpdate = true;

  const material = createPartLayerMaterial(stateTexture, kind === 'skin');
  const meshes: THREE.Mesh[] = [];
  (tableNode as THREE.Object3D).traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.material = material;
    mesh.renderOrder = kind === 'skin' ? 5 : kind === 'arteries' ? 2 : 1;
    meshes.push(mesh);
  });

  const anchors = kind === 'organs' ? computeOrganAnchors(extras.parts, extras.boxes) : {};
  return { kind, root: gltfScene, meshes, parts: extras.parts, anchors, stateData, stateTexture };
}

function updateLayerColors(
  layer: LoadedAnatomyLayer,
  selectedSystem: BodySystemId,
  counts: Partial<Record<BodySystemId, number>>,
  systemStatuses?: Partial<Record<BodySystemId, RangeStatus[]>>,
  showBackgroundOrgans = false,
) {
  const scratch = new THREE.Color();
  const { parts, stateData, stateTexture, kind } = layer;

  for (let i = 0; i < parts.length; i += 1) {
    const partId = parts[i];
    const base = partId.split('~')[0];
    const offset = i * 4;

    if (HIDDEN_ANATOMY_IDS.has(base)) {
      stateData[offset] = 0;
      stateData[offset + 1] = 0;
      stateData[offset + 2] = 0;
      stateData[offset + 3] = 0;
      continue;
    }

    if (kind === 'skin') {
      scratch.set('#bfd0c7');
      stateData[offset] = Math.round(scratch.r * 255);
      stateData[offset + 1] = Math.round(scratch.g * 255);
      stateData[offset + 2] = Math.round(scratch.b * 255);
      stateData[offset + 3] = 44;
      continue;
    }

    const mappedSystem = systemForFmaPart(kind, partId);
    const { hex, alpha } = colorForSystem(mappedSystem, selectedSystem, counts, systemStatuses, showBackgroundOrgans);
    scratch.set(hex);

    if (kind === 'arteries' && !(counts[mappedSystem ?? 'circulation'] ?? 0)) {
      scratch.set('#d5ccc7');
    } else if (kind === 'arteries' && selectedSystem !== 'other' && mappedSystem !== selectedSystem) {
      scratch.lerp(new THREE.Color('#cfc6c0'), 0.35);
    }

    stateData[offset] = Math.round(scratch.r * 255);
    stateData[offset + 1] = Math.round(scratch.g * 255);
    stateData[offset + 2] = Math.round(scratch.b * 255);
    stateData[offset + 3] = alpha;
  }

  stateTexture.needsUpdate = true;
}

function BodyFallback({
  selectedSystem,
  onSelect,
  systemStatuses,
}: Pick<BodyMapProps, 'selectedSystem' | 'onSelect' | 'systemStatuses'>) {
  const points: Record<MappedSystemId, [number, number]> = {
    kidney: [108, 203],
    liver: [132, 166],
    glucose: [120, 185],
    blood: [120, 126],
    circulation: [121, 142],
  };

  return (
    <svg className="body-fallback" viewBox="0 0 240 350" role="img" aria-label="Illustrative body map with selectable system markers">
      <ellipse cx="120" cy="39" rx="21" ry="25" />
      <path className="fallback-body" d="M94 72 Q82 76 67 91 L48 155 Q46 166 57 170 L73 126 L80 180 L84 260 L76 325 Q91 335 105 328 L111 256 L129 256 L135 328 Q150 335 164 325 L156 260 L160 180 L167 126 L183 170 Q194 166 192 155 L173 91 Q158 76 146 72Z" />
      <path className="fallback-body" d="M94 71 Q120 83 146 71 L139 96 L101 96Z" />
      {systems.map((system) => {
        const [cx, cy] = points[system.id];
        const tone = statusBadgeForSystem(systemStatuses?.[system.id]).tone;
        return (
          <circle
            key={system.id}
            className={`fallback-dot ${selectedSystem === system.id ? 'selected' : ''} fallback-tone-${tone}`}
            cx={cx}
            cy={cy}
            r={selectedSystem === system.id ? 9.5 : 7.5}
            onClick={() => onSelect(system.id)}
          />
        );
      })}
      <text x="120" y="344" textAnchor="middle">Illustrative body map</text>
    </svg>
  );
}

export function BodyMap({ selectedSystem, onSelect, counts, systemStatuses, results = [] }: BodyMapProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<{ organs?: LoadedAnatomyLayer; arteries?: LoadedAnatomyLayer; skin?: LoadedAnatomyLayer }>({});
  const cameraApiRef = useRef<{ focus: (id: CameraFocusId) => void; renderNow: () => void } | null>(null);
  const pinRefs = useRef<Partial<Record<MappedSystemId, HTMLButtonElement | null>>>({});

  const selectedSystemRef = useRef(selectedSystem);
  const countsRef = useRef(counts);
  const statusesRef = useRef(systemStatuses);
  const onSelectRef = useRef(onSelect);

  selectedSystemRef.current = selectedSystem;
  countsRef.current = counts;
  statusesRef.current = systemStatuses;
  onSelectRef.current = onSelect;

  const [webgl, setWebgl] = useState(true);
  const [atlasStatus, setAtlasStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [showSkin, setShowSkin] = useState(true);
  const [showArteries, setShowArteries] = useState(false);
  const [showBackgroundOrgans, setShowBackgroundOrgans] = useState(false);
  const [showPins, setShowPins] = useState(true);
  const [focusId, setFocusId] = useState<CameraFocusId>('torso');
  const [pickedOrgan, setPickedOrgan] = useState<OrganMetadata | null>(null);
  const [showAttribution, setShowAttribution] = useState(false);

  const shouldLoadArteries =
    showArteries ||
    selectedSystem === 'circulation' ||
    selectedSystem === 'blood' ||
    (selectedSystem === 'other' && ((counts.circulation ?? 0) > 0 || (counts.blood ?? 0) > 0));
  const showBgRef = useRef(showBackgroundOrgans);
  showBgRef.current = showBackgroundOrgans;

  const pinSummaries = useMemo(() => {
    const out: Partial<Record<MappedSystemId, { organName: string; detail: string; tone: 'above' | 'below' | 'within' | 'none' }>> = {};
    for (const sys of systems) {
      const sysResults = results.filter((r) => r.confirmed && systemForMarker(r.canonicalKey) === sys.id);
      if (!sysResults.length) continue;
      const flagged = sysResults.filter((r) => {
        const s = getRangeStatus(r);
        return s === 'above' || s === 'below';
      });
      const badge = statusBadgeForSystem(systemStatuses?.[sys.id]);
      const detail = flagged.length
        ? flagged.map((r) => `${r.originalLabel.split(' ')[0]} ${r.valueText} ${getRangeStatus(r) === 'above' ? '↑' : '↓'}`).join(' · ')
        : 'Within range';
      out[sys.id] = { organName: sys.organName, detail, tone: badge.tone };
    }
    return out;
  }, [results, systemStatuses]);

  useEffect(() => {
    setFocusId(focusForSystem(selectedSystem));
  }, [selectedSystem]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
    } catch {
      setWebgl(false);
      setAtlasStatus('fallback');
      return;
    }

    setWebgl(true);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0xfafafa, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D anatomical organ atlas. Drag to rotate or click an organ to inspect linked lab tests.');
    renderer.domElement.setAttribute('role', 'img');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 40);
    const initialFocus = CAMERA_FOCUSES.torso;
    camera.position.set(...initialFocus.position);

    scene.add(new THREE.HemisphereLight(0xfafdf8, 0x62776d, 2.15));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(-2.5, 3.8, 4.2);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xcbe0d5, 1.25);
    fillLight.position.set(2.8, 1.2, -2.5);
    scene.add(fillLight);

    const atlasGroup = new THREE.Group();
    scene.add(atlasGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.09;
    controls.enablePan = false;
    controls.minDistance = 0.55;
    controls.maxDistance = 3.4;
    controls.target.set(...initialFocus.target);
    controls.update();

    let disposed = false;
    let rafId = 0;
    let tweenTarget: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
    const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const projScratch = new THREE.Vector3();

const PIN_OFFSETS: Record<MappedSystemId, [number, number]> = {
  circulation: [18, -9],
  liver: [-20, -4],
  blood: [21, 1],
  kidney: [-19, 9],
  glucose: [19, 10],
};

    const updatePins = () => {
      const anchors = layersRef.current.organs?.anchors;
      if (!anchors) return;
      camera.updateMatrixWorld();
      (Object.keys(anchors) as MappedSystemId[]).forEach((sysId) => {
        const el = pinRefs.current[sysId];
        const anchor = anchors[sysId];
        if (!el || !anchor) return;
        projScratch.copy(anchor).project(camera);
        if (projScratch.z < -1 || projScratch.z > 1) {
          el.style.opacity = '0';
          return;
        }
        const [ox, oy] = PIN_OFFSETS[sysId];
        const rawX = (projScratch.x * 0.5 + 0.5) * 100 + ox;
        const rawY = (-projScratch.y * 0.5 + 0.5) * 100 + oy;
        const xPct = Math.max(14, Math.min(86, rawX));
        const yPct = Math.max(15, Math.min(85, rawY));
        el.style.left = `${xPct.toFixed(1)}%`;
        el.style.top = `${yPct.toFixed(1)}%`;
        el.style.opacity = '1';
      });
    };

    const renderNow = () => {
      if (disposed) return;
      renderer.render(scene, camera);
      updatePins();
    };

    const tick = () => {
      if (disposed) return;
      rafId = 0;
      let keepGoing = false;
      if (tweenTarget) {
        if (motionReduced) {
          camera.position.copy(tweenTarget.pos);
          controls.target.copy(tweenTarget.target);
          tweenTarget = null;
        } else {
          camera.position.lerp(tweenTarget.pos, 0.16);
          controls.target.lerp(tweenTarget.target, 0.16);
          if (camera.position.distanceTo(tweenTarget.pos) < 0.008 && controls.target.distanceTo(tweenTarget.target) < 0.008) {
            camera.position.copy(tweenTarget.pos);
            controls.target.copy(tweenTarget.target);
            tweenTarget = null;
          } else {
            keepGoing = true;
          }
        }
      }
      if (controls.update() || keepGoing) {
        rafId = window.requestAnimationFrame(tick);
      }
      renderNow();
    };

    const scheduleRender = () => {
      if (disposed || rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };

    controls.addEventListener('change', scheduleRender);
    cameraApiRef.current = {
      focus: (id) => {
        const preset = CAMERA_FOCUSES[id];
        tweenTarget = {
          pos: new THREE.Vector3(...preset.position),
          target: new THREE.Vector3(...preset.target),
        };
        scheduleRender();
      },
      renderNow: scheduleRender,
    };

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderNow();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    const loader = new GLTFLoader();
    const base = `${import.meta.env.BASE_URL}anatomy/`;

    Promise.all([
      loader.loadAsync(`${base}organs.glb`),
      loader.loadAsync(`${base}skin.glb`).catch(() => null),
    ])
      .then(([organsGltf, skinGltf]) => {
        if (disposed) return;
        const organsLayer = readHumanBodyLayer(organsGltf.scene, 'organs');
        if (!organsLayer) {
          setAtlasStatus('fallback');
          return;
        }
        updateLayerColors(organsLayer, selectedSystemRef.current, countsRef.current, statusesRef.current, showBgRef.current);
        atlasGroup.add(organsLayer.root);
        layersRef.current.organs = organsLayer;

        if (skinGltf) {
          const skinLayer = readHumanBodyLayer(skinGltf.scene, 'skin');
          if (skinLayer) {
            updateLayerColors(skinLayer, selectedSystemRef.current, countsRef.current, statusesRef.current, showBgRef.current);
            atlasGroup.add(skinLayer.root);
            layersRef.current.skin = skinLayer;
          }
        }

        setAtlasStatus('ready');
        scheduleRender();
      })
      .catch(() => {
        if (!disposed) setAtlasStatus('fallback');
      });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number } | null = null;

    const onPointerDown = (event: PointerEvent) => {
      pointerDownPos = { x: event.clientX, y: event.clientY };
    };

    const onPointerUp = (event: PointerEvent) => {
      if (pointerDownPos) {
        const dx = event.clientX - pointerDownPos.x;
        const dy = event.clientY - pointerDownPos.y;
        if (Math.hypot(dx, dy) > 6) return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const pickables: THREE.Mesh[] = [
        ...(layersRef.current.organs?.meshes ?? []),
        ...(layersRef.current.arteries?.root.visible ? layersRef.current.arteries.meshes : []),
      ];
      if (!pickables.length) return;

      const hits = raycaster.intersectObjects(pickables, false);
      for (const hit of hits) {
        if (hit.faceIndex == null) continue;
        const mesh = hit.object as THREE.Mesh;
        const partAttr = mesh.geometry.getAttribute('_part');
        if (!partAttr) continue;
        const vertexIdx = mesh.geometry.index ? mesh.geometry.index.getX(hit.faceIndex * 3) : hit.faceIndex * 3;
        const partIdx = Math.round(partAttr.getX(vertexIdx));
        const layer = layersRef.current.arteries?.meshes.includes(mesh) ? layersRef.current.arteries : layersRef.current.organs;
        const partId = layer?.parts[partIdx];
        if (!layer || !partId) continue;
        const baseId = partId.split('~')[0];
        if (HIDDEN_ANATOMY_IDS.has(baseId)) continue;
        const info = describeFmaPart(layer.kind, partId);
        if (info) {
          setPickedOrgan(info);
          onSelectRef.current(info.system);
          break;
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', scheduleRender);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      cameraApiRef.current = null;
      Object.values(layersRef.current).forEach((layer) => {
        if (!layer) return;
        layer.stateTexture.dispose();
        layer.root.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose?.();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material?.dispose?.();
        });
      });
      layersRef.current = {};
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    const layers = layersRef.current;
    if (layers.organs) updateLayerColors(layers.organs, selectedSystem, counts, systemStatuses, showBackgroundOrgans || selectedSystem === 'other');
    if (layers.arteries) updateLayerColors(layers.arteries, selectedSystem, counts, systemStatuses, true);
    cameraApiRef.current?.renderNow();
  }, [selectedSystem, counts, systemStatuses, showBackgroundOrgans]);

  useEffect(() => {
    const skin = layersRef.current.skin;
    if (skin) {
      skin.root.visible = showSkin;
      cameraApiRef.current?.renderNow();
    }
  }, [showSkin, atlasStatus]);

  useEffect(() => {
    const existing = layersRef.current.arteries;
    if (existing) {
      existing.root.visible = shouldLoadArteries;
      cameraApiRef.current?.renderNow();
      return;
    }
    if (!shouldLoadArteries || atlasStatus !== 'ready' || !layersRef.current.organs) return;
    let cancelled = false;
    const loader = new GLTFLoader();
    loader.loadAsync(`${import.meta.env.BASE_URL}anatomy/arteries.glb`)
      .then((gltf) => {
        if (cancelled) return;
        const parent = layersRef.current.organs?.root.parent;
        const arteriesLayer = readHumanBodyLayer(gltf.scene, 'arteries');
        if (!parent || !arteriesLayer) return;
        arteriesLayer.root.visible = true;
        updateLayerColors(arteriesLayer, selectedSystemRef.current, countsRef.current, statusesRef.current, true);
        parent.add(arteriesLayer.root);
        layersRef.current.arteries = arteriesLayer;
        cameraApiRef.current?.renderNow();
      })
      .catch(() => {
        // Optional arteries layer unavailable; keep organs layer active.
      });
    return () => {
      cancelled = true;
    };
  }, [shouldLoadArteries, atlasStatus]);

  useEffect(() => {
    cameraApiRef.current?.focus(focusId);
  }, [focusId]);

  useEffect(() => {
    if (atlasStatus === 'ready' && showPins) cameraApiRef.current?.renderNow();
  }, [atlasStatus, showPins, pinSummaries]);

  const statusLegend = useMemo(
    () => [
      { cls: 'legend-status-above', text: 'Above printed interval' },
      { cls: 'legend-status-within', text: 'Within printed interval' },
      { cls: 'legend-status-below', text: 'Below printed interval' },
    ],
    [],
  );

  return (
    <div className="body-map-wrap">
      <div className="body-map-toolbar">
        <div className="body-focus-group" role="group" aria-label="Camera focus area">
          {(Object.keys(CAMERA_FOCUSES) as CameraFocusId[]).map((id) => (
            <button
              key={id}
              type="button"
              className={focusId === id ? 'focus-chip active' : 'focus-chip'}
              onClick={() => {
                setFocusId(id);
                cameraApiRef.current?.focus(id);
              }}
            >
              {CAMERA_FOCUSES[id].label}
            </button>
          ))}
        </div>
        <div className="body-layer-toggles">
          <button
            type="button"
            className={`layer-chip ${showPins ? 'active' : ''}`}
            aria-pressed={showPins}
            onClick={() => setShowPins((v) => !v)}
          >
            <MapPin size={13} aria-hidden="true" /> Pins
          </button>
          <button
            type="button"
            className={`layer-chip ${showSkin ? 'active' : ''}`}
            aria-pressed={showSkin}
            onClick={() => setShowSkin((v) => !v)}
          >
            <Eye size={13} aria-hidden="true" /> Shell
          </button>
          <button
            type="button"
            className={`layer-chip ${shouldLoadArteries ? 'active' : ''}`}
            aria-pressed={shouldLoadArteries}
            onClick={() => setShowArteries((v) => !v)}
          >
            <HeartPulse size={13} aria-hidden="true" /> Arteries
          </button>
          <button
            type="button"
            className={`layer-chip ${showBackgroundOrgans || selectedSystem === 'other' ? 'active' : ''}`}
            aria-pressed={showBackgroundOrgans || selectedSystem === 'other'}
            onClick={() => setShowBackgroundOrgans((v) => !v)}
          >
            <Layers size={13} aria-hidden="true" /> All organs
          </button>
          <button
            type="button"
            className="layer-chip"
            aria-label="Reset 3D camera"
            onClick={() => {
              setFocusId('torso');
              cameraApiRef.current?.focus('torso');
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="body-map-stage" ref={hostRef}>
        {(!webgl || atlasStatus === 'fallback') && (
          <BodyFallback selectedSystem={selectedSystem} onSelect={onSelect} systemStatuses={systemStatuses} />
        )}
        {webgl && atlasStatus === 'loading' && (
          <div className="atlas-loading-pill" role="status">
            <Layers size={14} aria-hidden="true" /> Loading 3D organ atlas…
          </div>
        )}
        {webgl && atlasStatus === 'ready' && showPins && (
          <div className="atlas-pins-overlay" aria-label="Organ callout pins">
            {systems.map((sys) => {
              const info = pinSummaries[sys.id];
              if (!info) return null;
              const isSelected = selectedSystem === sys.id;
              return (
                <button
                  key={sys.id}
                  ref={(el) => {
                    pinRefs.current[sys.id] = el;
                  }}
                  type="button"
                  className={`organ-pin organ-pin-${info.tone} ${isSelected ? 'organ-pin-selected' : ''}`}
                  onClick={() => {
                    setPickedOrgan(null);
                    onSelect(sys.id);
                  }}
                >
                  <span className="organ-pin-dot" aria-hidden="true" />
                  <span>
                    <strong>{info.organName}</strong>
                    <small>{info.detail}</small>
                  </span>
                </button>
              );
            })}
          </div>
        )}
        <div className="map-axis map-axis-top">
          <span>3D ANATOMICAL ATLAS</span>
          <span>Drag to rotate · Click pin or organ</span>
        </div>
        <div className="map-caption">
          Organs highlight report intervals for learning only — never a diagnosis.
        </div>
      </div>

      {pickedOrgan && (
        <div className="picked-organ-banner" role="status">
          <strong>{pickedOrgan.name}</strong>
          <span>{pickedOrgan.summary}</span>
        </div>
      )}

      <div className="atlas-status-legend" aria-label="Organ color key">
        {statusLegend.map((item) => (
          <span key={item.cls}><i className={item.cls} />{item.text}</span>
        ))}
        <span><i className="legend-status-untested" />Not in report</span>
      </div>

      <div className="system-picker" role="group" aria-label="Choose an associated body system">
        <button type="button" className={selectedSystem === 'other' ? 'system-chip active' : 'system-chip'} onClick={() => onSelect('other')}>
          <span className="system-dot dot-all" />
          <span>All tests</span>
          <strong>{counts.other ?? 0}</strong>
        </button>
        {systems.map((system) => {
          const badge = statusBadgeForSystem(systemStatuses?.[system.id]);
          return (
            <button
              key={system.id}
              type="button"
              className={`${selectedSystem === system.id ? 'system-chip active' : 'system-chip'} chip-tone-${badge.tone}`}
              onClick={() => {
                setPickedOrgan(null);
                onSelect(system.id);
              }}
            >
              <span className={`system-dot dot-${system.id}`} />
              <span>{system.label}</span>
              <strong>{counts[system.id] ?? 0}</strong>
            </button>
          );
        })}
      </div>

      <div className="atlas-attribution">
        <button type="button" className="text-button attribution-toggle" onClick={() => setShowAttribution((v) => !v)}>
          <Info size={13} aria-hidden="true" /> {showAttribution ? 'Hide 3D anatomy credits' : '3D anatomy credits (CC BY 4.0)'}
        </button>
        {showAttribution && <p className="map-limit">{HUMAN_BODY_ATTRIBUTION}</p>}
      </div>
    </div>
  );
}
