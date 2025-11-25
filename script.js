
const hamburger = document.querySelector('.hamburger');
const navegation = document.querySelector('.navegation-menu');
const responsive = document.querySelector('.responsive-menu');
// const unOrderList = document.querySelector('.unOrderList');


hamburger.addEventListener('click', () => {
    responsive.classList.toggle('nav-open');
    navegation.classList.toggle('nav-open');
    // unOrderList.classList.add("Transform");
});






document.addEventListener('DOMContentLoaded', function () {
  const skills = document.querySelectorAll('.skill');

  // Prepare each ring
  skills.forEach(skill => {
    const svg = skill.querySelector('svg');
    const fg = skill.querySelector('.ring-fg');
    const circle = fg; // same circle
    const r = Number(circle.getAttribute('r'));
    const circumference = 2 * Math.PI * r;

    // store values on element for later use
    skill._circumference = circumference;
    skill._circle = circle;

    // initially hide fill
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = `${circumference}`;

    // ensure transition-duration matches data-duration (optional)
    const dur = skill.dataset.duration || 1.6;
    circle.style.transition = `stroke-dashoffset ${dur}s cubic-bezier(.2,.9,.2,1)`;
  });

  // IntersectionObserver
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const skill = entry.target;
        // animate only once
        if (!skill.classList.contains('animated')) {
          const percent = Math.max(0, Math.min(100, Number(skill.dataset.percent || 0)));
          const circle = skill._circle;
          const circumference = skill._circumference;
          // compute offset for percent
          const offset = circumference * (1 - percent / 100);
          // small delay to allow CSS paint
          requestAnimationFrame(() => {
            // add visible class for text fade-in
            skill.classList.add('is-visible');
            // set dashoffset to animate
            circle.style.strokeDashoffset = offset;
          });
          skill.classList.add('animated');
        }
        // optionally unobserve this element now
        obs.unobserve(skill);
      }
    });
  }, {
    threshold: 0.35
  });

  // observe each .skill
  skills.forEach(s => io.observe(s));
});


// portfolio section 

