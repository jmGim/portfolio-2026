/* ==============================================
   posts/*.html 의 KO / EN 전환
   - 본문 번역: posts-en.js  (POSTS_EN[파일명][정규화한 한국어] = 영문 innerHTML)
   - 요소에 data-ko / data-en 이 있으면 그 값을 우선 사용
   - 코드 주석: ../code-comments-en.js, 언어 상태: ../site-common.js
   - 아래 선택자 목록은 posts-en.js 를 만들 때 쓴 추출기와 같아야 합니다.
=============================================== */
(function () {
  var TEXT_SELECTOR = 'h1,h2,h3,h4,p,li,dt,dd,th,td,figcaption,.code-header>span,.meta-row>span,.tag,.badge,.kicker,.timing-row>span';
  var ATTRIBUTE_NAMES = ['alt', 'aria-label'];
  var KOREAN = /[가-힣]/;
  var normalize = function (text) { return text.replace(/\s+/g, ' ').trim(); };
  var pageName = location.pathname.split('/').pop();
  if (!/\.html$/.test(pageName)) pageName += '.html';
  var dictionary = (window.POSTS_EN || {})[pageName] || {};
  var attributeDictionary = (window.POSTS_EN || {})._attributes || {};
  var textUnits = [];
  var attributeUnits = [];
  var codeUnits = [];

  document.querySelectorAll('[data-ko][data-en]').forEach(function (element) {
    textUnits.push({ element: element, ko: element.getAttribute('data-ko'), en: element.getAttribute('data-en') });
  });

  document.querySelectorAll(TEXT_SELECTOR + ',a').forEach(function (element) {
    if (element.closest('pre,script,style,[data-ko]')) return;
    if (element.matches('a') && element.parentElement.closest(TEXT_SELECTOR)) return;   // 문단 안의 링크는 문단과 함께 처리
    if (element.querySelector(TEXT_SELECTOR + ',[data-ko]')) return;                    // 가장 안쪽 블록만
    var key = normalize(element.textContent);
    if (KOREAN.test(key)) textUnits.push({ element: element, ko: element.innerHTML, en: dictionary[key] || dictionary['*' + key] });
  });

  document.querySelectorAll('[alt],[aria-label]').forEach(function (element) {
    ATTRIBUTE_NAMES.forEach(function (name) {
      var korean = element.getAttribute(name);
      if (korean && KOREAN.test(korean)) attributeUnits.push({ element: element, name: name, ko: korean, en: attributeDictionary[korean] });
    });
  });

  document.querySelectorAll('pre').forEach(function (element) {
    if (!element.children.length && KOREAN.test(element.textContent)) codeUnits.push({ element: element, ko: element.textContent });
  });

  var koreanTitle = document.title;
  var descriptionMeta = document.querySelector('meta[name="description"]');
  var koreanDescription = descriptionMeta ? descriptionMeta.getAttribute('content') : '';

  function applyLanguage() {
    var isEnglish = Site.getLanguage() === 'en';
    textUnits.forEach(function (unit) { unit.element.innerHTML = (isEnglish && unit.en) || unit.ko; });
    attributeUnits.forEach(function (unit) { unit.element.setAttribute(unit.name, (isEnglish && unit.en) || unit.ko); });
    codeUnits.forEach(function (unit) { unit.element.textContent = Site.translateCode(unit.ko); });
    document.title = (isEnglish && dictionary._title) || koreanTitle;
    if (descriptionMeta) descriptionMeta.setAttribute('content', (isEnglish && dictionary._desc) || koreanDescription);
  }

  Site.mountControls(document.querySelector('.topbar'));
  applyLanguage();

  var renderedLanguage = Site.getLanguage();
  Site.onChange(function (language) {
    if (language === renderedLanguage) return;
    renderedLanguage = language;
    Site.keepReadingPosition('.post-header, .section h2, .section h3, .section p, .section li, .section pre, .section tr, .section figure', applyLanguage);
  });
})();
