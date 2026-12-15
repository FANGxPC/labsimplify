export interface MarkerBioReference {
  reactomeId: string;
  reactomeLabel: string;
  uniprotAccession: string;
  uniprotLabel: string;
  pubchemCid?: number;
  wikipediaSlug: string;
}

export const markerBioReferences: Record<string, MarkerBioReference> = {
  creatinine: {
    reactomeId: 'R-HSA-71288',
    reactomeLabel: 'Creatine metabolism',
    uniprotAccession: 'P12277',
    uniprotLabel: 'Creatine kinase B-type (CKB)',
    pubchemCid: 588,
    wikipediaSlug: 'Creatinine',
  },
  egfr: {
    reactomeId: 'R-HSA-71288',
    reactomeLabel: 'Creatine metabolism',
    uniprotAccession: 'P29972',
    uniprotLabel: 'Aquaporin-1 water channel (AQP1)',
    pubchemCid: 588,
    wikipediaSlug: 'Glomerular_filtration_rate',
  },
  alt: {
    reactomeId: 'R-HSA-71291',
    reactomeLabel: 'Metabolism of amino acids & derivatives',
    uniprotAccession: 'P24298',
    uniprotLabel: 'Alanine aminotransferase 1 (GPT)',
    wikipediaSlug: 'Alanine_transaminase',
  },
  glucose: {
    reactomeId: 'R-HSA-70171',
    reactomeLabel: 'Glycolysis',
    uniprotAccession: 'P11166',
    uniprotLabel: 'Glucose transporter type 1 (SLC2A1)',
    pubchemCid: 5793,
    wikipediaSlug: 'Blood_sugar',
  },
  hba1c: {
    reactomeId: 'R-HSA-70171',
    reactomeLabel: 'Glycolysis',
    uniprotAccession: 'P68871',
    uniprotLabel: 'Hemoglobin subunit beta (HBB)',
    pubchemCid: 5793,
    wikipediaSlug: 'Glycated_hemoglobin',
  },
  hemoglobin: {
    reactomeId: 'R-HSA-1480926',
    reactomeLabel: 'O₂/CO₂ exchange in erythrocytes',
    uniprotAccession: 'P68871',
    uniprotLabel: 'Hemoglobin subunit beta (HBB)',
    wikipediaSlug: 'Hemoglobin',
  },
  wbc: {
    reactomeId: 'R-HSA-168249',
    reactomeLabel: 'Innate immune system',
    uniprotAccession: 'P05164',
    uniprotLabel: 'Myeloperoxidase (MPO)',
    wikipediaSlug: 'White_blood_cell',
  },
  platelets: {
    reactomeId: 'R-HSA-76002',
    reactomeLabel: 'Platelet activation, signaling & aggregation',
    uniprotAccession: 'P08514',
    uniprotLabel: 'Integrin alpha-IIb (ITGA2B)',
    wikipediaSlug: 'Platelet',
  },
  'total-cholesterol': {
    reactomeId: 'R-HSA-174824',
    reactomeLabel: 'Plasma lipoprotein assembly & clearance',
    uniprotAccession: 'P04114',
    uniprotLabel: 'Apolipoprotein B-100 (APOB)',
    pubchemCid: 5997,
    wikipediaSlug: 'Cholesterol',
  },
  ldl: {
    reactomeId: 'R-HSA-174824',
    reactomeLabel: 'Plasma lipoprotein assembly & clearance',
    uniprotAccession: 'P04114',
    uniprotLabel: 'Apolipoprotein B-100 (APOB)',
    pubchemCid: 5997,
    wikipediaSlug: 'Low-density_lipoprotein',
  },
  hdl: {
    reactomeId: 'R-HSA-174824',
    reactomeLabel: 'Plasma lipoprotein assembly & clearance',
    uniprotAccession: 'P02647',
    uniprotLabel: 'Apolipoprotein A-I (APOA1)',
    pubchemCid: 5997,
    wikipediaSlug: 'High-density_lipoprotein',
  },
};

export interface ReactomePathwayData {
  stId: string;
  displayName: string;
  summary: string;
  diagramUrl: string;
  webUrl: string;
}

export interface UniprotData {
  accession: string;
  geneSymbol: string;
  proteinName: string;
  length: number;
  functionText: string;
  location: string;
  webUrl: string;
}

export interface PubChemData {
  cid: number;
  formula: string;
  weight: string;
  iupacName: string;
  imageUrl: string;
  webUrl: string;
}

export interface WikiSummaryData {
  title: string;
  description: string;
  extract: string;
  thumbnailUrl?: string;
  webUrl: string;
}

const reactomeCache = new Map<string, ReactomePathwayData>();
const uniprotCache = new Map<string, UniprotData>();
const pubchemCache = new Map<number, PubChemData>();
const wikiCache = new Map<string, WikiSummaryData>();

