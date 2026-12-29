const STORAGE_LANG = 'zzf_lang_v2';
const STORAGE_THEME = 'zzf_theme_v2';

function safeGet(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function safeSet(key, val) {
  try { localStorage.setItem(key, val); } catch {}
}

const T = {
  en: {
    navWorks: 'Works',
    navFoundations: 'Foundations',
    navBenchmarks: 'Benchmarks',
    navAwards: 'Awards',
    navContact: 'Contact',
    secEducation: 'Education',
    secWorks: 'Selected Works',
    secFoundations: 'Foundations',
    secBenchmarks: 'Benchmarks',
    secAwards: 'Awards',
    secContact: 'Contact',
    thBench: 'Benchmark',
    thRef: 'Reference',
    thSolver: 'Computed',
    thMargin: 'Residual',
    thRepo: 'Source',
    copied: 'Copied',
    copy: 'copy',
    code: 'GitHub',
    notes: 'Notes',
    cert: 'Certificate',
    roster: 'Record',
    emailQq: 'Email (QQ)',
    affiliation: 'Affiliation',
    source: 'Source ↗',
  },
  zh: {
    navWorks: '代表作品',
    navFoundations: '知识体系',
    navBenchmarks: '基准校验',
    navAwards: '获奖经历',
    navContact: '联系方式',
    secEducation: '教育背景',
    secWorks: '代表作品',
    secFoundations: '知识体系',
    secBenchmarks: '基准校验',
    secAwards: '获奖经历',
    secContact: '联系方式',
    thBench: '标准基准',
    thRef: '参考值',
    thSolver: '求解结果',
    thMargin: '偏差',
    thRepo: '源码',
    copied: '已复制',
    copy: '复制',
    code: '仓库',
    notes: '专论',
    cert: '查看证书',
    roster: '公示记录',
    emailQq: '邮箱 (QQ)',
    affiliation: '院校',
    source: '源码 ↗',
  },
};

let data = null;
const _urlLang = new URLSearchParams(window.location.search).get('lang');
let lang = (_urlLang === 'en' || _urlLang === 'zh') ? _urlLang : safeGet(STORAGE_LANG, 'zh');
let theme = safeGet(STORAGE_THEME, 'light');
let portraitIdx = 0;

const t = (k) => (T[lang] || T.en)[k] || k;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function withLang(url) {
  return `${url}${url.includes('?') ? '&' : '?'}lang=${lang}`;
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  safeSet(STORAGE_THEME, theme);
  const archImg = document.getElementById('arch-plate-img');
  if (archImg) {
    archImg.src = theme === 'dark'
      ? './assets/closed-loop-architecture-dark.svg'
      : './assets/closed-loop-architecture-light.svg';
  }
}

function applyChrome() {
  safeSet(STORAGE_LANG, lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.getElementById('lang-btn').textContent = lang === 'en' ? '中文' : 'EN';
  const p = data.profile;
  document.getElementById('brand-name').textContent = lang === 'en' ? p.nameEn : p.nameZh;
  document.title = lang === 'en' ? p.nameEn : `${p.nameZh} · ${p.nameEn}`;
  document.getElementById('footer-copy').textContent = lang === 'en' ? `© 2026 ${p.nameEn}` : `© 2026 ${p.nameZh}`;
  const srcEl = document.getElementById('footer-source');
  if (srcEl) srcEl.textContent = t('source');
  document.getElementById('nav-links').innerHTML = [
    ['#works', t('navWorks')],
    ['#foundations', t('navFoundations')],
    ['#benchmarks', t('navBenchmarks')],
    ['#awards', t('navAwards')],
    ['#contact', t('navContact')],
  ].map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join('');
}

function render() {
  applyChrome();
  const p = data.profile;
  const ed = data.education;
  const primaryName = lang === 'en' ? p.nameEn : p.nameZh;
  const altName = lang === 'en' ? p.nameZh : p.nameEn;
  const portraits = p.portraits;
  const curPortrait = portraits[portraitIdx % portraits.length];

  const worksHtml = data.flagships.map((w) => {
    const title = lang === 'en' ? w.titleEn : w.titleZh;
    const source = lang === 'en' ? w.sourceEn : w.sourceZh;
    const summary = lang === 'en' ? w.summaryEn : w.summaryZh;
    const liveLbl = lang === 'en' ? w.liveLabelEn : w.liveLabelZh;
    const liveUrl = withLang(w.live);
    const notesUrl = `${w.repo}/tree/main/${lang === 'zh' ? 'notes-zh' : 'notes'}`;
    return `<article id="work-${esc(w.id)}" class="showcase-row work-row">
      <a class="row-media" href="${esc(liveUrl)}" target="_blank" rel="noopener" aria-label="${esc(title)}">
        <img src="${esc(w.preview)}" alt="${esc(title)}" loading="lazy" />
      </a>
      <div class="row-body">
        <div class="row-top">
          <div class="row-title-group">
            <span class="row-glyph">${esc(w.code)}</span>
            <h3 class="row-title">${esc(title)}</h3>
          </div>
          <span class="row-metric">${esc(w.metric)}</span>
        </div>
        <p class="row-source">${esc(source)}</p>
        <p class="row-desc">${esc(summary)}</p>
        <div class="row-actions">
          <a class="card-btn accent" href="${esc(liveUrl)}" target="_blank" rel="noopener">${esc(liveLbl)} ↗</a>
          <a class="card-btn" href="${esc(w.repo)}" target="_blank" rel="noopener">${t('code')}</a>
          <a class="card-btn" href="${esc(notesUrl)}" target="_blank" rel="noopener">${t('notes')}</a>
        </div>
      </div>
    </article>`;
  }).join('');

  const spineHtml = data.foundations.map((f, i) => `
    ${i > 0 ? '<span class="spine-arrow">→</span>' : ''}
    <a class="spine-step" href="#repo-${esc(f.id)}"><b>${String(f.order).padStart(2, '0')} ${esc(f.symbol)}</b> ${esc(lang === 'en' ? f.shortEn : f.shortZh)}</a>
  `).join('');

  const rowsHtml = data.foundations.map((f) => {
    const title = lang === 'en' ? f.titleEn : f.titleZh;
    const summary = lang === 'en' ? f.summaryEn : f.summaryZh;
    const source = lang === 'en' ? f.sourceEn : f.sourceZh;
    const liveLbl = lang === 'en' ? f.liveLabelEn : f.liveLabelZh;
    const liveUrl = withLang(f.live);
    const num = String(f.order).padStart(2, '0');
    return `<article id="repo-${esc(f.id)}" class="showcase-row">
      <a class="row-media" href="${esc(liveUrl)}" target="_blank" rel="noopener" aria-label="${esc(title)}">
        <img src="${esc(f.preview)}" alt="${esc(title)}" loading="lazy" />
      </a>
      <div class="row-body">
        <div class="row-top">
          <div class="row-title-group">
            <span class="row-glyph">${num} · ${esc(f.symbol)}</span>
            <h3 class="row-title">${esc(title)}</h3>
          </div>
          <span class="row-metric">${esc(f.metric)}</span>
        </div>
        <p class="row-source">${esc(source)}</p>
        <p class="row-desc">${esc(summary)}</p>
        <div class="row-actions">
          <a class="card-btn accent" href="${esc(liveUrl)}" target="_blank" rel="noopener">${esc(liveLbl)} ↗</a>
          <a class="card-btn" href="${esc(f.repo)}" target="_blank" rel="noopener">${t('code')}</a>
        </div>
      </div>
    </article>`;
  }).join('');

  const benchRowsHtml = data.benchmarks.map((b) => `
    <tr>
      <td class="bench-name">${esc(lang === 'en' ? b.nameEn : b.nameZh)}</td>
      <td class="bench-mono">${esc(b.reference)}</td>
      <td class="bench-mono">${esc(b.computed)}</td>
      <td><span class="bench-pass">${esc(lang === 'en' ? b.marginEn : b.marginZh)}</span></td>
      <td class="bench-mono"><a href="${esc(b.repoUrl)}" target="_blank" rel="noopener">${esc(b.repo)} ↗</a></td>
    </tr>
  `).join('');

  const awardsHtml = data.awards.map((a) => {
    const title = lang === 'en' ? a.titleEn : a.titleZh;
    const detail = lang === 'en' ? a.detailEn : a.detailZh;
    const btnLbl = a.kind === 'roster' ? t('roster') : t('cert');
    return `<div class="ledger-row">
      <span class="ledger-date">${esc(a.date)}</span>
      <div>
        <div class="ledger-title">${esc(title)}</div>
        <div class="ledger-detail">${esc(detail)}</div>
      </div>
      <button class="ctrl-btn cert-trigger" type="button" data-cert="${esc(a.cert)}" data-title="${esc(title)}">${esc(btnLbl)}</button>
    </div>`;
  }).join('');

  const archSrc = theme === 'dark'
    ? './assets/closed-loop-architecture-dark.svg'
    : './assets/closed-loop-architecture-light.svg';

  document.getElementById('root').innerHTML = `
    <section id="about" class="dossier-card">
      <div class="dossier-top">
        <div class="dossier-identity">
          <div class="portrait-col">
            <div class="portrait-frame">
              <img id="portrait-img" src="${esc(curPortrait.src)}" alt="${esc(primaryName)}" />
            </div>
            <div class="portrait-dots" aria-label="Switch portrait">
              ${portraits.map((_, i) => `<button class="p-dot ${i === portraitIdx ? 'active' : ''}" type="button" data-pidx="${i}" aria-label="Photo ${i + 1}"></button>`).join('')}
            </div>
          </div>
          <div class="identity-text">
            <h1>${esc(primaryName)}<span class="name-alt">${esc(altName)}</span></h1>
            <p class="identity-bio">${esc(lang === 'en' ? p.bioEn : p.bioZh)}</p>
            <div class="identity-links">
              <button class="inline-link" id="hero-copy-email" type="button">${esc(p.email)}</button>
              <span class="link-dot">·</span>
              <a class="inline-link" href="${esc(p.github)}" target="_blank" rel="noopener">github.com/${esc(p.handle)} ↗</a>
            </div>
          </div>
        </div>
        <div class="dossier-edu">
          <span class="edu-label">${t('secEducation')}</span>
          <span class="edu-school">${esc(lang === 'en' ? ed.schoolEn : ed.schoolZh)}</span>
          <span class="edu-detail">${esc(lang === 'en' ? ed.detailEn : ed.detailZh)}</span>
          <span class="edu-period">${esc(lang === 'en' ? ed.periodEn : ed.periodZh)}</span>
        </div>
      </div>
    </section>

    <section id="works" class="section">
      <div class="section-head">
        <h2>${t('secWorks')}</h2>
        <span class="section-count">02</span>
      </div>
      <div class="showcase-list">${worksHtml}</div>
    </section>

    <section id="foundations" class="section">
      <div class="section-head">
        <h2>${t('secFoundations')}</h2>
        <span class="section-count">01 → 07</span>
      </div>
      <div class="arch-plate-card">
        <img id="arch-plate-img" src="${archSrc}" alt="Closed-Loop Nuclear Engineering Architecture" />
        <nav class="spine-rail" aria-label="Curriculum progression">${spineHtml}</nav>
      </div>
      <div class="showcase-list">${rowsHtml}</div>
    </section>

    <section id="benchmarks" class="section">
      <div class="section-head">
        <h2>${t('secBenchmarks')}</h2>
        <span class="section-count">${data.benchmarks.length}</span>
      </div>
      <div class="table-wrap">
        <table class="bench-table">
          <thead>
            <tr>
              <th>${t('thBench')}</th>
              <th>${t('thRef')}</th>
              <th>${t('thSolver')}</th>
              <th>${t('thMargin')}</th>
              <th>${t('thRepo')}</th>
            </tr>
          </thead>
          <tbody>${benchRowsHtml}</tbody>
        </table>
      </div>
    </section>

    <section id="awards" class="section">
      <div class="section-head">
        <h2>${t('secAwards')}</h2>
        <span class="section-count">${data.awards.length}</span>
      </div>
      <div class="ledger-box">${awardsHtml}</div>
    </section>

    <section id="contact" class="section">
      <div class="section-head">
        <h2>${t('secContact')}</h2>
      </div>
      <div class="ledger-box">
        <div class="contact-row">
          <span class="contact-key">${t('emailQq')}</span>
          <a class="contact-val" href="mailto:${esc(p.email)}">${esc(p.email)}</a>
          <button class="ctrl-btn copy-btn" type="button" data-copy="${esc(p.email)}">${t('copy')}</button>
        </div>
        <div class="contact-row">
          <span class="contact-key">GitHub</span>
          <a class="contact-val" href="${esc(p.github)}" target="_blank" rel="noopener">github.com/${esc(p.handle)} ↗</a>
          <span></span>
        </div>
        <div class="contact-row">
          <span class="contact-key">${t('affiliation')}</span>
          <span class="contact-val">${esc(lang === 'en' ? ed.schoolEn : ed.schoolZh)}</span>
          <span></span>
        </div>
      </div>
    </section>
  `;

  document.querySelectorAll('.p-dot').forEach(btn => {
    btn.addEventListener('click', () => {
      portraitIdx = Number(btn.dataset.pidx);
      render();
    });
  });

  const copyAction = async (btn, text) => {
    try { await navigator.clipboard.writeText(text); } catch {}
    const orig = btn.textContent;
    btn.textContent = t('copied');
    setTimeout(() => { btn.textContent = orig; }, 1600);
  };
  const heroEmail = document.getElementById('hero-copy-email');
  if (heroEmail) heroEmail.addEventListener('click', () => copyAction(heroEmail, p.email));
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => copyAction(btn, btn.dataset.copy));
  });

  const modal = document.getElementById('cert-modal');
  document.querySelectorAll('.cert-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('cert-title').textContent = btn.dataset.title;
      document.getElementById('cert-img').src = btn.dataset.cert;
      modal.showModal();
    });
  });
}

document.getElementById('lang-btn').addEventListener('click', () => {
  lang = lang === 'en' ? 'zh' : 'en';
  render();
});
document.getElementById('theme-btn').addEventListener('click', () => {
  theme = theme === 'light' ? 'dark' : 'light';
  applyTheme();
});

const modal = document.getElementById('cert-modal');
modal.addEventListener('click', (e) => {
  const r = modal.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
});

applyTheme();
fetch('./data/portfolio.json')
  .then((r) => r.json())
  .then((json) => { data = json; render(); });
