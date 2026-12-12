import { Dna } from 'lucide-react';
import { biologyJourneys } from '../../data/biologyJourneys.en';
import { BiologyJourney } from './BiologyJourney';
import { MoleculeExplorer } from './MoleculeExplorer';
import './biology.css';

export function BiologyExplorer({ canonicalKey }: { canonicalKey?: string }) {
  if (!canonicalKey || !biologyJourneys[canonicalKey]) return null;

  return (
    <section className="biology-explorer" aria-labelledby="biology-explorer-title">
      <div className="biology-explorer-heading">
        <Dna size={17} aria-hidden="true" />
        <h4 id="biology-explorer-title">Explore the biology</h4>
      </div>
      <BiologyJourney key={`${canonicalKey}-journey`} canonicalKey={canonicalKey} />
      <MoleculeExplorer key={`${canonicalKey}-model`} canonicalKey={canonicalKey} />
    </section>
  );
}
