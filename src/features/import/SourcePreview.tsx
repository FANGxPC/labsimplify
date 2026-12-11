import { useEffect, useRef, useState } from 'react';

const BASE = import.meta.env.BASE_URL;

export function SourcePreview({ url, mimeType, pageNumber }: { url: string; mimeType: string; pageNumber: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (mimeType.startsWith('image/')) return;
    let active = true;
    let destroyTask: (() => void) | undefined;
    let renderTask: { promise: Promise<void>; cancel: () => void } | undefined;

    async function drawPage() {
      try {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = `${BASE}pdf.worker.min.mjs`;
        const loadingTask = pdfjs.getDocument({ url });
        destroyTask = () => { void loadingTask.destroy(); };
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(Math.max(1, pageNumber));
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        if (!canvas || !context) throw new Error('This page could not be previewed in the current browser.');
        const baseViewport = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(1.35, 760 / baseViewport.width) });
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        renderTask = page.render({ canvas, canvasContext: context, viewport });
        await renderTask.promise;
        if (active) setError('');
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : 'The original page preview is unavailable. The extracted source quote is still shown above.');
      }
    }

    void drawPage();
    return () => {
      active = false;
      renderTask?.cancel();
      destroyTask?.();
    };
  }, [url, mimeType, pageNumber]);

  if (mimeType.startsWith('image/')) return <img className="source-preview-image" src={url} alt={`Original report image, page ${pageNumber}`} />;
  return <div className="source-preview-pdf">{error ? <p role="status">{error}</p> : <canvas ref={canvasRef} role="img" aria-label={`Original PDF page ${pageNumber}`} />}</div>;
}
