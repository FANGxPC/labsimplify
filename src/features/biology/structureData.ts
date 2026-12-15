import type { ConceptModelKey, MoleculeSpec } from './moleculeCatalog';

export interface StructureAtom {
  x: number;
  y: number;
  z: number;
  element: string;
  confidence?: number;
  chain?: string;
  residueName?: string;
}

export interface StructureBond {
  from: number;
  to: number;
  order: number;
}

export type MolecularStructure =
  | { kind: 'compound'; label: string; atoms: StructureAtom[]; bonds: StructureBond[] }
  | { kind: 'protein'; label: string; atoms: StructureAtom[] }
  | { kind: 'pdb'; label: string; chains: Array<{ id: string; atoms: StructureAtom[] }>; ligands: StructureAtom[] }
  | { kind: 'concept'; label: string; model: ConceptModelKey };

const cache = new Map<string, MolecularStructure>();
const MAX_STRUCTURE_TEXT = 5_000_000;

function parseSdf(text: string, label: string): MolecularStructure {
  if (text.length > MAX_STRUCTURE_TEXT) throw new Error('This public structure is larger than the viewer can open.');
  const lines = text.replace(/\r/g, '').split('\n');
  const countsIndex = lines.findIndex((line) => line.includes('V2000'));
  if (countsIndex < 0) throw new Error('PubChem returned an unsupported structure format.');

  const atomCount = Number.parseInt(lines[countsIndex].slice(0, 3).trim(), 10);
  const bondCount = Number.parseInt(lines[countsIndex].slice(3, 6).trim(), 10);
  if (!Number.isInteger(atomCount) || atomCount < 1 || atomCount > 2_000 || !Number.isInteger(bondCount) || bondCount < 0 || bondCount > 4_000) {
    throw new Error('PubChem returned incomplete structure counts.');
  }

  const atoms: StructureAtom[] = [];
  const atomStart = countsIndex + 1;
  for (let index = 0; index < atomCount; index += 1) {
    const line = lines[atomStart + index];
    if (!line) throw new Error('The public structure is incomplete.');
    const atom = {
      x: Number.parseFloat(line.slice(0, 10)),
      y: Number.parseFloat(line.slice(10, 20)),
      z: Number.parseFloat(line.slice(20, 30)),
      element: line.slice(31, 34).trim().toUpperCase(),
    };
    if (![atom.x, atom.y, atom.z].every(Number.isFinite) || !atom.element) throw new Error('PubChem returned invalid atom coordinates.');
    atoms.push(atom);
  }

  const bonds: StructureBond[] = [];
  const bondStart = atomStart + atomCount;
  for (let index = 0; index < bondCount; index += 1) {
    const line = lines[bondStart + index];
    if (!line) throw new Error('The public structure is incomplete.');
    const from = Number.parseInt(line.slice(0, 3).trim(), 10) - 1;
    const to = Number.parseInt(line.slice(3, 6).trim(), 10) - 1;
    const order = Number.parseInt(line.slice(6, 9).trim(), 10);
    if (![from, to, order].every(Number.isInteger) || from < 0 || to < 0 || from >= atomCount || to >= atomCount || order < 1 || order > 3) {
      throw new Error('PubChem returned invalid bond coordinates.');
    }
    bonds.push({ from, to, order });
  }

  return { kind: 'compound', label, atoms, bonds };
}

function parseAlphaFoldPdb(text: string, label: string): MolecularStructure {
  if (text.length > MAX_STRUCTURE_TEXT) throw new Error('This public structure is larger than the viewer can open.');
  const lines = text.split(/\r?\n/);
  const atoms: StructureAtom[] = [];
  let selectedChain: string | undefined;

  for (const line of lines) {
    if (!line.startsWith('ATOM  ') || line.slice(12, 16).trim() !== 'CA') continue;
    const alternateLocation = line[16];
    if (alternateLocation && alternateLocation !== ' ' && alternateLocation !== 'A') continue;
    const chain = line[21]?.trim() ?? '';
    if (selectedChain === undefined) selectedChain = chain;
    if (chain !== selectedChain) continue;

    const atom = {
      x: Number.parseFloat(line.slice(30, 38)),
      y: Number.parseFloat(line.slice(38, 46)),
      z: Number.parseFloat(line.slice(46, 54)),
      element: 'C',
      confidence: Number.parseFloat(line.slice(60, 66)),
    };
    if (![atom.x, atom.y, atom.z].every(Number.isFinite)) continue;
    atoms.push(atom);
  }

  if (atoms.length < 12 || atoms.length > 4_000) throw new Error('AlphaFold returned an incomplete protein chain.');
  return { kind: 'protein', label, atoms };
}

