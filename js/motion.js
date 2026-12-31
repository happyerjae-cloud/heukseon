// Movements shared by every page (css/motion.css). All of it stands still for people who ask for less motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const main = document.querySelector('#main');

  // ---- section titles come out from behind a mask the first time they are reached ----
  let waiting = [...main.querySelectorAll('h1, h2')].filter((h) => !h.closest('.home-hero, .about-hero, .account, dialog'));
  waiting.forEach((heading) => {
    heading.removeAttribute('data-reveal'); // the story page's own fade would fight the mask
    heading.classList.add('title-mask');
  });
  function showTitles() {
    waiting = waiting.filter((heading) => {
      const { top, height } = heading.getBoundingClientRect();
      // a title is measured while still shifted down by its own height
      const shift = heading.classList.contains('title-mask') ? height : heading.classList.contains('rise-far') ? 120 : 0;
      // the large pieces of the visit page wait until they are further up, where the rise can be seen
      const line = heading.classList.contains('rise-far') ? .8 : heading.classList.contains('rise-left') ? .65 : .92;
      if (!height || top - shift > innerHeight * line) return true;
      heading.classList.add('is-shown');
      // once it has arrived, the part gets its own transitions back (card hover and the like)
      if (heading.classList.contains('rise')) {
        setTimeout(() => heading.classList.remove('rise'), 1100 + parseFloat(heading.style.getPropertyValue('--wait')) * 1000);
      }
      return false;
    });
  }

  // ---- the studio: the room fills the screen and lags behind the scroll ----
  const studio = document.querySelector('.visit-full');
  if (studio) {
    const stage = Object.assign(document.createElement('div'), { className: 'visit-stage' });
    stage.append(...studio.children);
    studio.append(stage);
    studio.classList.add('is-pinned');
  }
  function drift() {
    if (!studio) return;
    const frame = studio.getBoundingClientRect();
    if (frame.bottom < 0 || frame.top > innerHeight) return;
    // -1 as the room enters from below, 1 as it leaves above
    const passed = (innerHeight / 2 - (frame.top + frame.height / 2)) / ((innerHeight + frame.height) / 2);
    studio.style.setProperty('--drift', `${(passed * 150).toFixed(1)}px`);
  }

  // ---- the gallery wall: a pin light falls on the piece under the mouse ----
  const gallery = main.querySelector('#works');
  const display = gallery?.querySelector('.work-display');
  if (display && matchMedia('(hover: hover)').matches) {
    const shade = Object.assign(document.createElement('div'), { className: 'work-shade', ariaHidden: 'true' });
    const beam = Object.assign(document.createElement('div'), { className: 'work-beam', ariaHidden: 'true' });
    display.querySelector('img').after(shade, beam);
    const focus = (spot) => {
      const at = (name) => Number(spot.style.getPropertyValue(name));
      shade.style.setProperty('--fx', `${at('--x') + at('--w') / 2}%`);
      shade.style.setProperty('--fy', `${at('--y') + at('--h') / 2}%`);
      shade.style.setProperty('--fw', `${at('--w') * .85}%`);
      shade.style.setProperty('--fh', `${at('--h') * .85}%`);
      // the pin light stands over the middle of the piece and lands where the piece stands
      beam.style.setProperty('--cx', `${at('--x') + at('--w') / 2}%`);
      beam.style.setProperty('--base', `${at('--y') + at('--h')}%`);
      beam.style.setProperty('--wide', `${Math.max(at('--w') * 1.5, 17)}%`);
      display.classList.add('is-focus');
    };
    const rest = () => display.classList.remove('is-focus');
    display.querySelectorAll('.spot').forEach((spot) => {
      spot.addEventListener('pointerenter', () => focus(spot));
      spot.addEventListener('focus', () => focus(spot));
      spot.addEventListener('pointerleave', rest);
      spot.addEventListener('blur', rest);
    });
  }

  // ---- the story hero: the room lags behind the page, the words run a little ahead of it ----
  const hero = main.querySelector('#intro-story .about-hero');
  if (hero) {
    const title = hero.querySelector('.rise-lines');
    title.classList.add('is-waiting');
    waiting.push(title);
  }
  function depth() {
    // Safari (and every browser on iPhone) scrolls ahead of the script, so a picture moved by scroll shakes there
    if (!hero || /^Apple/.test(navigator.vendor)) return;
    const box = hero.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    // how far the hero has gone past its resting place under the menu (negative while it arrives)
    const gone = document.querySelector('.site-header').offsetHeight - box.top;
    hero.style.setProperty('--slow', `${(gone * .4).toFixed(1)}px`);
    hero.style.setProperty('--ahead', `${(Math.max(gone, 0) * -.18).toFixed(1)}px`);
  }

  // ---- pictures and words rise one after another (each page matches its own parts) ----
  {
    // [what, seconds before the first one, seconds between neighbours]
    [
      ['.about-name figure', 0, 0],
      ['.about-name .about-text > p', .3, .12],
      ['.about-values li', .15, .5],
      ['#classes .class-head > p, #classes .section-heading > p', .15, 0],
      ['#classes .pick-card', .25, .14],
      ['#classes .class-more', .7, 0],
      ['#works .section-heading > p', .15, 0],
      ['#works .work-screen', .3, 0],
      ['#visit .visit-copy > p', .2, 0],
      ['#visit .visit-way', .35, 0],
      ['#faq .faq-list > details', .1, .08],
      ['.about-start figure', 0, 0],
      ['.about-start .about-text > p', .3, .12],
      ['.about-works .about-text > p', .15, 0],
      ['.about-works figure', .3, 0],
      ['.about-works .about-more', .5, 0],
      ['.about-cta .about-button', .2, .18],
      ['.place-photo', 0, 0],
      ['.visit-page .section-heading > p', .2, 0],
      ['.place-map', .2, 0],
      ['.place-ask > details', .3, .1],
      ['.place-foot', .2, 0],
      ['.my-wrap > h1', 0, 0],
      ['#my-name', .12, 0],
      ['.booking-item', .2, .12],
      ['.booking-empty', .2, 0],
      ['.my-help > h2', .1, 0],
      ['.my-help > details', .15, .08],
      ['.my-help > .note', .2, 0],
      ['.my-wrap > details', .15, 0],
    ].forEach(([what, first, step]) => {
      main.querySelectorAll(what).forEach((part, i) => {
        // on a phone the three values are stacked and reached one by one, so none of them has a turn to wait for
        const stacked = what === '.about-values li' && matchMedia('(max-width: 800px)').matches;
        const wait = stacked ? 0 : first + step * Math.min(i, 5);
        part.closest('[data-reveal]')?.removeAttribute('data-reveal'); // the page's own fade would double up
        part.style.setProperty('--wait', `${wait}s`);
        part.classList.add('rise');
        waiting.push(part);
      });
    });
    main.querySelector('.about-name h2, .about-start h2')?.style.setProperty('transition-delay', '.15s');
    // the name story's picture comes in from the left instead, late enough to be seen
    main.querySelector('.about-name figure')?.classList.add('rise-left');
  }

  // ---- the studio goes through a day: dawn, noon, sunset and evening fade into one another ----
  if (studio) {
    const hours = Object.assign(document.createElement('div'), { className: 'studio-hours', ariaHidden: 'true' });
    const frames = [1, 2, 3, 4].map(() => document.createElement('span'));
    hours.append(...frames);
    studio.querySelector('.visit-stage').prepend(hours);
    let now = 0;
    let clock = 0;
    const show = (next) => {
      now = next;
      frames.forEach((frame, i) => frame.classList.toggle('is-on', i <= now));
      studio.dataset.hour = now + 1;
    };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    show(still ? 1 : 0);
    // the pictures are fetched only once the section is near
    new IntersectionObserver((entries, watch) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      frames.forEach((frame, i) => { frame.style.backgroundImage = `url("img/web/studio-hour-${i + 1}.jpg")`; });
      watch.disconnect();
    }, { rootMargin: '100%' }).observe(studio);
    // the day starts over from dawn each time the room comes into view
    if (!still) new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !clock) clock = setInterval(() => show((now + 1) % 4), 3000);
      if (!entry.isIntersecting) { clearInterval(clock); clock = 0; show(0); }
    }, { threshold: .3 }).observe(studio);
  }

  // ---- the small one-line pot under the questions title draws itself once it is in view ----
  const doodle = main.querySelector('.faq-line');
  if (doodle) {
    doodle.classList.add('is-waiting');
    new IntersectionObserver((entries, watch) => {
      if (!entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.bottom < 0)) return;
      doodle.classList.add('is-shown');
      watch.disconnect();
    }, { threshold: .8 }).observe(doodle);
  }

  // ---- works page: each piece comes up from below once the scroll has brought it well into view ----
  const pieces = main.querySelectorAll('.work-gallery > .work-crop');
  if (pieces.length) {
    let free = 0; // when the next piece may set off, so that no two move together
    const arrivals = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting || entry.boundingClientRect.bottom < 0)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach(({ target }) => {
          const now = performance.now();
          const start = Math.min(Math.max(now, free), now + 900);
          free = start + 220;
          const wait = (start - now) / 1000;
          arrivals.unobserve(target);
          target.style.setProperty('--wait', `${wait}s`);
          target.classList.add('is-shown');
          setTimeout(() => target.classList.remove('rise', 'is-shown'), 1100 + wait * 1000);
        });
    }, { rootMargin: '0px 0px -12% 0px' });
    pieces.forEach((piece) => { piece.classList.add('rise'); arrivals.observe(piece); });
  }

  // ---- how the piece is made: the frame holds still, the picture moves inside it ----
  const story = main.querySelector('#story');
  const frame = story?.querySelector('.process-frame');
  const tabList = story?.querySelector('.process-tabs');
  const tabs = tabList ? [...tabList.querySelectorAll('[role="tab"]')] : [];
  let scrolledStep = 0;
  const headerHeight = () => document.querySelector('.site-header').offsetHeight;

  // On wide screens the section is held while the scroll walks through the stages, then lets go.
  // The wheel itself is never taken over.
  const wide = matchMedia('(min-width: 801px) and (hover: hover)');
  let stride = 0; // scroll distance of one stage; 0 while the section is not held
  if (frame) {
    const stage = Object.assign(document.createElement('div'), { className: 'story-stage' });
    stage.append(...story.children);
    story.append(stage);
    const stops = tabs.map((_, i) => {
      const stop = Object.assign(document.createElement('span'), { className: 'story-stop', ariaHidden: 'true' });
      stop.style.setProperty('--i', i);
      story.append(stop);
      return stop;
    });
    const hold = () => {
      story.classList.toggle('is-held', wide.matches);
      // a window too low for the whole section is left to scroll freely
      if (wide.matches && stage.scrollHeight > stage.clientHeight + 1) story.classList.remove('is-held');
      stride = story.classList.contains('is-held') ? stops[1].offsetTop - stops[0].offsetTop : 0;
    };
    addEventListener('resize', () => { hold(); queue(); });
    addEventListener('load', () => { hold(); queue(); });
    hold();

    // a stage chosen by hand moves the page to that stage's stopping point, so the two never disagree
    const follow = () => {
      if (!stride) return;
      const chosen = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
      scrolledStep = chosen;
      scrollTo({ top: story.getBoundingClientRect().top + scrollY - headerHeight() + chosen * stride, behavior: 'instant' });
    };
    tabList.addEventListener('click', (event) => { if (event.isTrusted) follow(); });
    tabList.addEventListener('keydown', (event) => { if (/^(Arrow|Home|End)/.test(event.key)) follow(); });
  }

  function process() {
    if (!frame) return;
    const box = frame.getBoundingClientRect();
    if (box.bottom > 0 && box.top < innerHeight) {
      const passed = (innerHeight / 2 - (box.top + box.height / 2)) / ((innerHeight + box.height) / 2);
      frame.style.setProperty('--inner', `${(passed * 5).toFixed(2)}%`);
    }
    const scrolled = headerHeight() - story.getBoundingClientRect().top;
    let step;
    if (stride) {
      step = Math.round(scrolled / stride);
    } else {
      // not held (phones, low windows): the stages follow the photograph up the window
      const start = Math.min(headerHeight() + box.top - story.getBoundingClientRect().top, innerHeight * .45);
      step = Math.floor((start - box.top) / Math.max(box.height * .7, 300) * tabs.length);
    }
    step = Math.min(Math.max(step, 0), tabs.length - 1);
    if (step !== scrolledStep) {
      scrolledStep = step;
      tabs[step].click();
    }
  }

  // the line under the stage names slides to the chosen one
  if (tabList) {
    const marker = Object.assign(document.createElement('span'), { className: 'tab-marker', ariaHidden: 'true' });
    tabList.append(marker);
    tabList.classList.add('has-marker');
    const place = () => {
      const chosen = tabList.querySelector('[aria-selected="true"]');
      marker.style.width = `${chosen.offsetWidth}px`;
      marker.style.translate = `${chosen.offsetLeft}px ${chosen.offsetTop + chosen.offsetHeight - 2}px`;
    };
    new MutationObserver(place).observe(tabList, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
    new ResizeObserver(place).observe(tabList);
    place();
  }

  // ---- the words under the story title rise a sentence at a time ----
  // sentences.js splits them on DOMContentLoaded and was listening first
  addEventListener('DOMContentLoaded', () => {
    const words = story?.querySelector('.story-heading p');
    if (!words) return;
    words.querySelectorAll('.sentence').forEach((sentence, i) => sentence.style.setProperty('--order', i));
    words.classList.add('rise-words');
    waiting.push(words);
    if (frame) {
      frame.classList.add('is-waiting');
      waiting.push(frame);
    }
    queue();
  });

  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; showTitles(); drift(); depth(); process(); });
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  new ResizeObserver(queue).observe(main);

  // ---- folding answers open and close by height and opacity ----
  const timing = { duration: 350, easing: 'ease' };
  main.querySelectorAll('.faq-list details, details.my-way').forEach((details) => {
    const summary = details.querySelector('summary');
    let running = [];
    let opening = details.open;
    summary.addEventListener('click', (event) => {
      event.preventDefault();
      const from = details.offsetHeight;
      opening = running.length ? !opening : !details.open;
      running.forEach((animation) => animation.cancel());
      details.open = opening;
      const to = details.offsetHeight;
      details.open = true; // the words stay on show while they fold away
      details.style.overflow = 'hidden';
      const body = summary.nextElementSibling;
      const height = details.animate({ height: [`${from}px`, `${to}px`] }, timing);
      const fade = body.animate({ opacity: opening ? [0, 1] : [1, 0] }, { ...timing, fill: 'forwards' });
      running = [height, fade];
      height.onfinish = () => {
        details.open = opening;
        details.style.overflow = '';
        fade.cancel();
        running = [];
      };
    });
  });

  // ---- leaving for another page of the site ----
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href);
    // a jump within this page is not a page change
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
    event.preventDefault();
    document.documentElement.classList.add('is-leaving');
    setTimeout(() => location.assign(url.href), 250);
  });
  // coming back with the browser's back button must not leave the veil up
  addEventListener('pageshow', () => document.documentElement.classList.remove('is-leaving'));

  drift();
  depth();
  process();

  // Visit page: what is on screen at once would rise before the photograph has even arrived,
  // and look as if it had always been there. Wait for the picture, then a breath.
  const photo = main.querySelector('.place-photo');
  if (!photo) {
    showTitles();
  } else {
    const parts = [photo, main.querySelector('.place-map')];
    parts.forEach((part) => part.classList.add('rise-far'));
    const later = waiting;
    waiting = [];
    photo.querySelector('img').decode().catch(() => {}).then(() => setTimeout(() => {
      waiting = later;
      showTitles();
    }, 350));
  }
})();
