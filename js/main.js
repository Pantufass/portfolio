// Mobile Navigation
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Smooth scrolling for in-page links (plain "#" links, e.g. popup triggers, are left alone)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') {
            e.preventDefault();
            return;
        }
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// Scroll effects: active nav highlight + hero parallax, batched to one update per frame
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-menu a');
const hero = document.querySelector('.hero');
let scrollTicking = false;

function onScrollFrame() {
    const scrolled = window.scrollY;

    let current = '';
    sections.forEach(section => {
        if (scrolled >= section.offsetTop - 200) {
            current = section.getAttribute('id');
        }
    });
    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });

    // Only move the hero while it can still be seen
    if (hero && scrolled <= window.innerHeight) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }

    scrollTicking = false;
}

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScrollFrame);
    }
}, { passive: true });

// Fade sections in as they scroll into view
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            sectionObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

sections.forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(20px)';
    section.style.transition = 'all 0.6s ease-out';
    sectionObserver.observe(section);
});

// GDD Popup
function openGDDPopup(url, title) {
    document.getElementById('gddFrame').src = url;
    document.getElementById('popupTitle').textContent = title + ' - GDD Preview';
    document.getElementById('gddPopup').style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeGDDPopup() {
    document.getElementById('gddPopup').style.display = 'none';
    document.getElementById('gddFrame').src = ''; // Stop loading
    document.body.style.overflow = 'auto';
}

// YouTube Popup
function openYouTubePopup(videoId, title) {
    const popupBody = document.querySelector('.video-popup-body');
    popupBody.innerHTML = `
        <iframe
            width="100%"
            height="100%"
            src="https://www.youtube.com/embed/${videoId}?autoplay=1"
            title="${title}"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
        </iframe>
    `;
    document.getElementById('videoPopupTitle').textContent = title || 'Video Preview';
    document.getElementById('videoPopup').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeVideoPopup() {
    document.querySelector('.video-popup-body').innerHTML = ''; // Clear iframe to stop video
    document.getElementById('videoPopup').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Image / video gallery popup
// Any .timeline-image, or .prototype-media with data-gallery, opens it. To show several items,
// add data-gallery="images/a.jpg, images/b.jpg, videos/c.mp4" to the container.
// Without it, the gallery shows just the container's own image.
let galleryImages = [];
let galleryIndex = 0;

function openGallery(images, startIndex, title) {
    galleryImages = images;
    galleryIndex = startIndex;
    document.getElementById('galleryPopupTitle').textContent = title || 'Gallery';
    const multiple = images.length > 1;
    document.querySelectorAll('.gallery-arrow').forEach(btn => btn.style.display = multiple ? 'flex' : 'none');
    document.getElementById('galleryCounter').style.display = multiple ? 'block' : 'none';
    showGalleryImage();
    document.getElementById('galleryPopup').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function showGalleryImage() {
    const img = document.getElementById('galleryImage');
    const video = document.getElementById('galleryVideo');
    const src = galleryImages[galleryIndex];
    const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(src);
    video.pause();
    if (isVideo) {
        img.style.display = 'none';
        img.removeAttribute('src');
        video.src = src;
        video.style.display = 'block';
        video.play().catch(() => {});
    } else {
        video.style.display = 'none';
        video.removeAttribute('src');
        video.load();
        img.src = src;
        img.style.display = 'block';
        img.alt = document.getElementById('galleryPopupTitle').textContent + ' ' + (galleryIndex + 1);
    }
    document.getElementById('galleryCounter').textContent = (galleryIndex + 1) + ' / ' + galleryImages.length;
}

function stepGallery(direction) {
    if (galleryImages.length < 2) return;
    galleryIndex = (galleryIndex + direction + galleryImages.length) % galleryImages.length;
    showGalleryImage();
}

function closeGallery() {
    document.getElementById('galleryPopup').style.display = 'none';
    const video = document.getElementById('galleryVideo');
    video.pause();
    video.removeAttribute('src');
    video.load();
    document.body.style.overflow = 'auto';
}

function parseGallery(container) {
    return (container.dataset.gallery || '').split(',').map(s => s.trim()).filter(Boolean);
}

document.querySelectorAll('.timeline-image, .prototype-media[data-gallery]').forEach(container => {
    const cover = container.querySelector('img, video');
    if (!cover) return;
    container.classList.add('has-gallery');

    const items = parseGallery(container);
    if (container.classList.contains('prototype-media') && items.length > 1) {
        const badge = document.createElement('span');
        badge.className = 'media-count';
        badge.innerHTML = '<i class="fas fa-images"></i> ' + items.length;
        container.appendChild(badge);
    }

    container.addEventListener('click', () => {
        const coverSrc = cover.getAttribute('src');
        const list = items.length ? items : [coverSrc];
        const start = Math.max(0, list.indexOf(coverSrc));
        const card = container.closest('.timeline-card, .prototype-card');
        const titleEl = card && card.querySelector('.timeline-title, h3');
        openGallery(list, start, titleEl ? titleEl.textContent.trim() : (cover.alt || 'Gallery'));
    });
});

// Close popups by clicking the dark backdrop
const popupClosers = {
    gddPopup: closeGDDPopup,
    videoPopup: closeVideoPopup,
    galleryPopup: closeGallery,
};

window.addEventListener('click', event => {
    const close = popupClosers[event.target.id];
    if (close) close();
});

// Keyboard: Escape closes the open popup, arrows step through the gallery
function isOpen(id) {
    return document.getElementById(id).style.display === 'block';
}

document.addEventListener('keydown', event => {
    if (isOpen('galleryPopup')) {
        if (event.key === 'Escape') closeGallery();
        else if (event.key === 'ArrowLeft') stepGallery(-1);
        else if (event.key === 'ArrowRight') stepGallery(1);
    } else if (event.key === 'Escape') {
        if (isOpen('videoPopup')) closeVideoPopup();
        else if (isOpen('gddPopup')) closeGDDPopup();
    }
});

// Console greeting (for fun)
console.log('%c👋 Welcome to Filipe Silveira\'s Game Design Portfolio!', 'font-size: 16px; color: #6c5ce7; font-weight: bold;');
console.log('%c🎮 Explore my games and prototypes!', 'font-size: 14px; color: #00b894;');
