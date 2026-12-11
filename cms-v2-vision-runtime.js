/* CyberAlfa ALFA Vision CMS runtime.
   Reads the existing sites/cyberalfa/content/published document.
   No separate Firebase project, login, or content database is created. */
(() => {
  'use strict';
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCQ0P7Ph-gYKyD1RhUcHEtd155UpPLslpk",
    authDomain: "dashboard-dfc4b.firebaseapp.com",
    projectId: "dashboard-dfc4b",
    storageBucket: "dashboard-dfc4b.firebasestorage.app",
    messagingSenderId: "573840272334",
    appId: "1:573840272334:web:021236d32f576778f9d99f",
    measurementId: "G-3NZW8N8J2Z"
  };
  const PUBLISHED_PATH = ['sites', 'cyberalfa', 'content', 'published'];
  const CMS_PREVIEW_ORIGIN = 'https://vofbts765-spec.github.io';
  const THEME_KEY = 'abdurrahman-portfolio-theme';
  const $ = (selector, root = document) => root.querySelector(selector);
  const plain = value => typeof value === 'string' ? value : '';
  const DEFAULT_THEME = {
    dark: {
      bg:'#050607', panel:'#0a0d0e', line:'#1c2425', text:'#e9eeee', muted:'#849091',
      green:'#b7ff43', green2:'#72d51b', heading:'#ffffff', paragraph:'#aab5b5',
      heroHeading:'#ffffff', heroText:'#aab5b5', navText:'#849091', navHover:'#b7ff43',
      aboutHeading:'#ffffff', aboutText:'#aab5b5', qualificationsHeading:'#ffffff',
      qualificationTitle:'#f0f5f3', qualificationInstitution:'#b7ff43', qualificationText:'#9aa8a8', skillsHeading:'#ffffff',
      skillTitle:'#f0f5f3', skillText:'#9aa8a8', researchHeading:'#ffffff',
      researchTitle:'#f0f5f3', researchText:'#9aa8a8', projectsHeading:'#ffffff',
      projectTitle:'#f0f5f3', projectText:'#9aa8a8', toolkitHeading:'#ffffff',
      toolkitText:'#aab5b5', contactHeading:'#ffffff', contactText:'#aab5b5',
      cardBg:'#0a0d0e', cardBorder:'#1c2425', cardTitle:'#f0f5f3', cardText:'#849091',
      buttonBg:'#b7ff43', buttonText:'#080a08', footerText:'#849091'
    },
    light: {
      bg:'#f3f7f3', panel:'#ffffff', line:'#d7e2d9', text:'#17251d', muted:'#586a60',
      green:'#397d13', green2:'#316d10', heading:'#17251d', paragraph:'#586a60',
      heroHeading:'#17251d', heroText:'#52645a', navText:'#586a60', navHover:'#397d13',
      aboutHeading:'#17251d', aboutText:'#586a60', qualificationsHeading:'#17251d',
      qualificationTitle:'#1b2b21', qualificationInstitution:'#08788a', qualificationText:'#53645a', skillsHeading:'#17251d',
      skillTitle:'#1b2b21', skillText:'#53645a', researchHeading:'#17251d',
      researchTitle:'#1b2b21', researchText:'#53645a', projectsHeading:'#17251d',
      projectTitle:'#1b2b21', projectText:'#53645a', toolkitHeading:'#1b2b21',
      toolkitText:'#586a60', contactHeading:'#17251d', contactText:'#586a60',
      cardBg:'#ffffff', cardBorder:'#d7e2d9', cardTitle:'#1b2b21', cardText:'#53645a',
      buttonBg:'#397d13', buttonText:'#ffffff', footerText:'#586a60'
    }
  };
  const CSS_MAP = {
    bg:'--bg', panel:'--panel', line:'--line', text:'--text', muted:'--muted',
    green:'--green', green2:'--green-2', heading:'--heading', paragraph:'--paragraph',
    heroHeading:'--hero-heading', heroText:'--hero-text', navText:'--nav-text', navHover:'--nav-hover',
    aboutHeading:'--about-heading', aboutText:'--about-text',
    qualificationsHeading:'--qualifications-heading', qualificationTitle:'--qualification-title', qualificationInstitution:'--qualification-institution',
    qualificationText:'--qualification-text', skillsHeading:'--skills-heading',
    skillTitle:'--skill-title', skillText:'--skill-text', researchHeading:'--research-heading',
    researchTitle:'--research-title', researchText:'--research-text', projectsHeading:'--projects-heading',
    projectTitle:'--project-title', projectText:'--project-text', toolkitHeading:'--toolkit-heading',
    toolkitText:'--toolkit-text', contactHeading:'--contact-heading', contactText:'--contact-text',
    cardBg:'--card-bg', cardBorder:'--card-border', cardTitle:'--card-title', cardText:'--card-text',
    buttonBg:'--button-bg', buttonText:'--button-text', footerText:'--footer-text'
  };
  let activeContent = null;
  let previewContent = null;

  function safeHref(value, fallback = '#') {
    const raw = plain(value).trim();
    if (!raw) return fallback;
    if (raw.startsWith('#') || (raw.startsWith('/') && !raw.startsWith('//'))) return raw;
    try {
      const url = new URL(raw, location.href);
      return ['https:', 'mailto:'].includes(url.protocol) ? url.href : fallback;
    } catch (_) { return fallback; }
  }
  function setText(id, value) {
    const element = document.getElementById(id);
    if (element && typeof value === 'string') element.textContent = value;
  }
  function setHref(id, value, fallback) {
    const element = document.getElementById(id);
    if (element) element.setAttribute('href', safeHref(value, fallback));
  }
  function setHeading(id, lineOne, accentLine) {
    const element = document.getElementById(id);
    if (!element) return;
    element.replaceChildren();
    element.appendChild(document.createTextNode(plain(lineOne)));
    if (accentLine) {
      element.appendChild(document.createElement('br'));
      const accent = document.createElement('em');
      accent.textContent = plain(accentLine);
      element.appendChild(accent);
    }
  }
  function listItems(value) { return Array.isArray(value) ? value.filter(item => item && typeof item === 'object') : []; }
  function renderNav(items) {
    const nav = $('#navigation');
    if (!nav || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    items.slice(0, 10).forEach((item, index) => {
      const anchor = document.createElement('a');
      anchor.textContent = plain(item.label) || `Section ${index + 1}`;
      anchor.href = safeHref(item.href, '#top');
      fragment.appendChild(anchor);
    });
    nav.replaceChildren(fragment);
  }
  function renderMeta(items) {
    const container = $('#heroMeta');
    if (!container || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    items.slice(0, 6).forEach(item => {
      const span = document.createElement('span');
      span.textContent = plain(item.label);
      fragment.appendChild(span);
    });
    container.replaceChildren(fragment);
  }
  function renderLetters(items) {
    const container = $('#alfaLetters');
    if (!container || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    items.slice(0, 8).forEach(item => {
      const card = document.createElement('div'); card.className = 'letter';
      const letter = document.createElement('strong'); letter.textContent = plain(item.letter).slice(0, 3);
      const meaning = document.createElement('span'); meaning.textContent = plain(item.meaning);
      card.append(letter, meaning); fragment.appendChild(card);
    });
    container.replaceChildren(fragment);
  }
  function renderPrinciples(items) {
    const container = $('#principlesGrid');
    if (!container || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    items.slice(0, 12).forEach((item, index) => {
      const card = document.createElement('article'); card.className = `principle reveal${index % 3 ? ` delay-${index % 3}` : ''}`;
      const code = document.createElement('div'); code.className = 'principle-index'; code.textContent = plain(item.code);
      const title = document.createElement('h3'); title.textContent = plain(item.title);
      const body = document.createElement('p'); body.textContent = plain(item.description);
      card.append(code, title, body); fragment.appendChild(card);
    });
    container.replaceChildren(fragment);
    revealNewElements(container);
  }
  function renderDomains(items) {
    const container = $('#domainsGrid');
    if (!container || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    items.slice(0, 12).forEach((item, index) => {
      const card = document.createElement('article'); card.className = `domain reveal${index % 2 ? ' delay-1' : ''}`;
      const top = document.createElement('div'); top.className = 'domain-top';
      const code = document.createElement('span'); code.textContent = plain(item.code);
      const icon = document.createElement('span'); icon.className = 'domain-icon'; icon.textContent = plain(item.icon).slice(0, 4);
      top.append(code, icon);
      const title = document.createElement('h3'); title.textContent = plain(item.title);
      const body = document.createElement('p'); body.textContent = plain(item.description);
      const note = document.createElement('div'); note.className = 'domain-note'; note.textContent = plain(item.note);
      card.append(top, title, body, note); fragment.appendChild(card);
    });
    container.replaceChildren(fragment);
    revealNewElements(container);
  }
  function renderSteps(items) {
    const container = $('#stepsGrid');
    if (!container || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    items.slice(0, 12).forEach((item, index) => {
      const card = document.createElement('article'); card.className = `principle reveal${index % 3 ? ` delay-${index % 3}` : ''}`;
      const code = document.createElement('div'); code.className = 'principle-index'; code.textContent = plain(item.code);
      const title = document.createElement('h3'); title.textContent = plain(item.title);
      const body = document.createElement('p'); body.textContent = plain(item.description);
      card.append(code, title, body); fragment.appendChild(card);
    });
    container.replaceChildren(fragment);
    revealNewElements(container);
  }
  function renderVisionFoot(items) {
    const container = $('#visionFoot');
    if (!container || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    items.slice(0, 8).forEach(item => {
      const span = document.createElement('span'); span.textContent = plain(item.label); fragment.appendChild(span);
    });
    container.replaceChildren(fragment);
  }
  function revealNewElements(root) {
    const nodes = Array.from(root.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) { nodes.forEach(node => node.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    nodes.forEach(node => observer.observe(node));
  }
  function applyThemeColors(design) {
    const theme = document.documentElement.dataset.siteTheme === 'light' ? 'light' : 'dark';
    const savedProfile = design && design[theme] && typeof design[theme] === 'object' ? design[theme] : {};
    const profile = { ...DEFAULT_THEME[theme], ...savedProfile };
    // Older CMS records may still store the original seven colors at design.*.
    if (theme === 'dark') {
      ['bg','panel','line','text','muted','green','green2'].forEach(key => {
        if (!Object.prototype.hasOwnProperty.call(savedProfile, key) && /^#[0-9a-f]{6}$/i.test(plain(design && design[key]))) {
          profile[key] = design[key];
        }
      });
    }
    const root = document.documentElement;
    Object.entries(CSS_MAP).forEach(([key, property]) => {
      const value = plain(profile[key]).trim();
      if (/^#[0-9a-f]{6}$/i.test(value)) root.style.setProperty(property, value);
    });
    // Bridge older generic CMS colors into a few supporting ALFA surface tokens.
    root.style.setProperty('--panel-strong', profile.cardBg || profile.panel);
    root.style.setProperty('--soft', profile.footerText || profile.muted);
    root.style.setProperty('--mint', profile.green2 || profile.green);
    root.style.colorScheme = theme;
    const themeMeta = $('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', profile.bg || DEFAULT_THEME[theme].bg);
    document.dispatchEvent(new CustomEvent('cyberalfa:cms-design-change', { detail: { theme, profile } }));
  }

  function applyVision(content) {
    if (!content || typeof content !== 'object') return;
    const v = content.alfaVision && typeof content.alfaVision === 'object' ? content.alfaVision : {};
    if (v.pageTitle) document.title = plain(v.pageTitle);
    if (v.metaDescription) {
      const meta = $('#pageDescription');
      if (meta) meta.setAttribute('content', plain(v.metaDescription));
    }
    setText('brandMark', v.brandMark);
    setText('brandNameMain', v.brandNameMain);
    setText('brandNameAccent', v.brandNameAccent);
    setText('headerCtaLabel', v.headerCtaLabel);
    setHref('headerCta', v.headerCtaUrl, '#vision');
    setText('heroKicker', v.heroKicker);
    setText('heroTitleMain', v.heroTitleMain);
    setText('heroTitleAccent', v.heroTitleAccent);
    setText('heroSubtitle', v.heroSubtitle);
    setText('heroCopy', v.heroCopy);
    setText('heroPrimaryLabel', v.heroPrimaryLabel);
    setHref('heroPrimary', v.heroPrimaryUrl, '#meaning');
    setText('heroSecondaryLabel', v.heroSecondaryLabel);
    setHref('heroSecondary', v.heroSecondaryUrl, '#research');
    setText('scrollCue', v.scrollCue);
    setText('meaningEyebrow', v.meaningEyebrow);
    setHeading('meaningHeading', v.meaningHeadingMain, v.meaningHeadingAccent);
    setText('meaningCopyOne', v.meaningCopyOne);
    setText('meaningCopyTwo', v.meaningCopyTwo);
    setText('meaningCardLabel', v.meaningCardLabel);
    setText('meaningExpansion', v.meaningExpansion);
    setText('philosophyEyebrow', v.philosophyEyebrow);
    setHeading('philosophyHeading', v.philosophyHeadingMain, v.philosophyHeadingAccent);
    setText('philosophyCopy', v.philosophyCopy);
    setText('researchEyebrow', v.researchEyebrow);
    setHeading('researchHeading', v.researchHeadingMain, v.researchHeadingAccent);
    setText('researchCopy', v.researchCopy);
    setText('approachEyebrow', v.approachEyebrow);
    setHeading('approachHeading', v.approachHeadingMain, v.approachHeadingAccent);
    setText('approachCopy', v.approachCopy);
    setText('visionEyebrow', v.visionEyebrow);
    setHeading('visionHeading', v.visionHeadingMain, v.visionHeadingAccent);
    setText('visionCopyOne', v.visionCopyOne);
    setText('visionCopyTwo', v.visionCopyTwo);
    setText('closingEyebrow', v.closingEyebrow);
    setHeading('closingHeading', v.closingHeadingMain, v.closingHeadingAccent);
    setText('closingCopy', v.closingCopy);
    setText('closingPrimaryLabel', v.closingPrimaryLabel);
    setHref('closingPrimary', v.closingPrimaryUrl, 'https://cyberalfa.netlify.app/');
    setText('closingSecondaryLabel', v.closingSecondaryLabel);
    setHref('closingSecondary', v.closingSecondaryUrl, '#top');
    setText('footerBrand', v.footerBrand);
    setText('footerDescriptor', v.footerDescriptor);
    setText('footerMeaning', v.footerMeaning);
    setText('footerLink', v.footerLinkLabel);
    setHref('footerLink', v.footerLinkUrl, 'https://cyberalfa.netlify.app/');
    renderNav(content.alfaVisionNavLinks);
    renderMeta(content.alfaVisionHeroMeta);
    renderLetters(content.alfaVisionLetters);
    renderPrinciples(content.alfaVisionPrinciples);
    renderDomains(content.alfaVisionDomains);
    renderSteps(content.alfaVisionSteps);
    renderVisionFoot(content.alfaVisionVisionFoot);
    activeContent = content;
    applyThemeColors(content.design);
  }

  // Theme preference matches the homepage key; CMS profiles are applied on each change.
  function initThemeToggle() {
    const root = document.documentElement;
    const button = $('#cyber-theme-toggle');
    if (!button) return;
    const label = $('.theme-toggle-label', button);
    const icon = $('.theme-toggle-icon', button);
    let current = root.dataset.siteTheme === 'light' ? 'light' : 'dark';
    function apply(theme, persist = true) {
      current = theme === 'light' ? 'light' : 'dark';
      root.dataset.siteTheme = current;
      root.style.colorScheme = current;
      if (label) label.textContent = current === 'dark' ? 'Light mode' : 'Dark mode';
      if (icon) icon.textContent = current === 'dark' ? '☀' : '☾';
      button.setAttribute('aria-label', current === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      button.setAttribute('aria-pressed', current === 'light' ? 'true' : 'false');
      if (persist) { try { localStorage.setItem(THEME_KEY, current); } catch (_) {} }
      if (activeContent) applyThemeColors(activeContent.design);
      document.dispatchEvent(new CustomEvent('cyberalfa:themechange', { detail: { theme: current } }));
    }
    button.addEventListener('click', () => apply(current === 'dark' ? 'light' : 'dark'));
    window.addEventListener('storage', event => {
      if (event.key === THEME_KEY && (event.newValue === 'light' || event.newValue === 'dark')) apply(event.newValue, false);
    });
    apply(current, false);
  }

  window.addEventListener('message', event => {
    if (event.origin !== CMS_PREVIEW_ORIGIN || event.source !== window.parent) return;
    if (event.data?.type === 'CYBERALFA_CMS_PREVIEW' && event.data.content) {
      previewContent = event.data.content;
      applyVision(previewContent);
    }
  });

  initThemeToggle();
  document.addEventListener('cyberalfa:themechange', () => { if (activeContent) applyThemeColors(activeContent.design); });

  (async () => {
    try {
      const [{ initializeApp, getApps }, { getFirestore, doc, getDoc }] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')
      ]);
      const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
      const db = getFirestore(app);
      const snapshot = await getDoc(doc(db, ...PUBLISHED_PATH));
      if (previewContent) applyVision(previewContent);
      else if (snapshot.exists()) applyVision(snapshot.data().content || {});
      else console.info('ALFA Vision: no published CMS content yet; using the built-in page content.');
    } catch (error) {
      console.warn('ALFA Vision CMS could not load; built-in page content remains available.', error);
    }
  })();
})();
