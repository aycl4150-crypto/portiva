/* PORTIVA: document zoom protection for installed apps.
   Native single-finger scrolling and the application's image tools stay available. */
(() => {
  'use strict';
  if (window.pvZoomGuard) return;

  const root = document.documentElement;
  const standalone = matchMedia('(display-mode: standalone)');
  const fullscreen = matchMedia('(display-mode: fullscreen)');
  const viewport = document.querySelector('meta[name="viewport"]');
  const initialViewport = viewport?.getAttribute('content') || 'width=device-width, initial-scale=1';
  const fixedViewport = initialViewport.split(',')
    .filter(part => !/^\s*(?:minimum-scale|maximum-scale|user-scalable|initial-scale)\s*=/i.test(part))
    .concat(' initial-scale=1', ' minimum-scale=1', ' maximum-scale=1', ' user-scalable=no').join(',');
  let active = false;

  // The gesture policy must already apply to nested scrolling elements
  // before the first finger starts a scroll, including horizontal carousels.
  const style = document.createElement('style');
  style.id = 'pvZoomPolicy';
  style.textContent = `
    html.pvx-app, html.pvx-app * { touch-action: pan-x pan-y !important; }
    html.pvx-app :is(.px-full .px-strip, .px-full .px-strip *, .pw-stage, .pw-stage *, #pfCanvas, input[type="range"]) {
      touch-action: none !important;
    }
    html.pvx-app :is(input, select, textarea) { font-size: 16px !important; }
  `;
  document.head.append(style);

  function syncMode() {
    active = !!(navigator.standalone || standalone.matches || fullscreen.matches);
    root.classList.toggle('pvx-app', active);
    const desired = active ? fixedViewport : initialViewport;
    if (viewport && viewport.getAttribute('content') !== desired) {
      viewport.setAttribute('content', desired);
    }
  }

  const surface = node => node?.closest?.('.pw-stage,#pfCanvas,.px-full .px-strip') || null;
  function imageGesture(touches) {
    // Only allow custom pointer handlers when ALL fingers are on the same image surface.
    if (!touches?.length) return false;
    const area = surface(touches[0].target);
    return !!area && Array.from(touches).every(touch => surface(touch.target) === area);
  }

  const options = {capture: true, passive: false};
  function touch(event) {
    if (active && event.cancelable && event.touches?.length > 1 && !imageGesture(event.touches)) {
      event.preventDefault();
    }
  }
  function gesture(event) {
    // WebKit's native document gesture is distinct from our image pointer handlers.
    if (active && event.cancelable) event.preventDefault();
  }

  syncMode();
  window.addEventListener('touchstart', touch, options);
  window.addEventListener('touchmove', touch, options);
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
    window.addEventListener(type, gesture, options);
  }
  window.addEventListener('wheel', event => {
    if (active && event.ctrlKey && event.cancelable) event.preventDefault();
  }, options);
  for (const query of [standalone, fullscreen]) {
    if (query.addEventListener) query.addEventListener('change', syncMode);
    else query.addListener?.(syncMode);
  }
  window.addEventListener('pageshow', syncMode);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncMode();
  });
  window.pvZoomGuard = Object.freeze({ get active() { return active; } });
})();
