/* 모든 페이지 공용: 언어·테마 상태, 스크롤 위치 유지, 모달 동작
   <head>에서 가장 먼저 불러와 첫 화면이 다른 테마/언어로 번쩍이지 않게 합니다. */
(function () {
  var rootElement = document.documentElement;
  var LANGUAGE_KEY = 'portfolio-lang';
  var THEME_KEY = 'portfolio-theme';
  var changeListeners = [];

  var storageBlocked = false;
  function readSetting(key) { try { return localStorage.getItem(key); } catch (err) { storageBlocked = true; return null; } }
  function writeSetting(key, value) { try { localStorage.setItem(key, value); } catch (err) { storageBlocked = true; } }
  function normalizeLanguage(language) { return language === 'en' ? 'en' : 'ko'; }

  /* ?lang=en 링크로 들어오면 저장하고 주소에서는 제거 (이후 전환과 충돌 방지) */
  var pageUrl = new URL(location.href);
  var requestedLanguage = pageUrl.searchParams.get('lang');
  if (requestedLanguage === 'ko' || requestedLanguage === 'en') writeSetting(LANGUAGE_KEY, requestedLanguage);
  if (requestedLanguage !== null) {
    pageUrl.searchParams.delete('lang');
    try { history.replaceState(history.state, '', pageUrl); } catch (err) { /* file:// */ }
  }

  // Local copies can use separate storage for each file. Carry language across links there.
  function updateLanguageLinks() {
    if (location.protocol !== 'file:' && !storageBlocked) return;
    document.querySelectorAll('a[href]').forEach(function (link) {
      var target = new URL(link.href);
      if (target.origin !== location.origin || target.protocol !== location.protocol ||
          target.pathname === location.pathname || !target.pathname.endsWith('.html')) return;
      target.searchParams.set('lang', currentLanguage);
      link.href = target.href;
    });
  }
  document.addEventListener('DOMContentLoaded', updateLanguageLinks);
  var systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  function resolveTheme() { return readSetting(THEME_KEY) || (systemDarkQuery.matches ? 'dark' : 'light'); }

  var currentLanguage = normalizeLanguage(/^(ko|en)$/.test(requestedLanguage) ? requestedLanguage : readSetting(LANGUAGE_KEY));
  var currentTheme = resolveTheme();

  function applyRootAttributes() {
    rootElement.lang = currentLanguage;
    rootElement.setAttribute('data-theme', currentTheme);
  }
  applyRootAttributes();
  if (currentLanguage === 'en') {
    rootElement.classList.add('language-pending');
    document.addEventListener('DOMContentLoaded', function () { rootElement.classList.remove('language-pending'); });
  }

  function notifyChange() {
    changeListeners.forEach(function (listener) { listener(currentLanguage, currentTheme); });
    applyRootAttributes();
    updateLanguageLinks();
  }
  function setLanguage(language) {
    if (currentLanguage === normalizeLanguage(language)) return;
    currentLanguage = normalizeLanguage(language);
    writeSetting(LANGUAGE_KEY, currentLanguage);
    notifyChange();
  }
  function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    writeSetting(THEME_KEY, currentTheme);
    notifyChange();
  }

  /* 다른 탭에서 바꿨거나, 뒤로가기로 이전 화면이 복원된 경우에도 같은 설정을 유지 */
  function syncFromStorage() {
    var storedLanguage = normalizeLanguage(readSetting(LANGUAGE_KEY) || currentLanguage);
    var storedTheme = resolveTheme();
    if (storedLanguage === currentLanguage && storedTheme === currentTheme) return;
    currentLanguage = storedLanguage;
    currentTheme = storedTheme;
    notifyChange();
  }
  window.addEventListener('storage', syncFromStorage);
  window.addEventListener('pageshow', function (event) { if (event.persisted) syncFromStorage(); });
  systemDarkQuery.addEventListener('change', syncFromStorage);

  /* 코드 블록 안의 한국어 주석 치환 */
  var sortedCommentKeys = null;
  function translateCode(codeText) {
    if (currentLanguage !== 'en' || !/[가-힣]/.test(codeText)) return codeText;
    var comments = window.CODE_COMMENTS_EN || {};
    sortedCommentKeys = sortedCommentKeys || Object.keys(comments).sort(function (a, b) { return b.length - a.length; });
    return sortedCommentKeys.reduce(function (text, key) { return text.split(key).join(comments[key]); }, codeText);
  }

  /* 언어를 바꾸면 글 길이가 달라지므로, 읽던 문단을 같은 높이에 붙잡아 둡니다. */
  function keepReadingPosition(selector, updateContent) {
    var pane = document.querySelector('.modal-overlay.active .modal-body');
    var scope = pane || document;
    var query = pane ? 'h2, h3, p, li, pre, tr, .img-wrap' : selector;
    var before = pane ? pane.scrollTop : window.scrollY;
    if (before < (pane ? 2 : 80)) { updateContent(); return; }
    var edge = pane ? pane.getBoundingClientRect().top + 8 : 126;
    var blocks = Array.from(scope.querySelectorAll(query));
    var index = blocks.findIndex(function (node) {
      var rect = node.getBoundingClientRect();
      return rect.height > 0 && rect.bottom > edge;
    });
    var offset = index < 0 ? 0 : blocks[index].getBoundingClientRect().top - edge;
    updateContent();
    applyRootAttributes();
    var anchor = scope.querySelectorAll(query)[index];
    if (!anchor) return;
    var delta = anchor.getBoundingClientRect().top - (pane ? pane.getBoundingClientRect().top + 8 : edge) - offset;
    if (pane) pane.scrollTop += delta;
    else window.scrollBy({ top: delta, behavior: 'instant' });
  }

  // Stop a native smooth anchor jump on the first manual scrolling input.
  var jumping = false;
  var endTimer;
  function finishJump() { jumping = false; clearTimeout(endTimer); }
  function armEndTimer() {
    if (!jumping) return;
    clearTimeout(endTimer);
    endTimer = setTimeout(finishJump, 220);
  }
  function interruptJump() {
    if (!jumping) return;
    finishJump();
    window.scrollTo({ left: window.scrollX, top: window.scrollY, behavior: 'instant' });
  }
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!event.target.closest('a[href^="#"]')) return;
    jumping = true;
    armEndTimer();
  });
  window.addEventListener('scroll', armEndTimer, { passive: true });
  document.addEventListener('scrollend', finishJump);
  window.addEventListener('wheel', interruptJump, { passive: true });
  window.addEventListener('touchstart', interruptJump, { passive: true });
  document.addEventListener('keydown', function (event) {
    if (['Escape','PageUp','PageDown','ArrowDown','ArrowUp','Home','End',' '].includes(event.key)) interruptJump();
  });

  /* 모달: 배경 스크롤 잠금(스크롤바 폭 보정), 포커스 이동·복귀, Tab 순환 */
  var dialogOpener = null;
  function openDialog(overlayElement) {
    if (overlayElement.classList.contains('active')) return;
    updateLanguageLinks();
    dialogOpener = document.activeElement;
    // A language change can rebuild the list while its dialog is open.
    var opener = dialogOpener && dialogOpener.closest ? dialogOpener.closest('[data-modal-post]') : null;
    if (opener) overlayElement.dataset.opener = opener.dataset.modalPost;
    overlayElement.inert = false;
    rootElement.style.setProperty('--scrollbar-gap', (window.innerWidth - rootElement.clientWidth) + 'px');
    rootElement.classList.add('dialog-open');
    overlayElement.classList.add('active');
    var closeButton = overlayElement.querySelector('.modal-close');
    if (closeButton) closeButton.focus({ preventScroll: true });
  }
  function closeDialog(overlayElement) {
    if (!overlayElement.classList.contains('active')) return;
    overlayElement.classList.remove('active');
    rootElement.classList.remove('dialog-open');
    overlayElement.inert = true;
    if (dialogOpener && !dialogOpener.isConnected && overlayElement.dataset.opener) {
      dialogOpener = document.querySelector('[data-modal-post="' + overlayElement.dataset.opener + '"]');
    }
    delete overlayElement.dataset.opener;
    if (dialogOpener && dialogOpener.isConnected) dialogOpener.focus({ preventScroll: true });
    dialogOpener = null;
  }
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab') return;
    var activeOverlay = document.querySelector('.modal-overlay.active');
    if (!activeOverlay) return;
    var focusable = Array.from(activeOverlay.querySelectorAll('button, a[href], [tabindex="0"]')).filter(function (el) { return el.getClientRects().length > 0; });
    var first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  /* 블로그·글 페이지 상단의 테마 / KO·EN 버튼 */
  function mountControls(container) {
    var controls = document.createElement('div');
    controls.className = 'site-controls';
    controls.innerHTML = '<button type="button" class="theme-switch"></button>' +
      '<div class="lang-switch" role="group"><button type="button" data-lang="ko">KO</button><button type="button" data-lang="en">EN</button></div>';
    container.appendChild(controls);
    var themeButton = controls.querySelector('.theme-switch');
    var languageGroup = controls.querySelector('.lang-switch');
    function refreshControls() {
      var isEnglish = currentLanguage === 'en';
      themeButton.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
      themeButton.setAttribute('aria-label', isEnglish ? 'Toggle theme' : '테마 전환');
      languageGroup.setAttribute('aria-label', isEnglish ? 'Language' : '언어');
      languageGroup.querySelectorAll('button').forEach(function (button) {
        var isActive = button.dataset.lang === currentLanguage;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
      });
    }
    themeButton.addEventListener('click', toggleTheme);
    languageGroup.addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (button && button.dataset.lang !== currentLanguage) setLanguage(button.dataset.lang);
    });
    changeListeners.push(refreshControls);
    refreshControls();
  }

  // Keep the control outside the translated title and the scrolling article.
  function mountDialogLanguage(header) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'dialog-lang';
    function refresh() {
      button.textContent = currentLanguage === 'en' ? 'KO' : 'EN';
      button.setAttribute('aria-label', currentLanguage === 'en' ? 'Read in Korean' : '영어로 읽기');
    }
    button.addEventListener('click', function () { setLanguage(currentLanguage === 'en' ? 'ko' : 'en'); });
    header.insertBefore(button, header.querySelector('.modal-close'));
    changeListeners.push(refresh);
    refresh();
  }

  window.Site = {
    updateLanguageLinks: updateLanguageLinks,
    mountDialogLanguage: mountDialogLanguage,
    getLanguage: function () { return currentLanguage; },
    getTheme: function () { return currentTheme; },
    setLanguage: setLanguage,
    toggleTheme: toggleTheme,
    onChange: function (listener) { changeListeners.push(listener); },
    translateCode: translateCode,
    keepReadingPosition: keepReadingPosition,
    openDialog: openDialog,
    closeDialog: closeDialog,
    mountControls: mountControls
  };
})();
