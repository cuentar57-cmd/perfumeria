const FALLBACK_IMAGE = 'assets/perfume-placeholder.svg';

// Global image fallback, including dynamically rendered product cards/modals.
document.addEventListener('error', (event) => {
  const el = event.target;
  if (el && el.tagName === 'IMG' && !el.dataset.fallbackApplied) {
    el.dataset.fallbackApplied = '1';
    el.src = FALLBACK_IMAGE;
  }
}, true);

// Reveal-on-scroll animations.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// Rotating featured-product spotlight.
let spotlightIndex = 0;
let spotlightTimer;
const spotlight = document.querySelector('#spotlight');
const spotlightImage = document.querySelector('#spotlightImage');
const spotlightBadge = document.querySelector('#spotlightBadge');
const spotlightName = document.querySelector('#spotlightName');
const spotlightDescription = document.querySelector('#spotlightDescription');
const spotlightNotes = document.querySelector('#spotlightNotes');
const spotlightPrice = document.querySelector('#spotlightPrice');
const spotlightAdd = document.querySelector('#spotlightAdd');
const spotlightProgress = document.querySelector('#spotlightProgress');

function restartProgress(){
  spotlightProgress.classList.remove('running');
  void spotlightProgress.offsetWidth;
  spotlightProgress.classList.add('running');
}

function renderSpotlight(index, animate = true){
  const p = products[index];
  if (!p) return;
  if (animate) spotlight.classList.add('is-changing');
  window.setTimeout(() => {
    spotlightImage.dataset.fallbackApplied = '';
    spotlightImage.src = p.image || FALLBACK_IMAGE;
    spotlightImage.alt = p.name;
    spotlightBadge.textContent = p.badge || `${p.category.toUpperCase()} · SELECCIÓN ÉLITE`;
    spotlightName.textContent = p.name;
    spotlightDescription.textContent = p.description;
    spotlightNotes.innerHTML = p.notes.map(note => `<span>${note}</span>`).join('');
    spotlightPrice.textContent = money(p.price);
    spotlightAdd.onclick = () => addToCart(p.id);
    spotlight.classList.remove('is-changing');
    restartProgress();
  }, animate ? 220 : 0);
}

function moveSpotlight(direction){
  spotlightIndex = (spotlightIndex + direction + products.length) % products.length;
  renderSpotlight(spotlightIndex, true);
  resetSpotlightTimer();
}

function resetSpotlightTimer(){
  clearInterval(spotlightTimer);
  spotlightTimer = setInterval(() => {
    spotlightIndex = (spotlightIndex + 1) % products.length;
    renderSpotlight(spotlightIndex, true);
  }, 5000);
}

document.querySelector('#spotlightPrev').addEventListener('click', () => moveSpotlight(-1));
document.querySelector('#spotlightNext').addEventListener('click', () => moveSpotlight(1));

spotlight.addEventListener('mouseenter', () => clearInterval(spotlightTimer));
spotlight.addEventListener('mouseleave', resetSpotlightTimer);
spotlight.addEventListener('touchstart', () => clearInterval(spotlightTimer), { passive: true });
spotlight.addEventListener('touchend', resetSpotlightTimer, { passive: true });

renderSpotlight(spotlightIndex, false);
resetSpotlightTimer();

// Make newly rendered catalog cards animate again after filters/search changes.
const productGridObserver = new MutationObserver(() => {
  document.querySelectorAll('.product-card img').forEach(img => {
    if (!img.getAttribute('src')) img.src = FALLBACK_IMAGE;
  });
});
productGridObserver.observe(document.querySelector('#productGrid'), { childList: true, subtree: true });