export async function fetchReactomePathway(stId: string, signal?: AbortSignal): Promise<ReactomePathwayData> {
  const hit = reactomeCache.get(stId);
  if (hit) return hit;

  const [metaRes, svgRes] = await Promise.all([
    fetch(`https://reactome.org/ContentService/data/query/${encodeURIComponent(stId)}`, {
      signal,
      headers: { Accept: 'application/json' },
    }),
    fetch(`https://reactome.org/ContentService/exporter/diagram/${encodeURIComponent(stId)}.svg`, {
      signal,
      headers: { Accept: 'image/svg+xml' },
    }),
  ]);

  if (!metaRes.ok) throw new Error(`Reactome metadata failed (${metaRes.status}).`);
  const meta = (await metaRes.json()) as {
    displayName?: string;
    summation?: Array<{ text?: string }>;
  };

  let diagramUrl = '';
  if (svgRes.ok) {
    const svgText = await svgRes.text();
    if (svgText.length < 3_500_000 && (svgText.includes('<svg') || svgText.startsWith('<?xml'))) {
      diagramUrl = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
    }
  }

  const rawSummary = meta.summation?.[0]?.text ?? '';
  const cleanSummary = rawSummary.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const result: ReactomePathwayData = {
    stId,
    displayName: meta.displayName ?? stId,
    summary: cleanSummary || 'Curated human biological pathway diagram from Reactome.',
    diagramUrl,
    webUrl: `https://reactome.org/PathwayBrowser/#/${encodeURIComponent(stId)}`,
  };
  reactomeCache.set(stId, result);
  return result;
}

export async function fetchUniprotProtein(accession: string, signal?: AbortSignal): Promise<UniprotData> {
  const hit = uniprotCache.get(accession);
  if (hit) return hit;

  const res = await fetch(`https://rest.uniprot.org/uniprotkb/${encodeURIComponent(accession)}.json`, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`UniProt lookup failed (${res.status}).`);
  const data = (await res.json()) as {
    primaryAccession?: string;
    genes?: Array<{ geneName?: { value?: string } }>;
    proteinDescription?: { recommendedName?: { fullName?: { value?: string } } };
    sequence?: { length?: number };
    comments?: Array<{
      commentType?: string;
      texts?: Array<{ value?: string }>;
      subcellularLocations?: Array<{ location?: { value?: string } }>;
    }>;
  };

  const fnComment = data.comments?.find((c) => c.commentType === 'FUNCTION')?.texts?.[0]?.value ?? '';
  const locComment =
    data.comments
      ?.find((c) => c.commentType === 'SUBCELLULAR LOCATION')
      ?.subcellularLocations?.map((l) => l.location?.value)
      .filter(Boolean)
      .slice(0, 3)
      .join(', ') ?? '';

  const result: UniprotData = {
    accession: data.primaryAccession ?? accession,
    geneSymbol: data.genes?.[0]?.geneName?.value ?? '',
    proteinName: data.proteinDescription?.recommendedName?.fullName?.value ?? accession,
    length: data.sequence?.length ?? 0,
    functionText: fnComment.replace(/\s*\(PubMed:[^)]+\)/g, '').slice(0, 360) + (fnComment.length > 360 ? '…' : ''),
    location: locComment,
    webUrl: `https://www.uniprot.org/uniprotkb/${encodeURIComponent(accession)}`,
  };
  uniprotCache.set(accession, result);
  return result;
}

export async function fetchPubChemInfo(cid: number, signal?: AbortSignal): Promise<PubChemData> {
  const hit = pubchemCache.get(cid);
  if (hit) return hit;

  const res = await fetch(
    `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/property/MolecularFormula,MolecularWeight,IUPACName/JSON`,
    { signal, headers: { Accept: 'application/json' } },
  );
  if (!res.ok) throw new Error(`PubChem properties failed (${res.status}).`);
  const json = (await res.json()) as {
    PropertyTable?: {
      Properties?: Array<{ MolecularFormula?: string; MolecularWeight?: string | number; IUPACName?: string }>;
    };
  };
  const props = json.PropertyTable?.Properties?.[0];
  const result: PubChemData = {
    cid,
    formula: props?.MolecularFormula ?? '—',
    weight: props?.MolecularWeight ? `${props.MolecularWeight} g/mol` : '—',
    iupacName: props?.IUPACName ?? '—',
    imageUrl: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/PNG?image_size=300x300`,
    webUrl: `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`,
  };
  pubchemCache.set(cid, result);
  return result;
}

export async function fetchWikiSummary(slug: string, signal?: AbortSignal): Promise<WikiSummaryData> {
  const hit = wikiCache.get(slug);
  if (hit) return hit;

  const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Wikipedia reference failed (${res.status}).`);
  const data = (await res.json()) as {
    title?: string;
    description?: string;
    extract?: string;
    thumbnail?: { source?: string };
    content_urls?: { desktop?: { page?: string } };
  };

  let thumbnailUrl: string | undefined;
  if (data.thumbnail?.source) {
    try {
      const parsed = new URL(data.thumbnail.source);
      if (parsed.protocol === 'https:' && (parsed.hostname === 'upload.wikimedia.org' || parsed.hostname === 'thumb.wikimedia.org')) {
        thumbnailUrl = parsed.toString();
      }
    } catch {
      thumbnailUrl = undefined;
    }
  }

  const result: WikiSummaryData = {
    title: data.title ?? slug.replace(/_/g, ' '),
    description: data.description ?? '',
    extract: data.extract ?? '',
    thumbnailUrl,
    webUrl: data.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`,
  };
  wikiCache.set(slug, result);
  return result;
}
