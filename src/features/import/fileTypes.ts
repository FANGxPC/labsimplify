export type SupportedMimeType = 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp';

const MIME_BY_EXTENSION: Record<string, SupportedMimeType> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export function getSupportedFileMimeType(file: Pick<File, 'name' | 'type'>): SupportedMimeType | undefined {
  const declaredType = file.type.split(';', 1)[0].trim().toLowerCase();
  if (declaredType === 'application/pdf') return 'application/pdf';
  if (declaredType === 'image/jpeg' || declaredType === 'image/jpg') return 'image/jpeg';
  if (declaredType === 'image/png') return 'image/png';
  if (declaredType === 'image/webp') return 'image/webp';

  const extension = file.name.toLowerCase().match(/\.[^.]+$/)?.[0];
  return extension ? MIME_BY_EXTENSION[extension] : undefined;
}
