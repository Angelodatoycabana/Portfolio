(function(){
  function ensureLightbox(){
    if(document.getElementById('lightbox-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'lightbox-overlay';
    overlay.className = 'lightbox-overlay';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-hidden','true');

    overlay.innerHTML = `
      <div class="lightbox-ui" role="document">
        <div class="lightbox-controls" aria-label="Lightbox controls">
          <button type="button" class="lightbox-btn" data-lb="prev" aria-label="Previous">‹</button>
          <button type="button" class="lightbox-btn" data-lb="next" aria-label="Next">›</button>
          <button type="button" class="lightbox-btn" data-lb="close" aria-label="Close">✕</button>
        </div>
        <img class="lightbox-img" alt="" />
        <div class="lightbox-caption"></div>
      </div>
    `;

    document.body.appendChild(overlay);
  }

  function openLightboxFor(imgEl, captionText, index, group){
    ensureLightbox();
    const overlay = document.getElementById('lightbox-overlay');
    const lbImg = overlay.querySelector('.lightbox-img');
    const lbCap = overlay.querySelector('.lightbox-caption');

    group = group || { images: [] };

    function setByIndex(i){
      const safeIndex = (i + group.images.length) % group.images.length;
      const data = group.images[safeIndex];
      lbImg.src = data.fullSrc;
      lbImg.alt = data.alt;
      lbCap.textContent = data.caption || '';
      overlay.dataset.index = String(safeIndex);
    }

    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';

    setByIndex(index);

    const closeBtn = overlay.querySelector('[data-lb="close"]');
    closeBtn.onclick = () => closeLightbox();

    overlay.onclick = (e) => {
      if(e.target === overlay){
        closeLightbox();
      }
    };

    function closeLightbox(){
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden','true');
      document.body.style.overflow = '';
    }

    overlay.onkeydown = (e) => {
      if(e.key === 'Escape') closeLightbox();
      if(e.key === 'ArrowLeft'){
        const cur = parseInt(overlay.dataset.index || '0', 10);
        setByIndex(cur - 1);
      }
      if(e.key === 'ArrowRight'){
        const cur = parseInt(overlay.dataset.index || '0', 10);
        setByIndex(cur + 1);
      }
    };

    overlay.querySelector('[data-lb="prev"]').onclick = () => {
      const cur = parseInt(overlay.dataset.index || '0', 10);
      setByIndex(cur - 1);
    };
    overlay.querySelector('[data-lb="next"]').onclick = () => {
      const cur = parseInt(overlay.dataset.index || '0', 10);
      setByIndex(cur + 1);
    };

    function stop(){
      overlay.onkeydown = null;
    }
  }

  function initLightbox(){
    // Support both markup variants:
    // - grid container: <div class="gallery"> <img ...>
    // - dynamic container: <div id="gallery"> <article class="gallery-item"> <img ...>
    const images = Array.from(document.querySelectorAll('.gallery img, #gallery img'));
    if(images.length === 0) return;


    const group = {
      images: images.map((img) => {
        const src = img.getAttribute('src') || '';
        const alt = img.getAttribute('alt') || '';
        const caption = (img.closest('.gallery-item')?.querySelector('.gallery-caption')?.textContent || '').trim();

        return {
          fullSrc: src,
          alt,
          caption
        };
      })
    };

    images.forEach((img, idx) => {
      img.addEventListener('click', () => {
        const caption = (img.closest('.gallery-item')?.querySelector('.gallery-caption')?.textContent || '').trim();
        openLightboxFor(img, caption, idx, group);

      });

      img.addEventListener('keydown', (e) => {
        if(e.key === 'Enter' || e.key === ' '){
          e.preventDefault();
          img.click();
        }
      });

      img.tabIndex = 0;
      img.style.outline = 'none';
    });
  }

  document.addEventListener('DOMContentLoaded', initLightbox);

  // Also attempt initialization after late gallery rendering (some pages build gallery via JS).
  setTimeout(initLightbox, 50);
  setTimeout(initLightbox, 250);
})();



