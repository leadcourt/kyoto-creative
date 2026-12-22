/** Start decorative project loops near the viewport, preserving their source/crop. */
export function installMediaScheduling() {
  const videoSources = [
    { selector: 'a[href="/work/johnruggieri"] video', src: '/videos/john.mp4' },
    { selector: 'a[href="/work/seven-gate-holdings"] video', src: '/videos/seven-gates.mp4' },
    { selector: 'a[href="/work/green-square-infra"] video', src: '/videos/green-square-infra.mp4' },
    { selector: 'a[href="/work/leadcourt"] video', src: '/videos/leadcourt.mp4' },
    { selector: 'a[href="/work/interactfinancial.ca"] video', src: '/videos/interact-financial.mp4' },
    { selector: 'a[href="/work/hr-training-partners"] video', src: '/videos/hr-training-partners.mp4' },
  ];

  function ensureSources() {
    for (const { selector, src } of videoSources) {
      const videos = document.querySelectorAll(selector);
      for (const video of videos) {
        if (video.getAttribute('src') !== src || !video.classList.contains('ProjectCard_video__AheFz')) {
          if (video.getAttribute('src') !== src) video.src = src;
          video.muted = true;
          video.defaultMuted = true;
          video.loop = true;
          video.playsInline = true;
          video.classList.add('ProjectCard_video__AheFz');
          video.style.objectFit = 'cover';
          video.style.opacity = '1';
          video.style.visibility = 'visible';
          video.style.display = 'block';
          video.play().catch(() => {});
        }
      }
    }
  }

  const observed = new Set();
  const nearby = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const { target: video, isIntersecting } of entries) {
      if (isIntersecting) {
        ensureSources();
        nearby.add(video);
        if (!document.hidden) video.play().catch(() => {});
      } else {
        nearby.delete(video);
        video.pause();
      }
    }
  }, { rootMargin: '100px 0px' });

  function discover() {
    ensureSources();
    const hrYear = document.querySelector('a[href="/work/hr-training-partners"] .ProjectCard_projectText__o770X p');
    if (hrYear && hrYear.textContent.trim() === '2025') hrYear.textContent = '2026';
    for (const video of document.querySelectorAll('video')) {
      if (observed.has(video)) continue;
      observed.add(video);
      observer.observe(video);
      if (video.parentElement && video.getBoundingClientRect().top < window.innerHeight) {
        video.play().catch(() => {});
      }
    }
    for (const video of observed) {
      if (!video.isConnected) { observed.delete(video); nearby.delete(video); observer.unobserve(video); }
    }
  }

  document.addEventListener('visibilitychange', () => {
    for (const video of nearby) {
      if (document.hidden) video.pause();
      else video.play().catch(() => {});
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', discover);
  } else {
    discover();
  }

  new MutationObserver(discover).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'class'] });
  setTimeout(discover, 100);
  setTimeout(discover, 500);
  setTimeout(discover, 1000);
}
