import type { BodySystemId } from '../report/model';

export type MappedSystemId = Exclude<BodySystemId, 'other'>;

export interface OrganMetadata {
  id: string;
  name: string;
  system: MappedSystemId;
  summary: string;
}

export const HUMAN_BODY_ATTRIBUTION =
  'Anatomy models adapted from BodyParts3D (© The Database Center for Life Science, CC BY 4.0) and, for the lungs, the HuBMAP Human Reference Atlas, 3D Reference Organ for Lung, Male v1.4 (Kristen Browne and Heidi Schlehlein, CC BY 4.0); definitions from Uberon (CC BY 3.0) and NCI Thesaurus OBO Edition (CC BY 4.0).';

export const HIDDEN_ANATOMY_IDS = new Set([
  'FMA322817',
  'FMA54319',
  'FMA7211',
  'FMA7212',
  'FMA9600',
  'FMA18247',
  'FMA18256',
  'FMA18257',
  'FMA19235',
  'FMA19236',
  'FMA19387',
  'FMA19388',
  'FMA19617',
  'FMA19618',
  'FMA19667',
]);

const KIDNEY_IDS = new Set(['FMA7204', 'FMA7205', 'FMA15629', 'FMA15630']);
const LIVER_IDS = new Set([
  'FMA7197', 'FMA13365', 'FMA14668', 'FMA14669', 'FMA14670', 'FMA15739', 'FMA15741', 'FMA15742',
  'FMA15743', 'FMA15744', 'FMA15745', 'FMA15746', 'FMA15747', 'FMA71867', 'FMA71868', 'FMA71869',
  'FMA71870', 'FMA71885', 'FMA71886', 'FMA71887', 'FMA71888', 'FMA71889', 'FMA76903', 'FMA7202',
]);
const PANCREAS_IDS = new Set(['FMA7198', 'FMA63120']);
const SPLEEN_IDS = new Set(['FMA7196']);
const HEART_IDS = new Set([
  'FMA7088', 'FMA7238', 'FMA7239', 'FMA7240', 'FMA7242', 'FMA7243', 'FMA7247', 'FMA7249', 'FMA7250',
  'FMA7252', 'FMA7253', 'FMA7254', 'FMA7260', 'FMA7261', 'FMA7262', 'FMA7264', 'FMA7265', 'FMA9457',
  'FMA9531', 'FMA13884',
]);

const ORGAN_INFO: Record<string, OrganMetadata> = {
  FMA7204: { id: 'FMA7204', name: 'Right kidney', system: 'kidney', summary: 'Filters waste products like creatinine and excess fluid from circulating blood.' },
  FMA7205: { id: 'FMA7205', name: 'Left kidney', system: 'kidney', summary: 'Works with the right kidney to filter blood and regulate water and mineral balance.' },
  FMA7197: { id: 'FMA7197', name: 'Liver', system: 'liver', summary: 'Metabolizes nutrients, processes proteins using enzymes like ALT, and clears substances from blood.' },
  FMA7198: { id: 'FMA7198', name: 'Pancreas', system: 'glucose', summary: 'Releases hormones including insulin and glucagon that help regulate blood glucose levels.' },
  FMA63120: { id: 'FMA63120', name: 'Pancreas tissue', system: 'glucose', summary: 'Contains endocrine islets that sense blood glucose and release insulin.' },
  FMA7196: { id: 'FMA7196', name: 'Spleen', system: 'blood', summary: 'Filters aging red blood cells, stores platelets, and supports immune white blood cells.' },
  FMA7088: { id: 'FMA7088', name: 'Heart', system: 'circulation', summary: 'Pumps blood containing oxygen, lipoproteins, and blood cells through the arterial network.' },
  FMA9457: { id: 'FMA9457', name: 'Heart (right atrium)', system: 'circulation', summary: 'Receives returning venous blood and directs it toward the lungs for oxygen exchange.' },
  FMA9531: { id: 'FMA9531', name: 'Heart (left atrium)', system: 'circulation', summary: 'Receives oxygen-rich blood from the lungs before pumping it into systemic circulation.' },
  FMA13884: { id: 'FMA13884', name: 'Heart (ventricles)', system: 'circulation', summary: 'Muscular chambers that drive blood through the lungs and body arteries.' },
};

export function systemForFmaPart(layer: 'organs' | 'arteries' | 'skin', partId: string): MappedSystemId | undefined {
  if (layer === 'skin') return undefined;
  const base = partId.split('~')[0];
  if (layer === 'arteries') {
    if (base === 'FMA14752' || base === 'FMA14753' || base === 'FMA66362') return 'kidney';
    return 'circulation';
  }
  if (KIDNEY_IDS.has(base)) return 'kidney';
  if (LIVER_IDS.has(base)) return 'liver';
  if (PANCREAS_IDS.has(base)) return 'glucose';
  if (SPLEEN_IDS.has(base)) return 'blood';
  if (HEART_IDS.has(base)) return 'circulation';
  return undefined;
}

export function describeFmaPart(layer: 'organs' | 'arteries' | 'skin', partId: string): OrganMetadata | undefined {
  if (layer === 'skin') return undefined;
  const base = partId.split('~')[0];
  if (layer === 'arteries') {
    if (base === 'FMA14752' || base === 'FMA14753' || base === 'FMA66362') {
      return { id: base, name: 'Renal artery', system: 'kidney', summary: 'Delivers high-flow blood from the aorta directly into the kidneys for filtration.' };
    }
    return { id: base, name: 'Arterial vessels', system: 'circulation', summary: 'Carry blood cells, oxygen-bound hemoglobin, glucose, and cholesterol-carrying lipoproteins through the body.' };
  }
  if (ORGAN_INFO[base]) return ORGAN_INFO[base];
  if (LIVER_IDS.has(base)) return ORGAN_INFO.FMA7197;
  if (HEART_IDS.has(base)) return ORGAN_INFO.FMA7088;
  if (KIDNEY_IDS.has(base)) return ORGAN_INFO.FMA7204;
  if (PANCREAS_IDS.has(base)) return ORGAN_INFO.FMA7198;
  if (SPLEEN_IDS.has(base)) return ORGAN_INFO.FMA7196;
  return undefined;
}

export type CameraFocusId = 'torso' | 'abdomen' | 'thorax' | 'full';

export const CAMERA_FOCUSES: Record<CameraFocusId, { label: string; position: [number, number, number]; target: [number, number, number] }> = {
  torso: { label: 'Organs', position: [0.16, 1.15, 1.28], target: [0, 1.07, 0.02] },
  abdomen: { label: 'Kidneys & Liver', position: [0.22, 1.05, 0.94], target: [0, 1.02, 0] },
  thorax: { label: 'Heart & Vessels', position: [-0.14, 1.24, 0.94], target: [0.02, 1.19, 0.03] },
  full: { label: 'Full body', position: [0.15, 0.95, 2.7], target: [0, 0.88, 0] },
};

export function focusForSystem(system: BodySystemId): CameraFocusId {
  if (system === 'kidney' || system === 'liver' || system === 'glucose') return 'abdomen';
  if (system === 'circulation' || system === 'blood') return 'thorax';
  return 'torso';
}
