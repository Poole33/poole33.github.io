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
    const toggle = figure.querySelector('[data-demo-toggle]');
    const replay = figure.querySelector('[data-demo-replay]');
    const labels = toggle.dataset;
    let activeClip;
    let atlas;
    let frame = -1;
    let remaining = 0;
    let deadline;
    let timer;
    let requestId = 0;
    let playing = false;
    let finished = false;
    let requested = false;

    function updateToggle() {
      toggle.textContent = playing ? labels.pause : frame < 0 || finished ? labels.play : labels.resume;
    }

    // Each frame stores just the rectangle changed since the preceding frame.
    function drawFrame(index) {
      const [sourceX, sourceY, width, height, x, y, duration] = activeClip.frames[index];
      context.drawImage(atlas, sourceX, sourceY, width, height, x, y, width, height);
      remaining = duration;
      frame = index;
    }

    function scheduleFrame() {
      deadline = performance.now() + remaining;
      timer = setTimeout(() => {
        timer = undefined;
        if (frame + 1 === activeClip.frames.length) {
          finished = true;
          playing = false;
          updateToggle();
          return;
        }
        drawFrame(frame + 1);
        scheduleFrame();
      }, remaining);
    }

    function pause() {
      requestId++;
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
        remaining = Math.max(0, deadline - performance.now());
      }
      playing = false;
      updateToggle();
    }

    async function play(restart = false) {
      pause();
      requested = true;
      playing = true;
      updateToggle();
      const id = requestId;
      const clip = smallScreen.matches ? variants.mobile : variants.desktop;

      try {
        const image = await loadAtlas(clip.image);
        if (id !== requestId) return;
        if (restart || clip !== activeClip || finished || frame < 0) {
          activeClip = clip;
          atlas = image;
          canvas.width = clip.width;
          canvas.height = clip.height;
          finished = false;
          drawFrame(0);
          canvas.hidden = false;
        }
        scheduleFrame();
      } catch {
        if (id === requestId) pause();
      }
    }

    toggle.addEventListener('click', () => {
      if (playing) pause();
      else play();
    });
    replay.addEventListener('click', () => play(true));
    reducedMotion.addEventListener('change', event => { if (event.matches) pause(); });
    smallScreen.addEventListener('change', () => {
      const resume = playing;
      pause();
      frame = -1;
      finished = false;
      canvas.hidden = true;
      updateToggle();
      if (resume) play(true);
    });
    controls.hidden = false;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < 0.45) return;
        observer.disconnect();
        if (!requested && !reducedMotion.matches) play(true);
      }, { threshold: 0.45 });
      observer.observe(figure.querySelector('.demo-stage'));
    }
  }

  document.querySelectorAll('[data-feature-demo]').forEach(setupDemo);
})();
