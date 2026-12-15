import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Atom, ArrowUpRight, ChevronDown, RotateCw } from 'lucide-react';
import { alternateMoleculeCatalog, moleculeCatalog } from './moleculeCatalog';
import { loadMolecularStructure, type MolecularStructure } from './structureData';

const StructureCanvas = lazy(() => import('./StructureCanvas').then((module) => ({ default: module.StructureCanvas })));

export function MoleculeExplorer({ canonicalKey }: { canonicalKey?: string }) {
  const primarySpec = canonicalKey ? moleculeCatalog[canonicalKey] : undefined;
  const altSpec = canonicalKey ? alternateMoleculeCatalog[canonicalKey] : undefined;

  const [useAlt, setUseAlt] = useState(false);
  const [open, setOpen] = useState(false);
  const [structure, setStructure] = useState<MolecularStructure | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const requestRef = useRef<{ controller: AbortController; timeoutId: number } | null>(null);

  const activeSpec = useAlt && altSpec ? altSpec : primarySpec;

  useEffect(() => {
    setUseAlt(false);
    setStructure(null);
    setError('');
  }, [canonicalKey]);

  useEffect(() => () => {
    if (requestRef.current) {
      window.clearTimeout(requestRef.current.timeoutId);
      requestRef.current.controller.abort();
      requestRef.current = null;
    }
  }, []);

  if (!activeSpec) return null;

  async function loadSpec(specToLoad = activeSpec!) {
    setOpen(true);
    setError('');
    setLoading(true);
    if (requestRef.current) {
      window.clearTimeout(requestRef.current.timeoutId);
      requestRef.current.controller.abort();
    }
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20_000);
    const request = { controller, timeoutId };
    requestRef.current = request;
    try {
      const result = await loadMolecularStructure(specToLoad, controller.signal);
      if (requestRef.current !== request) return;
      setStructure(result);
    } catch (cause) {
      if (requestRef.current !== request) return;
      if (cause instanceof Error && cause.name === 'AbortError') setError('The public model took too long to load. Try again when you have a connection.');
      else if (cause instanceof TypeError) setError('The public model could not be reached. Check your connection and try again.');
      else setError(cause instanceof Error ? cause.message : 'The public model could not be loaded.');
    } finally {
      if (requestRef.current === request) {
        window.clearTimeout(timeoutId);
        requestRef.current = null;
        setLoading(false);
      }
    }
  }

  function closeModel() {
    if (requestRef.current) {
      window.clearTimeout(requestRef.current.timeoutId);
      requestRef.current.controller.abort();
      requestRef.current = null;
      setLoading(false);
    }
    setOpen(false);
  }

  return (
    <section className="molecule-explorer" aria-labelledby="molecule-explorer-title">
      <div className="molecule-heading-row">
        <div>
          <h4 id="molecule-explorer-title">3D structure: {activeSpec.label}</h4>
          <p>{activeSpec.explanation}</p>
        </div>
        <Atom size={18} aria-hidden="true" />
      </div>

      <div className="molecule-action-row">
        <button
          className="molecule-toggle"
          type="button"
          aria-expanded={open}
          onClick={() => (open ? closeModel() : loadSpec(activeSpec))}
        >
          {open ? <ChevronDown size={15} aria-hidden="true" /> : <RotateCw size={15} aria-hidden="true" />}
          {open ? 'Hide 3D model' : `Open ${activeSpec.label} in 3D`}
        </button>

        {altSpec && (
          <button
            type="button"
            className="molecule-switch"
            onClick={() => {
              const nextAlt = !useAlt;
              const target = nextAlt ? altSpec : primarySpec!;
              setUseAlt(nextAlt);
              setStructure(null);
              if (open) void loadSpec(target);
            }}
          >
            Switch to {useAlt ? 'RCSB PDB complex' : 'AlphaFold single chain'}
          </button>
        )}
      </div>

      {open && (
        <div className="molecule-model-panel">
          {loading && (
            <div className="molecule-loading" role="status">
              <span className="loading-orbit" />
              <span>{activeSpec.kind === 'concept' ? 'Preparing the 3D concept scene…' : 'Loading public scientific structure…'}</span>
            </div>
          )}
          {error && (
            <div className="molecule-error" role="alert">
              <p>{error}</p>
              <button type="button" onClick={() => loadSpec(activeSpec)}>Try again</button>
            </div>
          )}
          {structure && !loading && (
            <Suspense fallback={<div className="molecule-loading" role="status"><span className="loading-orbit" /><span>Preparing the 3D view…</span></div>}>
              <StructureCanvas structure={structure} />
            </Suspense>
          )}
          <p className="molecule-data-note">
            {activeSpec.kind === 'concept'
              ? 'This simplified concept scene is built locally. It does not reproduce your cells, anatomy, or sample.'
              : `No report file, result value, or range is sent. Request uses fixed public identifier (${activeSpec.kind === 'pdb' ? `PDB ${activeSpec.pdbId}` : activeSpec.kind === 'protein' ? `UniProt ${activeSpec.accession}` : `PubChem CID ${activeSpec.cid}`}).`}
          </p>
        </div>
      )}

      {activeSpec.kind !== 'concept' && (
        <a className="molecule-source" href={activeSpec.sourceUrl} target="_blank" rel="noreferrer">
          View {activeSpec.kind === 'pdb' ? 'RCSB PDB' : activeSpec.kind === 'protein' ? 'AlphaFold' : 'PubChem'} record <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      )}
    </section>
  );
}
