import { useEffect, useState } from 'react';
import { Atom, ChevronDown, Database, Eye, SlidersHorizontal } from 'lucide-react';
import { biologyJourneys } from '../../data/biologyJourneys.en';
import type { LabResult } from '../report/model';
import { BioApiPanel } from './BioApiPanel';
import { BiologyJourney } from './BiologyJourney';
import { InteractiveMarkerDemo } from './InteractiveMarkerDemo';
import { MoleculeExplorer } from './MoleculeExplorer';
import { ProblemVisualStory } from './ProblemVisualStory';
import './biology.css';

type ExplorerTab = 'story' | 'models' | 'apis';

export function BiologyExplorer({ result }: { result: LabResult }) {
  const canonicalKey = result.canonicalKey;
  const [tab, setTab] = useState<ExplorerTab>('story');
  const [showSimulator, setShowSimulator] = useState(false);

  useEffect(() => {
    setTab('story');
    setShowSimulator(false);
  }, [result.id]);

  if (!canonicalKey || !biologyJourneys[canonicalKey]) return null;

  return (
    <section className="biology-explorer" aria-labelledby="biology-explorer-title">
      <div className="explorer-header-row">
        <h4 id="biology-explorer-title">Visual understanding</h4>
        <div className="explorer-mode-tabs" role="tablist" aria-label="Choose explanation depth">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'story'}
            className={tab === 'story' ? 'active' : ''}
            onClick={() => setTab('story')}
          >
            <Eye size={14} aria-hidden="true" /> Visual story
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'models'}
            className={tab === 'models' ? 'active' : ''}
            onClick={() => setTab('models')}
          >
            <Atom size={14} aria-hidden="true" /> 3D &amp; cells
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'apis'}
            className={tab === 'apis' ? 'active' : ''}
            onClick={() => setTab('apis')}
          >
            <Database size={14} aria-hidden="true" /> Science &amp; sources
          </button>
        </div>
      </div>

      {tab === 'story' && (
        <div className="explorer-tab-pane">
          <ProblemVisualStory key={`${result.id}-story`} result={result} />
          <div className="sim-disclosure">
            <button
              type="button"
              className="sim-toggle-btn"
              aria-expanded={showSimulator}
              onClick={() => setShowSimulator((v) => !v)}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>{showSimulator ? 'Hide interactive simulator' : 'Try interactive level simulator (test lower vs. higher)'}</span>
              <ChevronDown size={14} className={showSimulator ? 'rotated' : ''} aria-hidden="true" />
            </button>
            {showSimulator && <InteractiveMarkerDemo key={`${result.id}-demo`} result={result} />}
          </div>
        </div>
      )}

      {tab === 'models' && (
        <div className="explorer-tab-pane">
          <BiologyJourney key={`${canonicalKey}-journey`} canonicalKey={canonicalKey} />
          <MoleculeExplorer key={`${canonicalKey}-model`} canonicalKey={canonicalKey} />
        </div>
      )}

      {tab === 'apis' && (
        <div className="explorer-tab-pane">
          <BioApiPanel key={`${canonicalKey}-apis`} canonicalKey={canonicalKey} />
        </div>
      )}
    </section>
  );
}
