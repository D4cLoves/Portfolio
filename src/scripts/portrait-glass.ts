/** Enhance the first portrait after its image is decoded. The caption and its
 * CSS background are complete before this optional WebGL module is requested. */
export function initPortraitGlass() {
  const image = document.querySelector<HTMLImageElement>('.photo-print .portrait-img');
  const caption = document.querySelector<HTMLElement>('.photo-print .photo-caption');
  if (!image || !caption || !window.WebGLRenderingContext || !window.ResizeObserver) return;
  if (matchMedia('(forced-colors: active), (prefers-reduced-transparency: reduce)').matches) return;

  void image.decode()
    .then(() => import('../vendor/liquid-glass/portrait-renderer'))
    .then(({ attachGlass }) => attachGlass(image, caption))
    .catch(() => { /* Keep the native caption if decoding or module loading fails. */ });
}
