import { useControls, button, folder } from 'leva';
import { useCallback, useState } from 'react';
import { encode } from 'modern-gif';

export function useExport() {
  const [isExporting, setIsExporting] = useState(false);

  const downloadPNG = useCallback(() => {
    const canvas = document.querySelector('[data-paper-shader] canvas') as HTMLCanvasElement;
    if (!canvas) return;

    // Ensure we capture the current buffer
    // For WebGL canvases, we might need to ensure preserveDrawingBuffer is true
    // but usually in these setups we can just grab it if it was just rendered.
    // If it's a black screen, it might be because of preserveDrawingBuffer: false.
    // However, we'll try it this way first.
    
    const link = document.createElement('a');
    link.download = `shader-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  const downloadGIF = useCallback(async () => {
    const canvas = document.querySelector('[data-paper-shader] canvas') as HTMLCanvasElement;
    if (!canvas || isExporting) return;

    setIsExporting(true);
    
    // Show a loading state or something? 
    // Leva buttons don't easily show progress but we can change the label if we had control.
    // For now, let's just do it.

    try {
      const frames: { data: string; delay: number }[] = [];
      const duration = 2000; // 2 seconds
      const fps = 20; // Lower FPS for GIF to keep size reasonable
      const frameCount = (duration / 1000) * fps;
      const delay = 1000 / fps;

      for (let i = 0; i < frameCount; i++) {
        // We capture as PNG to preserve quality before encoding
        frames.push({
          data: canvas.toDataURL('image/png'),
          delay: delay,
        });
        await new Promise((resolve) => setTimeout(resolve, delay));
      }

      const output = await encode({
        workerUrl: '/modern-gif-worker.js',
        width: canvas.width,
        height: canvas.height,
        frames,
      });

      const blob = new Blob([output], { type: 'image/gif' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `shader-${Date.now()}.gif`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed', error);
      alert('Export failed. See console for details.');
    } finally {
      setIsExporting(false);
    }
  }, [isExporting]);

  useControls(() => ({
    Export: folder({
      'Download PNG': button(downloadPNG),
      'Download GIF': button(downloadGIF, { disabled: isExporting }),
    }, { order: 1000 }),
  }), [downloadPNG, downloadGIF, isExporting]);

  return null;
}
