(() => {
  'use strict';

  const assetBase = new URL('assets/', document.currentScript.src);
  const smallScreen = matchMedia('(max-width: 600px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const atlases = new Map();

  function loadAtlas(file) {
    if (!atlases.has(file)) {
      const request = new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = new URL(file, assetBase).href;
      }).catch(error => {
        atlases.delete(file);
        throw error;
      });
      atlases.set(file, request);
    }
    return atlases.get(file);
  }

  function setupDemo(figure) {
    const variants = window.ownClipDemoFrames?.[figure.dataset.featureDemo];
    const canvas = figure.querySelector('canvas');
    const context = canvas.getContext('2d');
    if (!variants || !context) return;

    const controls = figure.querySelector('.demo-controls');
    const replay = figure.querySelector('[data-demo-replay]');
    let timer;
    let playback;
    let observer;

    function stop() {
      clearTimeout(timer);
      playback = undefined;
    }

    async function playFromStart() {
      observer?.disconnect();
      observer = undefined;
      stop();
      const request = Symbol();
      playback = request;
      const clip = smallScreen.matches ? variants.mobile : variants.desktop;

      try {
        const atlas = await loadAtlas(clip.image);
        if (playback !== request) return;
        canvas.width = clip.width;
        canvas.height = clip.height;

        // Each frame stores the rectangle changed since the preceding frame.
        function drawFrame(index) {
          const [sourceX, sourceY, width, height, x, y, duration] = clip.frames[index];
          context.drawImage(atlas, sourceX, sourceY, width, height, x, y, width, height);
          if (index + 1 < clip.frames.length) {
            timer = setTimeout(() => drawFrame(index + 1), duration);
          } else {
            stop();
          }
        }

        drawFrame(0);
        canvas.hidden = false;
      } catch {
        if (playback === request) stop();
      }
    }

    replay.addEventListener('click', playFromStart);
    reducedMotion.addEventListener('change', event => { if (event.matches) stop(); });
    smallScreen.addEventListener('change', () => {
      canvas.hidden = true;
      if (playback) playFromStart();
    });
    controls.hidden = false;

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (observer && !reducedMotion.matches && entries.some(entry => entry.intersectionRatio >= 0.45)) {
          playFromStart();
        }
      }, { threshold: 0.45 });
      observer.observe(figure.querySelector('.demo-stage'));
    }
  }

  document.querySelectorAll('[data-feature-demo]').forEach(setupDemo);
})();
