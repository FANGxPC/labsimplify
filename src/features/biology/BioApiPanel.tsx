import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, FlaskConical, Network } from 'lucide-react';
import {
  fetchPubChemInfo,
  fetchReactomePathway,
  fetchUniprotProtein,
  fetchWikiSummary,
  markerBioReferences,
  type PubChemData,
  type ReactomePathwayData,
  type UniprotData,
  type WikiSummaryData,
} from './bioApis';

type BioTab = 'pathway' | 'protein' | 'reference';

export function BioApiPanel({ canonicalKey }: { canonicalKey?: string }) {
  const refSpec = canonicalKey ? markerBioReferences[canonicalKey] : undefined;
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<BioTab>('pathway');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pathway, setPathway] = useState<ReactomePathwayData | null>(null);
  const [protein, setProtein] = useState<UniprotData | null>(null);
  const [pubchem, setPubchem] = useState<PubChemData | null>(null);
  const [wiki, setWiki] = useState<WikiSummaryData | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setPathway(null);
    setProtein(null);
    setPubchem(null);
    setWiki(null);
    setError('');
    setOpen(false);
    return () => abortRef.current?.abort();
  }, [canonicalKey]);

  if (!refSpec) return null;

  async function loadActiveTab(nextTab: BioTab) {
    if (!refSpec) return;
    setTab(nextTab);
    setOpen(true);
    setError('');
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (nextTab === 'pathway' && pathway) return;
    if (nextTab === 'protein' && protein && (!refSpec.pubchemCid || pubchem)) return;
    if (nextTab === 'reference' && wiki) return;

    setLoading(true);
    try {
      if (nextTab === 'pathway') {
        const res = await fetchReactomePathway(refSpec.reactomeId, controller.signal);
        setPathway(res);
      } else if (nextTab === 'protein') {
        const [uni, chem] = await Promise.all([
          fetchUniprotProtein(refSpec.uniprotAccession, controller.signal),
          refSpec.pubchemCid ? fetchPubChemInfo(refSpec.pubchemCid, controller.signal) : Promise.resolve(null),
        ]);
        setProtein(uni);
        setPubchem(chem);
      } else {
        const w = await fetchWikiSummary(refSpec.wikipediaSlug, controller.signal);
        setWiki(w);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Public science data could not be loaded.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bio-api-panel" aria-labelledby="bio-api-title">
      <div className="bio-api-head">
        <div>
          <h4 id="bio-api-title">Curated biology pathways &amp; encyclopedia references</h4>
          <p>Optional live lookups from Reactome, UniProt, PubChem, and Wikipedia using public reference IDs only — never your personal report data.</p>
        </div>
      </div>

      <div className="bio-api-tabs" role="tablist" aria-label="Public biology reference views">
        <button
          type="button"
          role="tab"
          aria-selected={open && tab === 'pathway'}
          className={open && tab === 'pathway' ? 'active' : ''}
          onClick={() => void loadActiveTab('pathway')}
        >
          <Network size={14} aria-hidden="true" /> Reactome pathway
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={open && tab === 'protein'}
          className={open && tab === 'protein' ? 'active' : ''}
          onClick={() => void loadActiveTab('protein')}
        >
          <FlaskConical size={14} aria-hidden="true" /> UniProt &amp; chemistry
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={open && tab === 'reference'}
          className={open && tab === 'reference' ? 'active' : ''}
          onClick={() => void loadActiveTab('reference')}
        >
          <BookOpen size={14} aria-hidden="true" /> Science overview
        </button>
      </div>

      {open && (
        <div className="bio-api-body">
          {loading && (
            <div className="molecule-loading" role="status">
              <span className="loading-orbit" />
              <span>Fetching public reference record…</span>
            </div>
          )}
          {error && (
            <div className="molecule-error" role="alert">
              <p>{error}</p>
              <button type="button" onClick={() => void loadActiveTab(tab)}>Retry</button>
            </div>
          )}

          {!loading && !error && tab === 'pathway' && pathway && (
            <div className="api-card-content">
              <div className="api-meta-line">
                <strong>{pathway.displayName}</strong>
                <span>{pathway.stId}</span>
              </div>
              <p>{pathway.summary}</p>
              {pathway.diagramUrl && (
                <div className="reactome-diagram-frame">
                  <img src={pathway.diagramUrl} alt={`Reactome biological pathway diagram for ${pathway.displayName}`} />
                </div>
              )}
              <a className="molecule-source" href={pathway.webUrl} target="_blank" rel="noreferrer">
                Open interactive Reactome diagram <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          )}

          {!loading && !error && tab === 'protein' && protein && (
            <div className="api-card-content">
              {pubchem && (
                <div className="pubchem-box">
                  <img src={pubchem.imageUrl} alt={`2D chemical structure of ${pubchem.iupacName}`} />
                  <div>
                    <strong>PubChem CID {pubchem.cid}</strong>
                    <span>Formula: {pubchem.formula} · Mass: {pubchem.weight}</span>
                    <small>{pubchem.iupacName}</small>
                    <a className="molecule-source" href={pubchem.webUrl} target="_blank" rel="noreferrer">
                      PubChem entry <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}
              <div className="uniprot-box">
                <div className="api-meta-line">
                  <strong>{protein.proteinName}</strong>
                  <span>{protein.geneSymbol ? `${protein.geneSymbol} · ` : ''}{protein.length} aa</span>
                </div>
                {protein.location && <small className="api-subline">Location: {protein.location}</small>}
                <p>{protein.functionText || 'Curated UniProt reference protein entry.'}</p>
                <a className="molecule-source" href={protein.webUrl} target="_blank" rel="noreferrer">
                  UniProtKB {protein.accession} <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {!loading && !error && tab === 'reference' && wiki && (
            <div className="api-card-content wiki-box">
              {wiki.thumbnailUrl && (
                <img className="wiki-thumb" src={wiki.thumbnailUrl} alt={`${wiki.title} reference diagram`} />
              )}
              <div>
                <div className="api-meta-line">
                  <strong>{wiki.title}</strong>
                  {wiki.description && <span>{wiki.description}</span>}
                </div>
                <p>{wiki.extract}</p>
                <a className="molecule-source" href={wiki.webUrl} target="_blank" rel="noreferrer">
                  Read Wikipedia / Wikimedia reference <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
