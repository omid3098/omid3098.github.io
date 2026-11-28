export interface XuModelSpec {
  id: 'chair' | 'turret' | 'cloudtilt' | 'glove';
  labelEn: string;
  labelFa: string;
  src: string;
  initialRotationY: number;
  exposure: number;
  lighting: 'studio' | 'warm';
  fitScale: number;
}

export const XUMESH_MODELS: XuModelSpec[] = [
  {
    id: 'chair',
    labelEn: 'Lounge Chair',
    labelFa: 'صندلی راحتی',
    src: '/assets/models/xumesh/chair.glb',
    initialRotationY: 0.48,
    exposure: 2.1,
    lighting: 'studio',
    fitScale: 0.8,
  },
  {
    id: 'turret',
    labelEn: 'Spider Turret',
    labelFa: 'تارِت عنکبوتی',
    src: '/assets/models/xumesh/turret.glb',
    initialRotationY: -0.35,
    exposure: 3.4,
    lighting: 'warm',
    fitScale: 0.78,
  },
  {
    id: 'cloudtilt',
    labelEn: 'Cloudtilt Sneaker',
    labelFa: 'کتانی Cloudtilt',
    src: '/assets/models/xumesh/cloudtilt.glb',
    initialRotationY: -0.65,
    exposure: 1.08,
    lighting: 'studio',
    fitScale: 0.76,
  },
  {
    id: 'glove',
    labelEn: 'Winter Glove',
    labelFa: 'دستکش زمستانی',
    src: '/assets/models/xumesh/glove.glb',
    initialRotationY: Math.PI + 0.52,
    exposure: 3.4,
    lighting: 'studio',
    fitScale: 0.82,
  },
];

let xurenderRuntimePromise: Promise<unknown> | null = null;
let dragAbort: AbortController | null = null;

function ensureXurenderRuntime(): Promise<unknown> {
  if (!xurenderRuntimePromise) {
    const runtimeUrl = '/assets/xurender/xurender.standalone.js';
    xurenderRuntimePromise = import(/* @vite-ignore */ runtimeUrl);
  }
  return xurenderRuntimePromise;
}

interface XuViewerNode extends HTMLElement {
  viewer?: {
    setHoverParallax?: (enabled: boolean, strength?: number | null) => unknown;
    setExposure?: (value: number | null) => unknown;
    resetView?: () => unknown;
    destroy: () => void;
    resize?: () => void;
    _handleResize?: () => void;
    _userInteracted?: boolean;
    _destroyed?: boolean;
    _xuZoomBoundWrapped?: boolean;
    renderer?: { domElement?: HTMLCanvasElement };
    camera?: { position: { distanceTo: (t: unknown) => number } };
    controls?: { target: unknown; minDistance: number; maxDistance: number; update?: () => void };
  } | null;
}

function applyZoomBounds(v: NonNullable<XuViewerNode['viewer']>) {
  if (!v.camera || !v.controls || v._destroyed) return;
  const baseDist = v.camera.position.distanceTo(v.controls.target);
  if (baseDist > 0) {
    v.controls.minDistance = baseDist * 0.74;
    v.controls.maxDistance = baseDist * 1.24;
    v.controls.update?.();
  }
}

function getDragSignal(): AbortSignal {
  if (!dragAbort || dragAbort.signal.aborted) {
    dragAbort = new AbortController();
  }
  return dragAbort.signal;
}

