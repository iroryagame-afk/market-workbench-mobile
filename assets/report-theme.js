/* Shared visual enhancements only: report mastheads and animated theme controls. */
(function () {
  if (window.__reportThemeInstalled) return;
  window.__reportThemeInstalled = true;

  var pageNames = {
    'index': 'DAILY RESEARCH',
    'themes': 'SECTOR INTELLIGENCE',
    'picks': 'STRATEGY SELECTION',
    'extended': 'OVERNIGHT DESK',
    'paper': 'PAPER REVIEW',
    'news': 'GLOBAL NEWSWIRE',
    'dragon': 'DRAGON LIST',
    'open': 'SIGNAL REVIEW'
  };

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncThemeControls() {
    var theme = currentTheme();
    var nextLabel = theme === 'dark' ? '浅色' : '深色';
    document.querySelectorAll('.theme-toggle').forEach(function (button) {
      button.setAttribute('aria-label', '切换' + nextLabel + '模式');
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      var label = button.querySelector('.theme-toggle-label');
      if (label) label.textContent = nextLabel;
    });
    var meta = document.getElementById('metaThemeColor');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B0F13' : '#F1F0EB');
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
  }

  function enhanceMasthead() {
    document.body.classList.add('report-theme');
    var header = document.querySelector('main.page-wrap .page-header');
    if (!header || !header.querySelector('h1')) return;
    header.classList.add('report-hero');
    var isAShare = /\/a\//.test(window.location.pathname);
    header.setAttribute('data-market-mark', isAShare ? 'A' : 'US');
    if (header.querySelector('.page-eyebrow')) return;
    var file = window.location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
    var eyebrow = document.createElement('div');
    eyebrow.className = 'page-eyebrow';
    eyebrow.setAttribute('aria-hidden', 'true');
    var market = document.createElement('span');
    market.textContent = isAShare ? 'A SHARE' : 'US MARKET';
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
    syncThemeControls();
  };

  enhanceMasthead();
  installThemeControls();

  var initial = currentTheme();
  try {
    var saved = localStorage.getItem('mw_theme_v2');
    var query = new URLSearchParams(window.location.search).get('theme');
    if (query === 'light' || query === 'dark') initial = query;
    else if (saved === 'light' || saved === 'dark') initial = saved;
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) initial = 'dark';
  } catch (e) {}
  window.setTheme(initial);
})();
