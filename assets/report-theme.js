/* Shared visual enhancements only: report mastheads and animated theme controls. */
(function () {
  if (window.__reportThemeInstalled) return;
  window.__reportThemeInstalled = true;

  var pageNames = {
    'index': 'DAILY RESEARCH',
    'overview': 'DAILY RESEARCH',
    'holdings': 'PORTFOLIO GUARD',
    'themes': 'SECTOR INTELLIGENCE',
    'picks': 'STRATEGY SELECTION',
    'extended': 'OVERNIGHT DESK',
    'paper': 'PAPER REVIEW',
    'news': 'GLOBAL NEWSWIRE',
    'dragon': 'DRAGON LIST',
    'open': 'SIGNAL REVIEW',
    'board': 'AGENT BOARD'
  };

  var isUS = /\/us(?:\/|$)/.test(window.location.pathname);
  var isLanding = !isUS && Boolean(document.getElementById('hubThemeBtn') || document.querySelector('main.main .hero'));
  var isAShare = !isUS && !isLanding;
  var hasHeroStyles = isAShare || isLanding;
  var heroStorageKey = isAShare ? 'mw_a_hero_style_v1' : (isLanding ? 'mw_home_hero_style_v1' : 'mw_hero_style_v1');

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function currentHeroStyle() {
    var style = document.documentElement.getAttribute('data-hero-style');
    if (style === 'a' || style === 'b' || style === 'c') return style;
    return hasHeroStyles ? 'c' : 'a';
  }

  function syncHeroControls() {
    var style = currentHeroStyle();
    document.querySelectorAll('[data-hero-style-select]').forEach(function (select) {
      select.value = style;
    });
  }

  window.setHeroStyle = function (style, updateUrl) {
    var fallback = hasHeroStyles ? 'c' : 'a';
    var next = (style === 'a' || style === 'b' || style === 'c') ? style : fallback;
    document.documentElement.setAttribute('data-hero-style', next);
    try { localStorage.setItem(heroStorageKey, next); } catch (e) {}
    syncHeroControls();
    syncThemeControls();
    if (updateUrl !== false) {
      addThemeTransition();
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('hero', next);
        url.searchParams.set('theme', currentTheme());
        window.history.replaceState(null, '', url.toString());
      } catch (e) {}
    }
  };

  function syncThemeControls() {
    var theme = currentTheme();
    var nextLabel = theme === 'dark' ? '浅色' : '深色';
    document.querySelectorAll('.theme-toggle').forEach(function (button) {
      button.setAttribute('aria-label', '切换' + nextLabel + '模式');
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      var label = button.querySelector('.theme-toggle-label');
      if (label) label.textContent = nextLabel;
    });
    var meta = document.getElementById('metaThemeColor') || document.getElementById('hubThemeColor');
    var lightColor = currentHeroStyle() === 'c' ? '#F1F4EE' : (currentHeroStyle() === 'b' ? '#EFF3F4' : '#F1F0EB');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B0F13' : lightColor);
  }

  function addThemeTransition() {
    var root = document.documentElement;
    root.classList.add('theme-transition');
    window.clearTimeout(window.__reportThemeTimer);
    window.__reportThemeTimer = window.setTimeout(function () {
      root.classList.remove('theme-transition');
    }, 380);
  }

  function themeButton() {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.innerHTML = '<span class="theme-track" aria-hidden="true">' +
      '<span class="theme-stars"><i></i><i></i><i></i></span>' +
      '<span class="theme-thumb">' +
      '<svg class="theme-icon theme-icon-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>' +
      '<svg class="theme-icon theme-icon-moon" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' +
      '</span></span><span class="theme-toggle-label">深色</span>';
    button.addEventListener('click', function () {
      addThemeTransition();
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      if (typeof window.setTheme === 'function') window.setTheme(next);
      syncThemeControls();
    });
    return button;
  }

  function installThemeControls() {
    document.querySelectorAll('.theme-seg').forEach(function (segment) {
      segment.classList.add('theme-seg-modern');
      segment.setAttribute('aria-label', '明暗主题切换');
      segment.replaceChildren(themeButton());
    });
    document.querySelectorAll('.mob-right').forEach(function (mobileRight) {
      if (mobileRight.querySelector('.theme-toggle')) return;
      var mobileTheme = document.createElement('span');
      mobileTheme.className = 'theme-seg theme-seg-modern theme-seg-mobile';
      mobileTheme.setAttribute('aria-label', '明暗主题切换');
      mobileTheme.appendChild(themeButton());
      var refresh = mobileRight.querySelector('.refresh-btn');
      mobileRight.insertBefore(mobileTheme, refresh || null);
    });
    if (isLanding) {
      var oldThemeButton = document.getElementById('hubThemeBtn');
      if (oldThemeButton) {
        var landingTheme = document.createElement('span');
        landingTheme.className = 'theme-seg theme-seg-modern theme-seg-mobile';
        landingTheme.setAttribute('aria-label', '明暗主题切换');
        landingTheme.appendChild(themeButton());
        oldThemeButton.replaceWith(landingTheme);
      }
    }
  }

  function heroSelect(mobile) {
    var label = document.createElement('label');
    label.className = mobile ? 'hero-style-mini hero-style-mini-mobile' : 'hero-style-mini';
    if (!mobile) {
      var caption = document.createElement('span');
      caption.textContent = '首屏风格';
      label.appendChild(caption);
    }
    var select = document.createElement('select');
    select.setAttribute('data-hero-style-select', '');
    select.setAttribute('aria-label', '选择页面风格');
    select.innerHTML = mobile
      ? '<option value="a">A 研究</option><option value="b">B 瓷白</option><option value="c">C 织纹</option>'
      : '<option value="a">A · 研究报告</option><option value="b">B · 瓷白轻科技</option><option value="c">C · 流光织纹</option>';
    select.value = currentHeroStyle();
    select.addEventListener('change', function () {
      window.setHeroStyle(select.value);
    });
    label.appendChild(select);
    return label;
  }

  function installHeroControls() {
    if (!hasHeroStyles) return;
    document.querySelectorAll('.side-foot').forEach(function (footer) {
      if (footer.querySelector('[data-hero-style-select]')) return;
      footer.insertBefore(heroSelect(false), footer.querySelector('.theme-seg') || null);
    });
    document.querySelectorAll('.mob-right').forEach(function (mobileRight) {
      if (mobileRight.querySelector('[data-hero-style-select]')) return;
      mobileRight.insertBefore(heroSelect(true), mobileRight.querySelector('.theme-seg') || null);
    });
    if (isLanding) {
      var topRight = document.querySelector('.top-right');
      if (topRight && !topRight.querySelector('[data-hero-style-select]')) {
        topRight.insertBefore(heroSelect(true), topRight.querySelector('.theme-seg') || null);
      }
    }
    syncHeroControls();
  }

  function enhanceMasthead() {
    document.body.classList.add('report-theme');
    if (isLanding) document.body.classList.add('report-landing');
    var header = document.querySelector('main.page-wrap .page-header') || document.querySelector('main.main .hero');
    if (!header || !header.querySelector('h1')) return;
    header.classList.add('page-header', 'report-hero');
    header.setAttribute('data-market-mark', isAShare ? 'A' : (isLanding ? 'M' : 'US'));
    var pointerFrame = 0;
    header.addEventListener('pointermove', function (event) {
      if (!hasHeroStyles || currentHeroStyle() !== 'c') return;
      if (pointerFrame) return;
      pointerFrame = window.requestAnimationFrame(function () {
        var rect = header.getBoundingClientRect();
        header.style.setProperty('--mx', ((event.clientX - rect.left) / rect.width * 100).toFixed(1) + '%');
        header.style.setProperty('--my', ((event.clientY - rect.top) / rect.height * 100).toFixed(1) + '%');
        pointerFrame = 0;
      });
    });
    if (header.querySelector('.page-eyebrow')) return;
    var file = window.location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
    var eyebrow = document.createElement('div');
    eyebrow.className = 'page-eyebrow';
    eyebrow.setAttribute('aria-hidden', 'true');
    var market = document.createElement('span');
    market.textContent = isAShare ? 'A SHARE' : (isLanding ? 'DUAL MARKET' : 'US MARKET');
    var section = document.createElement('span');
    section.textContent = pageNames[file] || 'RESEARCH NOTE';
    eyebrow.appendChild(market);
    eyebrow.appendChild(section);
    var titleGroup = header.querySelector('h1').parentElement;
    titleGroup.insertBefore(eyebrow, titleGroup.firstChild);
  }

  var originalSetTheme = window.setTheme;
  window.setTheme = function (theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    if (typeof originalSetTheme === 'function') originalSetTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('mw_theme_v2', next); } catch (e) {}
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.has('theme')) {
        url.searchParams.set('theme', next);
        window.history.replaceState(null, '', url.toString());
      }
    } catch (e) {}
    syncThemeControls();
  };

  enhanceMasthead();
  installThemeControls();
  installHeroControls();

  var initial = currentTheme();
  try {
    var saved = localStorage.getItem('mw_theme_v2');
    var query = new URLSearchParams(window.location.search).get('theme');
    if (query === 'light' || query === 'dark') initial = query;
    else if (saved === 'light' || saved === 'dark') initial = saved;
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) initial = 'dark';
  } catch (e) {}
  window.setTheme(initial);
  if (hasHeroStyles) window.setHeroStyle(currentHeroStyle(), false);
})();
