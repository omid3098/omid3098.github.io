export interface XuModelSpec {
  id: 'chair' | 'turret' | 'cloudtilt' | 'glove';
  labelEn: string;
  labelFa: string;
  metaEn: string;
  metaFa: string;
  src: string;
  inputPhoto: string;
  inputAltEn: string;
  inputAltFa: string;
  initialRotationY: number;
  exposure: number;
}

export const XUMESH_MODELS: XuModelSpec[] = [
  {
    id: 'chair',
    labelEn: 'Lounge Chair',
    labelFa: 'صندلی راحتی',
    metaEn: '30,108 tris · 101 UV charts · 2048px PBR',
    metaFa: '۳۰٬۱۰۸ مثلث · ۱۰۱ چارت UV · تکسچر ۲K',
    src: '/assets/models/xumesh/chair.glb',
    inputPhoto: '/assets/img/blog/xumesh/input-chair.jpg',
    inputAltEn: 'Original lounge chair input photo',
    inputAltFa: 'عکس ورودی صندلی راحتی',
    initialRotationY: 0.45,
    exposure: 1.32,
  },
  {
    id: 'turret',
    labelEn: 'Spider Turret',
    labelFa: 'تارِت عنکبوتی',
    metaEn: '48,174 tris · 604 UV charts · 2048px PBR',
    metaFa: '۴۸٬۱۷۴ مثلث · ۶۰۴ چارت UV · تکسچر ۲K',
    src: '/assets/models/xumesh/turret.glb',
    inputPhoto: '/assets/img/blog/xumesh/input-turret.jpg',
    inputAltEn: 'Original spider turret concept image',
    inputAltFa: 'تصویر ورودی تارت عنکبوتی',
    initialRotationY: -0.35,
    exposure: 1.3,
  },
  {
    id: 'cloudtilt',
    labelEn: 'Cloudtilt Sneaker',
    labelFa: 'کتانی Cloudtilt',
    metaEn: '40,042 tris · 51 UV charts · 2048px PBR',
    metaFa: '۴۰٬۰۴۲ مثلث · ۵۱ چارت UV · تکسچر ۲K',
    src: '/assets/models/xumesh/cloudtilt.glb',
    inputPhoto: '/assets/img/blog/xumesh/input-cloudtilt.jpg',
    inputAltEn: 'Original On Cloudtilt sneaker photo',
    inputAltFa: 'عکس ورودی کتانی Cloudtilt',
    initialRotationY: -0.65,
    exposure: 1.05,
  },
  {
    id: 'glove',
    labelEn: 'Winter Glove',
    labelFa: 'دستکش زمستانی',
    metaEn: '39,820 tris · 173 UV charts · 2048px PBR',
    metaFa: '۳۹٬۸۲۰ مثلث · ۱۷۳ چارت UV · تکسچر ۲K',
    src: '/assets/models/xumesh/glove.glb',
    inputPhoto: '/assets/img/blog/xumesh/input-glove.jpg',
    inputAltEn: 'Original winter glove photo',
    inputAltFa: 'عکس ورودی دستکش زمستانی',
    initialRotationY: Math.PI + 0.55,
    exposure: 1.45,
  },
];

type LightingPreset = 'studio' | 'editorial' | 'warm';

const LIGHTING_OPTIONS: { id: LightingPreset; labelEn: string; labelFa: string }[] = [
  { id: 'studio', labelEn: 'Studio', labelFa: 'استودیو' },
  { id: 'editorial', labelEn: 'Editorial', labelFa: 'کنتراست' },
  { id: 'warm', labelEn: 'Warm', labelFa: 'گرم' },
];

let xurenderRuntimePromise: Promise<unknown> | null = null;

function ensureXurenderRuntime(): Promise<unknown> {
  if (!xurenderRuntimePromise) {
    const runtimeUrl = '/assets/xurender/xurender.standalone.js';
    xurenderRuntimePromise = import(/* @vite-ignore */ runtimeUrl);
  }
  return xurenderRuntimePromise;
}

interface XuViewerNode extends HTMLElement {
  viewer?: {
    loadModel: (
      url: string,
      opts?: { preset?: string; initialRotationY?: number }
    ) => Promise<unknown>;
    setLighting: (preset: LightingPreset) => unknown;
    setExposure: (value: number | null) => unknown;
    resetView: () => unknown;
    destroy: () => void;
    resize: () => void;
  } | null;
  ready?: Promise<unknown>;
}