function parseRcsbPdb(text: string, label: string): MolecularStructure {
  if (text.length > MAX_STRUCTURE_TEXT) throw new Error('This RCSB structure is larger than the viewer can open.');
  const lines = text.split(/\r?\n/);
  const chainMap = new Map<string, StructureAtom[]>();
  const ligands: StructureAtom[] = [];

  for (const line of lines) {
    if (line.startsWith('ENDMDL')) break;
    if (line.startsWith('ATOM  ') && line.slice(12, 16).trim() === 'CA') {
      const alt = line[16];
      if (alt && alt !== ' ' && alt !== 'A') continue;
      const chainId = line[21]?.trim() || 'A';
      const atom: StructureAtom = {
        x: Number.parseFloat(line.slice(30, 38)),
        y: Number.parseFloat(line.slice(38, 46)),
        z: Number.parseFloat(line.slice(46, 54)),
        element: 'C',
        chain: chainId,
      };
      if (![atom.x, atom.y, atom.z].every(Number.isFinite)) continue;
      const list = chainMap.get(chainId) ?? [];
      list.push(atom);
      chainMap.set(chainId, list);
    } else if (line.startsWith('HETATM')) {
      const resName = line.slice(17, 20).trim();
      if (resName === 'HOH' || resName === 'DOD') continue;
      if (ligands.length >= 450) continue;
      const element = (line.slice(76, 78).trim() || line.slice(12, 14).trim()).toUpperCase();
      const atom: StructureAtom = {
        x: Number.parseFloat(line.slice(30, 38)),
        y: Number.parseFloat(line.slice(38, 46)),
        z: Number.parseFloat(line.slice(46, 54)),
        element,
        residueName: resName,
      };
      if ([atom.x, atom.y, atom.z].every(Number.isFinite)) ligands.push(atom);
    }
  }

  const chains = Array.from(chainMap.entries())
    .filter(([, atoms]) => atoms.length >= 12)
    .slice(0, 8)
    .map(([id, atoms]) => ({ id, atoms }));

  if (!chains.length) throw new Error('RCSB PDB returned an incomplete protein structure.');
  return { kind: 'pdb', label, chains, ligands };
}

async function fetchText(url: string, signal?: AbortSignal): Promise<string> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`The public structure service returned ${response.status}.`);
  const text = await response.text();
  if (!text || text.length > MAX_STRUCTURE_TEXT) throw new Error('The public structure response could not be opened.');
  return text;
}

async function loadCompound(spec: Extract<MoleculeSpec, { kind: 'compound' }>, signal?: AbortSignal): Promise<MolecularStructure> {
  const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${spec.cid}/SDF?record_type=3d`;
  return parseSdf(await fetchText(url, signal), spec.label);
}

async function loadProtein(spec: Extract<MoleculeSpec, { kind: 'protein' }>, signal?: AbortSignal): Promise<MolecularStructure> {
  const apiUrl = `https://alphafold.ebi.ac.uk/api/prediction/${encodeURIComponent(spec.accession)}`;
  const metadata = await fetch(apiUrl, { signal, headers: { Accept: 'application/json' } });
  if (!metadata.ok) throw new Error(`AlphaFold could not load this prediction (${metadata.status}).`);
  const predictions: unknown = await metadata.json();
  if (!Array.isArray(predictions) || !predictions.length || typeof predictions[0]?.pdbUrl !== 'string') {
    throw new Error('AlphaFold returned no coordinate file for this protein.');
  }

  const pdbUrl = new URL(predictions[0].pdbUrl);
  if (pdbUrl.protocol !== 'https:' || pdbUrl.hostname !== 'alphafold.ebi.ac.uk' || !pdbUrl.pathname.endsWith('.pdb')) {
    throw new Error('AlphaFold returned an unrecognized coordinate link.');
  }

  return parseAlphaFoldPdb(await fetchText(pdbUrl.toString(), signal), spec.label);
}

async function loadPdbComplex(spec: Extract<MoleculeSpec, { kind: 'pdb' }>, signal?: AbortSignal): Promise<MolecularStructure> {
  const pdbUrl = `https://files.rcsb.org/download/${encodeURIComponent(spec.pdbId)}.pdb`;
  return parseRcsbPdb(await fetchText(pdbUrl, signal), spec.label);
}

export async function loadMolecularStructure(spec: MoleculeSpec, signal?: AbortSignal): Promise<MolecularStructure> {
  if (spec.kind === 'concept') return { kind: 'concept', label: spec.label, model: spec.model };
  const key =
    spec.kind === 'compound'
      ? `pubchem:${spec.cid}`
      : spec.kind === 'pdb'
        ? `rcsb:${spec.pdbId}`
        : `alphafold:${spec.accession}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const structure =
    spec.kind === 'compound'
      ? await loadCompound(spec, signal)
      : spec.kind === 'pdb'
        ? await loadPdbComplex(spec, signal)
        : await loadProtein(spec, signal);
  cache.set(key, structure);
  return structure;
}