(function () {
  // --------------- Inject CSS (so you don't change your CSS files) ---------------
  const css = `
/* Overlay for each card (added by JS) */
.portfolio-card { position: relative; will-change: transform, opacity; }
.portfolio-card .js-overlay {
  position: absolute;
  inset: 0;
  display:flex;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  background: linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.75));
  opacity: 0;
  transition: opacity .32s ease, transform .32s ease;
  transform: translateY(6px);
  padding: 16px;
  text-align:center;
  gap:10px;
  pointer-events: none;
}
.portfolio-card:hover .js-overlay {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}
.js-overlay h3 { color:#fff; margin:0; font-size:18px; line-height:1.1; }
.js-overlay .js-view-btn {
  background: var(--orange-color);
  color: #000;
  padding: 8px 14px;
  border-radius: 6px;
  text-decoration: none;
  font-weight:700;
  cursor:pointer;
}

/* Slide-in animation classes (used by JS) */
.portfolio-card.js-hidden { opacity: 0; transform: translateY(40px); }
.portfolio-card.js-visible { opacity: 1; transform: translateY(0); transition: opacity .7s ease, transform .7s ease; }

/* Animated filter show/hide */
.portfolio-card.js-matching { pointer-events: auto; }
.portfolio-card.js-not-matching { pointer-events: none; opacity: 0; transform: translateY(24px); transition: opacity .45s ease, transform .45s ease; }

/* Modal / Lightbox styles */
.portfolio-lightbox {
  position: fixed;
  inset: 0;
  display: none;
  align-items:center;
  justify-content:center;
  z-index: 2000;
  background: rgba(0,0,0,0.85);
  padding: 36px;
}
.portfolio-lightbox.active { display:flex; }
.portfolio-lightbox .lb-inner {
  max-width: 1100px;
  width: calc(100% - 60px);
  max-height: 90vh;
  background: #0f0f0f;
  border-radius: 12px;
  overflow: hidden;
  display:flex;
  gap:12px;
  align-items:center;
}
.portfolio-lightbox img { width: auto; max-width: 65%; max-height: 80vh; display:block; object-fit:contain; background:#111; }
.portfolio-lightbox .lb-meta {
  padding: 20px;
  color:#eee;
  flex:1;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
}
.portfolio-lightbox .lb-meta h2 { margin:0 0 8px; font-size:22px; color:#fff; }
.portfolio-lightbox .lb-meta p { margin:0 0 12px; color:#bdbdbd; }
.lb-controls { display:flex; gap:8px; align-items:center; }
.lb-btn {
  background: #ff8c00; color:#000; border-radius:8px; padding:8px 12px; font-weight:700; cursor:pointer; border:none;
}
.lb-close {
  background:transparent; color:#ddd; border-radius:8px; padding:6px 10px; border:1px solid rgba(255,255,255,0.06);
}

/* prev/next arrows small */
.lb-arrow {
  position:absolute; top:50%; transform:translateY(-50%);
  background: rgba(0,0,0,0.45); border: 1px solid rgba(255,255,255,0.06);
  color:#fff; width:48px; height:48px; border-radius:50%; display:flex; align-items:center; justify-content:center; cursor:pointer;
  z-index: 2100;
}
.lb-arrow.left { left: 12px; }
.lb-arrow.right { right: 12px; }

/* responsive */
@media (max-width: 900px) {
  .portfolio-lightbox img { max-width: 100%; max-height: 55vh; }
  .portfolio-lightbox .lb-inner { flex-direction:column; align-items:stretch; }
  .portfolio-lightbox .lb-meta { padding:12px; }
}
`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // --------------- Setup / grab nodes ---------------
  const cards = Array.from(document.querySelectorAll('.portfolio-card'));
  const btns = Array.from(document.querySelectorAll('.portfolio-buttons button'));

  if (!cards.length || !btns.length) {
    console.warn('Portfolio Enhancer: No cards or buttons found.');
    return;
  }

  // --------------- Ensure each card has an overlay (created by JS) ---------------
  cards.forEach(card => {
    // Skip if overlay already exists
    if (card.querySelector('.js-overlay')) return;

    // read title/desc from your existing card-info (if any)
    const info = card.querySelector('.card-info');
    let title = 'Project';
    let desc = '';
    if (info) {
      const h3 = info.querySelector('h3');
      const span = info.querySelector('span');
      if (h3) title = h3.textContent.trim();
      if (span) desc = span.textContent.trim();
    }

    const overlay = document.createElement('div');
    overlay.className = 'js-overlay';
    overlay.innerHTML = `
      <h3>${escapeHtml(title)}</h3>
      <div style="color:#d2d2d2;font-size:13px;margin-bottom:8px">${escapeHtml(desc)}</div>
      <div style="display:flex;gap:8px;">
        <button class="js-view-btn" type="button">View</button>
      </div>
    `;
    // append overlay to top of card (so it sits above the image)
    card.appendChild(overlay);
  });

  // --------------- Assign categories if missing (keeps old behavior) ---------------
  // If some cards already have data-category attributes, keep them.
  // Otherwise assign by order (you can modify the array to match your real categories).
  const defaultCategoryMap = ["website", "mobile", "desktop", "mobile", "website", "desktop"];
  cards.forEach((card, i) => {
    if (!card.dataset.category) {
      card.dataset.category = defaultCategoryMap[i] || 'branding';
    }
  });

  // --------------- Slide-in animation (IntersectionObserver) ---------------
  // Add initial class to prepare for animation
  cards.forEach(c => {
    c.classList.add('js-hidden');
  });

  const slideObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('js-hidden');
        entry.target.classList.add('js-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.22 });

  cards.forEach(card => slideObserver.observe(card));

  // --------------- Animated Filter Transitions ---------------
  // Helper: normalize a button's filter value from text
  function buttonToFilterStr(text) {
    text = text.toLowerCase().trim();
    if (text.includes('all')) return 'all';
    if (text.includes('website')) return 'website';
    if (text.includes('mobile')) return 'mobile';
    if (text.includes('desktop')) return 'desktop';
    if (text.includes('brand')) return 'branding';
    return text;
  }

  // Set up initial "matching" state (all visible)
  cards.forEach(c => {
    c.classList.add('js-matching');
    c.style.display = 'block';
  });

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      // active class
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = buttonToFilterStr(btn.textContent);

      // first mark matches and non-matches (to drive CSS transitions)
      cards.forEach(card => {
        const cat = (card.dataset.category || '').toString();
        const matches = (filter === 'all') || (cat === filter);
        if (matches) {
          card.classList.add('js-matching');
          card.classList.remove('js-not-matching');
          // ensure it's display:block before removing opacity so transition can run
          if (card.style.display === 'none') {
            card.style.display = 'block';
            // force a repaint so transitions run
            void card.offsetWidth;
          }
        } else {
          card.classList.remove('js-matching');
          card.classList.add('js-not-matching');
        }
      });

      // After transition duration, set display none on non-matching to remove from layout
      // duration must be >= CSS transition (0.45s) + small buffer
      setTimeout(() => {
        cards.forEach(card => {
          if (card.classList.contains('js-not-matching')) {
            card.style.display = 'none';
          }
        });
      }, 460);
    });
  });

  // --------------- Lightbox / Modal Viewer ---------------
  // Build modal DOM once
  const lb = document.createElement('div');
  lb.className = 'portfolio-lightbox';
  lb.innerHTML = `
    <div class="lb-arrow left" title="Previous">&lsaquo;</div>
    <div class="lb-inner" role="dialog" aria-modal="true">
      <img class="lb-img" src="" alt="">
      <div class="lb-meta">
        <div>
          <h2 class="lb-title"></h2>
          <p class="lb-desc"></p>
        </div>
        <div class="lb-controls">
          <button class="lb-btn lb-download" style="display:none">Open</button>
          <button class="lb-close">Close</button>
        </div>
      </div>
    </div>
    <div class="lb-arrow right" title="Next">&rsaquo;</div>
  `;
  document.body.appendChild(lb);

  const lbImg = lb.querySelector('.lb-img');
  const lbTitle = lb.querySelector('.lb-title');
  const lbDesc = lb.querySelector('.lb-desc');
  const lbCloseBtn = lb.querySelector('.lb-close');
  const lbLeft = lb.querySelector('.lb-arrow.left');
  const lbRight = lb.querySelector('.lb-arrow.right');

  // Gather a flat array of card objects for navigation
  const cardData = cards.map(card => {
    const img = card.querySelector('img');
    const src = img ? (img.getAttribute('src') || '') : '';
    const title = card.querySelector('.card-info h3') ? card.querySelector('.card-info h3').textContent.trim() : '';
    const desc = card.querySelector('.card-info span') ? card.querySelector('.card-info span').textContent.trim() : '';
    return { card, src, title, desc };
  });

  let currentIndex = -1;
  function openLightboxAt(index) {
    if (index < 0 || index >= cardData.length) return;
    currentIndex = index;
    const data = cardData[currentIndex];
    lbImg.src = data.src;
    lbTitle.textContent = data.title || 'Project';
    lbDesc.textContent = data.desc || '';
    lb.classList.add('active');
    // focus for keyboard events
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      lb.querySelector('.lb-inner').focus?.();
    }, 50);
  }
  function closeLightbox() {
    lb.classList.remove('active');
    document.body.style.overflow = '';
  }
  function showPrev() { openLightboxAt((currentIndex - 1 + cardData.length) % cardData.length); }
  function showNext() { openLightboxAt((currentIndex + 1) % cardData.length); }

  // Wire up view buttons (delegation)
  document.body.addEventListener('click', function (e) {
    const viewBtn = e.target.closest('.js-view-btn');
    if (viewBtn) {
      const card = viewBtn.closest('.portfolio-card');
      const idx = cardData.findIndex(c => c.card === card);
      if (idx !== -1) openLightboxAt(idx);
    }
  });

  // modal controls
  lbCloseBtn.addEventListener('click', closeLightbox);
  lbLeft.addEventListener('click', showPrev);
  lbRight.addEventListener('click', showNext);

  // keyboard: Esc to close, arrows to navigate
  window.addEventListener('keydown', (ev) => {
    if (!lb.classList.contains('active')) return;
    if (ev.key === 'Escape') closeLightbox();
    if (ev.key === 'ArrowLeft') showPrev();
    if (ev.key === 'ArrowRight') showNext();
  });

  // clicking outside inner closes
  lb.addEventListener('click', (ev) => {
    if (ev.target === lb) closeLightbox();
  });

  // Preload images used in lightbox (small async)
  cardData.forEach(d => {
    if (d.src) {
      const im = new Image();
      im.src = d.src;
    }
  });

  // Helper: escape HTML for safety when adding overlay text
  function escapeHtml(s) {
    if (!s) return '';
    return s.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

})();
