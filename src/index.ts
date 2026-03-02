console.log('JS FILE LOADED');

import barba from '@barba/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

let activeSplit = null;

function runSplitReveal(container, selector) {
  const el = container.querySelector(selector);
  if (!el) return;

  document.fonts.ready.then(() => {
    // Revert previous split if exists
    if (activeSplit) {
      activeSplit.revert();
      activeSplit = null;
    }

    activeSplit = SplitText.create(el, {
      type: 'lines',
      autoSplit: true,
      mask: 'lines',

      onSplit(instance) {
        return gsap.from(instance.lines, {
          duration: 1.5,
          yPercent: 105,
          stagger: 0.05,
          ease: 'expo.out',
        });
      },
    });
  });
}

function waitForImages(container) {
  const images = container.querySelectorAll('img');
  const promises = [];

  images.forEach((img) => {
    if (img.complete) return;

    promises.push(
      new Promise((resolve) => {
        img.onload = img.onerror = resolve;
      })
    );
  });

  return Promise.all(promises);
}

function runHomeAnimation(container) {
  const items = container.querySelectorAll('.projects_item');
  if (!items.length) return;

  gsap.set(items, { yPercent: 110 });

  waitForImages(container).then(() => {
    items.forEach((item) => {
      item.style.visibility = 'visible';
    });

    gsap.to(items, {
      yPercent: 0,
      stagger: 0.08,
      duration: 1.5,
      ease: 'expo.out',
    });
  });
}
history.scrollRestoration = 'manual';

barba.init({
  transitions: [
    {
      leave({ current }) {
        return gsap.to(current.container, {
          opacity: 0,
          duration: 0.5,
        });
      },

      enter({ next }) {
        return gsap.from(next.container, {
          opacity: 0,
          duration: 0.2,
        });
      },
    },
  ],

  views: [
    {
      namespace: 'home',

      once(data) {
        runHomeAnimation(data.next.container);
      },

      beforeEnter(data) {
        const items = data.next.container.querySelectorAll('.projects_item');
        gsap.set(items, { yPercent: 110 });
      },

      afterEnter(data) {
        runHomeAnimation(data.next.container);
      },
    },

    {
      namespace: 'studio',

      afterEnter(data) {
        runSplitReveal(data.next.container, '.studio_text');
      },

      beforeLeave() {
        if (activeSplit) {
          activeSplit.revert();
          activeSplit = null;
        }
      },
    },

    {
      namespace: 'contact',

      afterEnter(data) {
        runSplitReveal(data.next.container, '.contact_text');
      },

      beforeLeave() {
        if (activeSplit) {
          activeSplit.revert();
          activeSplit = null;
        }
      },
    },

    {
      namespace: 'project',

      afterEnter(data) {
        runSplitReveal(data.next.container, '.header_title');

        gsap.from(data.next.container.querySelector('.header_image'), {
          y: 60,
          opacity: 0,
          duration: 1.2,
          ease: 'power4.out',
        });
      },

      beforeLeave() {
        if (activeSplit) {
          activeSplit.revert();
          activeSplit = null;
        }
      },
    },
  ],
});

barba.hooks.afterEnter(() => {
  window.scrollTo(0, 0);
});