function mountStage(container: HTMLElement) {
  if (container.dataset.xuReady === 'true') return;
  container.dataset.xuReady = 'true';

  const mode = container.dataset.mode === 'showreel' ? 'showreel' : 'post';
  const lang = container.dataset.lang === 'fa' ? 'fa' : 'en';
  const isFa = lang === 'fa';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const signal = getDragSignal();

  container.innerHTML = '';

  const grid = document.createElement('div');
  grid.className = mode === 'showreel' ? 'xu-gallery xu-gallery-showreel' : 'xu-gallery';

  const viewers: XuViewerNode[] = [];

  for (const model of XUMESH_MODELS) {
    const cell = document.createElement('div');
    cell.className = 'xu-tile';

    const viewer = document.createElement('xu-viewer') as XuViewerNode;
    viewer.className = 'xu-tile-viewer';
    viewer.setAttribute('src', model.src);
    viewer.setAttribute('transparent', '');
    viewer.setAttribute('shadow', 'soft');
    viewer.setAttribute('shadow-opacity', '0.46');
    viewer.setAttribute('lighting', model.lighting);
    viewer.setAttribute('tone-mapping', 'neutral');
    viewer.setAttribute('preset', 'hero');
    viewer.setAttribute('fit-scale', String(model.fitScale));
    viewer.setAttribute('enable-zoom', 'true');
    viewer.setAttribute('auto-rotate', 'false');
    viewer.setAttribute('exposure', String(model.exposure));
    viewer.setAttribute('initial-rotation-y', String(model.initialRotationY));
    if (!reduceMotion) {
      viewer.setAttribute('hover-parallax', '');
    }
    viewer.setAttribute('alt', isFa ? model.labelFa : model.labelEn);

    const status = document.createElement('span');
    status.className = 'xu-tile-status';
    status.setAttribute('aria-live', 'polite');
    status.textContent = isFa ? 'در حال بارگذاری...' : 'Loading...';

    const label = document.createElement('span');
    label.className = 'xu-tile-label';
    label.textContent = isFa ? model.labelFa : model.labelEn;

    viewer.addEventListener('xu:load', () => {
      status.classList.add('hidden');
      const v = viewer.viewer;
      if (!reduceMotion) {
        v?.setHoverParallax?.(true, 0.16);
      }
      if (v) {
        applyZoomBounds(v);
        if (!v._xuZoomBoundWrapped && typeof v._handleResize === 'function') {
          v._xuZoomBoundWrapped = true;
          const origHandleResize = v._handleResize.bind(v);
          v._handleResize = () => {
            const hadInteracted = Boolean(v._userInteracted);
            origHandleResize();
            if (!hadInteracted) {
              applyZoomBounds(v);
            }
          };
        }
      }
      const canvas = v?.renderer?.domElement;
      if (canvas) {
        canvas.style.cursor = 'grab';
      }
    });

    viewer.addEventListener('xu:error', () => {
      status.classList.remove('hidden');
      status.textContent = isFa ? 'خطا در بارگذاری' : 'Load failed';
    });

    const stopDragging = () => {
      viewer.classList.remove('is-dragging');
      document.body.classList.remove('xu-orbiting');
      const canvas = viewer.viewer?.renderer?.domElement;
      if (canvas) canvas.style.cursor = 'grab';
    };

    viewer.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        viewer.classList.add('is-dragging');
        document.body.classList.add('xu-orbiting');
        const canvas = viewer.viewer?.renderer?.domElement;
        if (canvas) canvas.style.cursor = 'grabbing';
      },
      { signal }
    );

    window.addEventListener('pointerup', stopDragging, { signal });
    window.addEventListener('pointercancel', stopDragging, { signal });

    cell.append(viewer, status, label);
    grid.append(cell);
    viewers.push(viewer);
  }

  const hint = document.createElement('p');
  hint.className = 'xu-gallery-hint';
  if (isFa) {
    hint.innerHTML =
      'رندر زنده با <a href="https://xurender.com" target="_blank" rel="noopener noreferrer">Xurender</a> · بکشید تا بچرخد';
  } else {
    hint.innerHTML =
      'Rendered live with <a href="https://xurender.com" target="_blank" rel="noopener noreferrer">Xurender</a> · Drag to orbit';
  }

  container.append(grid, hint);

  ensureXurenderRuntime().catch(() => {
    for (const v of viewers) {
      const s = v.parentElement?.querySelector('.xu-tile-status');
      if (s) {
        s.classList.remove('hidden');
        s.textContent = isFa ? 'خطا در بارگذاری' : 'Load failed';
      }
    }
  });
}

export function initXurenderStages() {
  const stages = document.querySelectorAll<HTMLElement>('.xu-stage');
  if (!stages.length) return;
  stages.forEach(mountStage);
}

export function destroyXurenderStages() {
  if (dragAbort) {
    dragAbort.abort();
    dragAbort = null;
  }
  document.body.classList.remove('xu-orbiting');
  document.querySelectorAll<XuViewerNode>('.xu-stage xu-viewer').forEach((el) => {
    try {
      el.viewer?.destroy();
    } catch {
      // ignore teardown errors during view transitions
    }
  });
}

let bound = false;

export function bindXurenderStages() {
  if (!bound) {
    bound = true;
    document.addEventListener('astro:page-load', initXurenderStages);
    document.addEventListener('astro:before-swap', destroyXurenderStages);
  }
  initXurenderStages();
}
