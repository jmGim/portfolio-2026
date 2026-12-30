/* 모든 페이지 공용: 언어·테마 상태, 스크롤 위치 유지, 모달 동작
   <head>에서 가장 먼저 불러와 첫 화면이 다른 테마/언어로 번쩍이지 않게 합니다. */
(function () {
  var rootElement = document.documentElement;
  var LANGUAGE_KEY = 'portfolio-lang';
  var THEME_KEY = 'portfolio-theme';
  var changeListeners = [];

  function readSetting(key) { try { return localStorage.getItem(key); } catch (err) { return null; } }
  function writeSetting(key, value) { try { localStorage.setItem(key, value); } catch (err) { /* 저장 불가 환경에서는 현재 화면에만 적용 */ } }
  function normalizeLanguage(language) { return language === 'en' ? 'en' : 'ko'; }

  /* ?lang=en 링크로 들어오면 저장하고 주소에서는 제거 (이후 전환과 충돌 방지) */
  var pageUrl = new URL(location.href);
  var requestedLanguage = pageUrl.searchParams.get('lang');
  if (requestedLanguage === 'ko' || requestedLanguage === 'en') writeSetting(LANGUAGE_KEY, requestedLanguage);
  if (requestedLanguage !== null) {
    pageUrl.searchParams.delete('lang');
    try { history.replaceState(history.state, '', pageUrl); } catch (err) { /* file:// */ }
  }

  var systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  function resolveTheme() { return readSetting(THEME_KEY) || (systemDarkQuery.matches ? 'dark' : 'light'); }

  var currentLanguage = normalizeLanguage(requestedLanguage || readSetting(LANGUAGE_KEY));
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
    applyRootAttributes();
    changeListeners.forEach(function (listener) { listener(currentLanguage, currentTheme); });
  }
  function setLanguage(language) {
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
    if (window.scrollY < 80) { updateContent(); return; }
    var candidates = Array.prototype.slice.call(document.querySelectorAll(selector));
    var anchorIndex = candidates.findIndex(function (element) { return element.getBoundingClientRect().bottom > 130; });
    var topBefore = anchorIndex < 0 ? 0 : candidates[anchorIndex].getBoundingClientRect().top;
    updateContent();
    var anchorElement = document.querySelectorAll(selector)[anchorIndex];
    if (anchorElement) window.scrollBy({ top: anchorElement.getBoundingClientRect().top - topBefore, behavior: 'instant' });
  }

  /* 모달: 배경 스크롤 잠금(스크롤바 폭 보정), 포커스 이동·복귀, Tab 순환 */
  var dialogOpener = null;
  function openDialog(overlayElement) {
    if (overlayElement.classList.contains('active')) return;
    dialogOpener = document.activeElement;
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
    if (dialogOpener && dialogOpener.isConnected) dialogOpener.focus({ preventScroll: true });
    dialogOpener = null;
  }
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab') return;
    var activeOverlay = document.querySelector('.modal-overlay.active');
    if (!activeOverlay) return;
    var focusable = activeOverlay.querySelectorAll('button, a[href], [tabindex="0"]');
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

  window.Site = {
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
