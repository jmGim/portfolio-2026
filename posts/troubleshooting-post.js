/* 글 상단 탭: 현재 섹션 표시 + 클릭 이동 */
(function () {
  const sections = [...document.querySelectorAll('.section[id]')];
  const tabContainer = document.querySelector('.tab-nav');
  const tabLinks = [...document.querySelectorAll('.tab-nav a')];
  if (!sections.length || !tabContainer) return;

  let activeSectionId = null;
  let isJumping = false;        // 탭 클릭으로 이동하는 동안 중간 탭들이 번쩍이지 않게 함
  let jumpTimer = 0;
  let isFrameRequested = false;

  function activateTab(sectionId) {
    if (sectionId === activeSectionId) return;
    activeSectionId = sectionId;
    tabLinks.forEach((link) => {
      const isActive = link.dataset.section === sectionId;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
        // 좁은 화면에서 현재 탭이 가려지지 않도록 가로로만 이동
        const centeredLeft = tabContainer.scrollLeft + link.getBoundingClientRect().left - tabContainer.getBoundingClientRect().left - (tabContainer.clientWidth - link.offsetWidth) / 2;
        tabContainer.scrollTo({ left: centeredLeft, behavior: 'instant' });
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateActiveSection() {
    isFrameRequested = false;
    if (isJumping) return;
    const isAtBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let currentSection = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= 170) currentSection = section;
    });
    activateTab(isAtBottom ? sections[sections.length - 1].id : currentSection.id);
  }

  function finishJumpSoon(delay) {
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(() => { isJumping = false; updateActiveSection(); }, delay);
  }

  tabLinks.forEach((link) => link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    isJumping = true;
    activateTab(link.dataset.section);
    finishJumpSoon(400);
  }));

  document.addEventListener('scroll', () => {
    if (isJumping) { finishJumpSoon(150); return; }
    if (isFrameRequested) return;
    isFrameRequested = true;
    requestAnimationFrame(updateActiveSection);
  }, { passive: true });
  function refreshNavigation() {
    activeSectionId = null;
    updateActiveSection();
  }
  window.addEventListener('resize', refreshNavigation);
  Site.onChange(() => requestAnimationFrame(refreshNavigation));
  document.fonts.ready.then(refreshNavigation);
  updateActiveSection();
})();
