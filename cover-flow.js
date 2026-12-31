// 포스터 넘기기. emodern의 CoverFlow를 일반 자바스크립트로 옮긴 것
(() => {
  const flow = document.querySelector('.cover-flow');
  const stage = flow.querySelector('.cover-stage');
  const covers = [...stage.children];
  const now = document.getElementById('now');
  const play = document.getElementById('play');
  const count = covers.length;
  const half = Math.floor(count / 2);
  const STEP_MS = 2000;
  let center = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, hovered = false, focused = false, timer = 0;
  const offsetOf = (i, c) => ((i - c + half + count) % count) - half;

  const schedule = () => {
    clearTimeout(timer);
    const held = hovered || focused;
    now.setAttribute('aria-live', playing && !held ? 'off' : 'polite');
    if (playing && !held) timer = setTimeout(() => show(center + 1), STEP_MS);
  };
  const show = (target) => {
    const before = center;
    center = (target + count) % count;
    covers.forEach((cover, i) => {
      const offset = offsetOf(i, center), distance = Math.abs(offset), link = cover.firstElementChild;
      cover.toggleAttribute('data-wrapping', Math.abs(offset - offsetOf(i, before)) > half);
      cover.toggleAttribute('data-far', distance > 2);
      cover.toggleAttribute('data-out', distance * 2 === count); // 작업이 짝수면 맨 뒤 한 장은 숨겨 좌우를 맞춤
      cover.setAttribute('aria-hidden', offset !== 0);
      cover.style.setProperty('--offset', offset);
      cover.style.setProperty('--side', Math.sign(offset));
      cover.style.zIndex = count - distance;
      if (offset) link.tabIndex = -1; else link.removeAttribute('tabindex');
    });
    now.children[0].textContent = covers[center].dataset.title;
    now.children[1].textContent = covers[center].dataset.repo;
    now.children[2].textContent = covers[center].dataset.lead;
    schedule();
  };
  const setPlaying = (value) => {
    playing = value;
    play.setAttribute('aria-label', playing ? '자동 넘김 멈추기' : '자동 넘김 시작');
    play.querySelector('path').setAttribute('d', playing ? 'M9 6v12M15 6v12' : 'M8 5l11 7-11 7z');
    schedule();
  };

  document.getElementById('prev').onclick = () => show(center - 1);
  document.getElementById('next').onclick = () => show(center + 1);
  play.onclick = () => setPlaying(!playing);
  // 어느 포스터를 눌러도 그 작업의 페이지로 이동. 손가락으로 넘기는 중에는 열지 않음
  let swiped = false;
  stage.addEventListener('click', (event) => { if (swiped) event.preventDefault(); });
  flow.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = true; schedule(); } });
  flow.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hovered = false; schedule(); } });
  flow.addEventListener('focusin', (e) => { focused = e.target.matches(':focus-visible'); schedule(); });
  flow.addEventListener('focusout', () => { focused = false; schedule(); });
  let startX = null;
  stage.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; swiped = false; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    const moved = e.changedTouches[0].clientX - startX;
    if (Math.abs(moved) >= 40) { swiped = true; show(center + (moved > 0 ? -1 : 1)); setTimeout(() => { swiped = false; }, 400); }
  });
  setPlaying(playing);
})();