function mountStage(container: HTMLElement) {
  if (container.dataset.xuReady === 'true') return;
  container.dataset.xuReady = 'true';

  const mode = container.dataset.mode === 'showreel' ? 'showreel' : 'post';
  const lang = container.dataset.lang === 'fa' ? 'fa' : 'en';
  const isFa = lang === 'fa';
  const defaultId = (container.dataset.default || 'chair') as XuModelSpec['id'];
  const initialModel = XUMESH_MODELS.find((m) => m.id === defaultId) || XUMESH_MODELS[0];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeModel = initialModel;
  let activeLighting: LightingPreset = 'studio';
  let loadSeq = 0;

  container.innerHTML = '';

  const viewport = document.createElement('div');
  viewport.className = 'xu-stage-viewport';

  const viewer = document.createElement('xu-viewer') as XuViewerNode;
  viewer.className = 'xu-stage-viewer';
  viewer.setAttribute('src', initialModel.src);
  viewer.setAttribute('transparent', '');
  viewer.setAttribute('shadow', 'soft');
  viewer.setAttribute('shadow-opacity', '0.36');
  viewer.setAttribute('lighting', activeLighting);
  viewer.setAttribute('tone-mapping', 'neutral');
  viewer.setAttribute('preset', 'hero');
  viewer.setAttribute('enable-zoom', 'true');
  viewer.setAttribute('exposure', String(initialModel.exposure));
  viewer.setAttribute('initial-rotation-y', String(initialModel.initialRotationY));
  if (mode === 'showreel' && !reduceMotion) {
    viewer.setAttribute('auto-rotate', '0.16');
  } else {
    viewer.setAttribute('auto-rotate', 'false');
  }
  viewer.setAttribute('alt', isFa ? initialModel.labelFa : initialModel.labelEn);
  viewport.append(viewer);

  const statusBadge = document.createElement('div');
  statusBadge.className = 'xu-stage-status';
  statusBadge.setAttribute('aria-live', 'polite');
  statusBadge.textContent = isFa ? 'در حال بارگذاری مدل سه‌بعدی...' : 'Loading 3D model...';
  viewport.append(statusBadge);

  let refImg: HTMLImageElement | null = null;
  if (mode === 'post') {
    const refCard = document.createElement('div');
    refCard.className = 'xu-stage-ref';
    refImg = document.createElement('img');
    refImg.src = initialModel.inputPhoto;
    refImg.alt = isFa ? initialModel.inputAltFa : initialModel.inputAltEn;
    refImg.loading = 'eager';
    const refLabel = document.createElement('span');
    refLabel.className = 'xu-stage-ref-label';
    refLabel.textContent = isFa ? 'عکس ورودی' : 'Input photo';
    refCard.append(refImg, refLabel);
    viewport.append(refCard);
  }

  const controls = document.createElement('div');
  controls.className = 'xu-stage-controls';

  const modelRow = document.createElement('div');
  modelRow.className = 'xu-stage-models';
  modelRow.setAttribute('role', 'group');
  modelRow.setAttribute('aria-label', isFa ? 'انتخاب مدل سه‌بعدی' : 'Select 3D model');

  const modelButtons = new Map<XuModelSpec['id'], HTMLButtonElement>();
  for (const model of XUMESH_MODELS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'xu-pill';
    btn.textContent = isFa ? model.labelFa : model.labelEn;
    btn.setAttribute('aria-pressed', String(model.id === activeModel.id));
    if (model.id === activeModel.id) btn.classList.add('active');
    btn.addEventListener('click', () => selectModel(model));
    modelButtons.set(model.id, btn);
    modelRow.append(btn);
  }
  controls.append(modelRow);

  const lightButtons = new Map<LightingPreset, HTMLButtonElement>();
  if (mode === 'post') {
    const toolRow = document.createElement('div');
    toolRow.className = 'xu-stage-tools';

    const lightGroup = document.createElement('div');
    lightGroup.className = 'xu-stage-lights';
    lightGroup.setAttribute('role', 'group');
    lightGroup.setAttribute('aria-label', isFa ? 'نورپردازی صحنه' : 'Scene lighting');

    for (const opt of LIGHTING_OPTIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'xu-tool-btn';
      btn.textContent = isFa ? opt.labelFa : opt.labelEn;
      btn.setAttribute('aria-pressed', String(opt.id === activeLighting));
      if (opt.id === activeLighting) btn.classList.add('active');
      btn.addEventListener('click', () => {
        activeLighting = opt.id;
        for (const [id, b] of lightButtons) {
          const on = id === opt.id;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', String(on));
        }
        viewer.setAttribute('lighting', opt.id);
        viewer.viewer?.setLighting(opt.id);
      });
      lightButtons.set(opt.id, btn);
      lightGroup.append(btn);
    }

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'xu-tool-btn xu-reset-btn';
    resetBtn.textContent = isFa ? 'نمای اول' : 'Reset view';
    resetBtn.addEventListener('click', () => {
      viewer.viewer?.resetView();
    });

    toolRow.append(lightGroup, resetBtn);
    controls.append(toolRow);
  } else {
    const showreelHint = document.createElement('span');
    showreelHint.className = 'xu-stage-credit';
    showreelHint.innerHTML =
      'Drag to orbit · Rendered with <a href="https://xurender.com" target="_blank" rel="noopener noreferrer">Xurender</a>';
    controls.append(showreelHint);
  }

  let metaSpan: HTMLSpanElement | null = null;
  const footer = document.createElement('div');
  footer.className = 'xu-stage-footer';
  if (mode === 'post') {
    metaSpan = document.createElement('span');
    metaSpan.className = 'xu-stage-meta';
    metaSpan.textContent = isFa ? initialModel.metaFa : initialModel.metaEn;

    const creditSpan = document.createElement('span');
    creditSpan.className = 'xu-stage-credit';
    if (isFa) {
      creditSpan.innerHTML =
        'رندر زنده با <a href="https://xurender.com" target="_blank" rel="noopener noreferrer">Xurender</a> · بکشید تا بچرخد';
    } else {
      creditSpan.innerHTML =
        'Rendered live with <a href="https://xurender.com" target="_blank" rel="noopener noreferrer">Xurender</a> · Drag to orbit';
    }
    footer.append(metaSpan, creditSpan);
  }

  container.append(viewport, controls);
  if (mode === 'post') {
    container.append(footer);
  }

  const setLoading = (loading: boolean, failed = false) => {
    statusBadge.classList.toggle('hidden', !loading && !failed);
    if (failed) {
      statusBadge.textContent = isFa
        ? 'بارگذاری مدل با خطا مواجه شد.'
        : 'Could not load 3D model.';
    } else if (loading) {
      statusBadge.textContent = isFa
        ? 'در حال بارگذاری مدل سه‌بعدی...'
        : 'Loading 3D model...';
    }
  };

  viewer.addEventListener('xu:load', () => {
    setLoading(false);
  });
  viewer.addEventListener('xu:error', () => {
    setLoading(false, true);
  });

  async function selectModel(model: XuModelSpec) {
    if (model.id === activeModel.id) return;
    activeModel = model;
    const seq = ++loadSeq;

    for (const [id, btn] of modelButtons) {
      const on = id === model.id;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    }

    if (refImg) {
      refImg.src = model.inputPhoto;
      refImg.alt = isFa ? model.inputAltFa : model.inputAltEn;
    }
    if (metaSpan) {
      metaSpan.textContent = isFa ? model.metaFa : model.metaEn;
    }
    viewer.setAttribute('alt', isFa ? model.labelFa : model.labelEn);
    setLoading(true);

    try {
      await ensureXurenderRuntime();
      if (seq !== loadSeq) return;
      viewer.setAttribute('exposure', String(model.exposure));
      if (viewer.viewer) {
        viewer.viewer.setExposure(model.exposure);
        await viewer.viewer.loadModel(model.src, {
          preset: 'hero',
          initialRotationY: model.initialRotationY,
        });
        if (seq === loadSeq) setLoading(false);
      } else {
        viewer.setAttribute('initial-rotation-y', String(model.initialRotationY));
        viewer.setAttribute('src', model.src);
      }
    } catch {
      if (seq === loadSeq) setLoading(false, true);
    }
  }

  ensureXurenderRuntime().catch(() => {
    setLoading(false, true);
  });
}

export function initXurenderStages() {
  const stages = document.querySelectorAll<HTMLElement>('.xu-stage');
  if (!stages.length) return;
  stages.forEach(mountStage);
}

export function destroyXurenderStages() {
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
