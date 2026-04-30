const API_URL = 'http://localhost:3000/api';

// ============================================
// PRELOADER & PAGE LOAD
// ============================================
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const pageWrapper = document.getElementById('page-wrapper');
  if (!preloader || !pageWrapper) return;

  let preloaderDismissed = false;

  function dismissPreloader() {
    if (preloaderDismissed) return;
    preloaderDismissed = true;
    
    // Immediate dismiss - no delay
    preloader.classList.add('hidden');
    pageWrapper.classList.add('loaded');
  }

  // Dismiss on window load
  window.addEventListener('load', () => {
    dismissPreloader();
  });

  // Aggressive fallback: force dismiss after 1.5 seconds max
  setTimeout(() => {
    dismissPreloader();
  }, 1500);

  // Also dismiss if DOM is already ready
  if (document.readyState === 'complete') {
    dismissPreloader();
  }

  // Try to dismiss as soon as DOMContentLoaded fires
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      dismissPreloader();
    }, 500);
  });
}

// ============================================
// NAVBAR HIDE/SHOW ON SCROLL - DISABLED
// ============================================
function initSmartHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  // Initial check
  const hasHero = !!document.querySelector('.hero');
  if (window.scrollY > 50 || !hasHero) {
    header.classList.add('scrolled');
  }

  let lastScrollY = window.scrollY;
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const hasHero = !!document.querySelector('.hero');

        // Add/remove scrolled class
        if (currentScrollY > 50 || !hasHero) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }

        // DISABLED: Hide/show on scroll direction - navbar now stays fixed
        // if (currentScrollY > lastScrollY && currentScrollY > 200) {
        //   header.classList.add('hidden');
        // } else {
        //   header.classList.remove('hidden');
        // }

        lastScrollY = currentScrollY;
        ticking = false;
      });
      ticking = true;
    }
  });
}

// ============================================
// BACK TO TOP BUTTON
// ============================================
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 600) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ============================================
// TOAST NOTIFICATION
// ============================================
function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ============================================
// MOBILE MENU
// ============================================
function initMobileMenu() {
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (!menuBtn || !nav) return;

  menuBtn.addEventListener('click', () => {
    nav.classList.toggle('nav-open');
    menuBtn.textContent = nav.classList.contains('nav-open') ? '✕ Close' : '☰ Menu';
  });

  // Close menu when clicking a link
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('nav-open');
      menuBtn.textContent = '☰ Menu';
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !menuBtn.contains(e.target)) {
      nav.classList.remove('nav-open');
      menuBtn.textContent = '☰ Menu';
    }
  });
}

// ============================================
// HERO TEXT CHARACTER REVEAL
// ============================================
function initHeroTextReveal() {
  const heroTitle = document.querySelector('.hero-content h1');
  if (!heroTitle) return;

  const text = heroTitle.textContent;
  heroTitle.innerHTML = '';
  heroTitle.classList.add('hero-title');

  text.split('').forEach((char, i) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.style.animationDelay = `${0.3 + i * 0.03}s`;
    heroTitle.appendChild(span);
  });
}

// ============================================
// SCROLL ANIMATIONS
// ============================================
function initScrollAnimations() {
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -80px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const elements = document.querySelectorAll(
    '.about, .service-card, .review-card, .room-card, .service-item, .event-item, .cta-left, .contact-form, .booking-form, .room-details-box, .datetime-box'
  );

  elements.forEach(el => {
    el.classList.add('animate-on-scroll');
    observer.observe(el);
  });
}

// ============================================
// IMAGE REVEAL ON SCROLL
// ============================================
function initImageReveals() {
  const images = document.querySelectorAll('.room-image, .event-image, .service-images');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  images.forEach(img => {
    img.classList.add('img-reveal');
    observer.observe(img);
  });
}

// ============================================
// MAGNETIC BUTTON EFFECT
// ============================================
function initMagneticButtons() {
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  if (isTouchDevice) return;

  const buttons = document.querySelectorAll('.btn-hero, .btn-learn, .btn-primary, .btn-room-book, .btn-event, .btn-learn-small');

  buttons.forEach(btn => {
    btn.classList.add('magnetic-btn');

    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

// ============================================
// CAROUSEL
// ============================================
function initCarousel() {
  const track = document.querySelector('.carousel-track');
  if (!track) return;

  const cards = track.querySelectorAll('.service-card');
  if (cards.length === 0) return;

  let currentIndex = 0;
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');

  function updateCarousel() {
    const cardWidth = cards[0].offsetWidth + 32;
    track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex--;
        updateCarousel();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentIndex < cards.length - 1) {
        currentIndex++;
        updateCarousel();
      }
    });
  }

  // Auto-advance carousel
  setInterval(() => {
    if (currentIndex < cards.length - 1) {
      currentIndex++;
    } else {
      currentIndex = 0;
    }
    updateCarousel();
  }, 5000);
}

// ============================================
// COUNTERS
// ============================================
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  counters.forEach(counter => {
    const minus = counter.querySelector('.minus');
    const plus = counter.querySelector('.plus');
    const value = counter.querySelector('.value');

    if (minus && plus && value) {
      minus.addEventListener('click', () => {
        let val = parseInt(value.textContent);
        if (val > 0) {
          val--;
          value.textContent = val;
        }
      });

      plus.addEventListener('click', () => {
        let val = parseInt(value.textContent);
        val++;
        value.textContent = val;
      });
    }
  });
}

// ============================================
// CONTACT FORM
// ============================================
function initContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      fullName: form.querySelector('input[name="fullName"]')?.value,
      email: form.querySelector('input[name="email"]')?.value,
      phone: form.querySelector('input[name="phone"]')?.value,
      message: form.querySelector('textarea[name="message"]')?.value
    };

    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (res.ok) {
        showToast('Message sent successfully!');
        form.reset();
      } else {
        showToast('Failed to send message.');
      }
    } catch (err) {
      showToast('Error sending message.');
    }
  });
}

// ============================================
// BOOKING FORM
// ============================================
function initBookingForm() {
  const form = document.querySelector('.booking-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const rooms = parseInt(document.querySelector('.counter[data-type="rooms"] .value')?.textContent || '0');
    const adults = parseInt(document.querySelector('.counter[data-type="adults"] .value')?.textContent || '0');
    const children = parseInt(document.querySelector('.counter[data-type="children"] .value')?.textContent || '0');

    const data = {
      roomType: document.querySelector('select[name="roomType"]')?.value,
      fullName: form.querySelector('input[name="fullName"]')?.value,
      email: form.querySelector('input[name="email"]')?.value,
      phone: form.querySelector('input[name="phone"]')?.value,
      checkInDate: form.querySelector('input[name="checkInDate"]')?.value,
      rooms,
      adults,
      children,
      checkIn: document.querySelector('.checkin-date')?.textContent
    };

    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (res.ok) {
        showToast('Booking request sent successfully!');
        form.reset();
      } else {
        showToast('Failed to create booking.');
      }
    } catch (err) {
      showToast('Error creating booking.');
    }
  });
}

// ============================================
// SET CURRENT DATE
// ============================================
function setCurrentDate() {
  const dateEl = document.querySelector('.checkin-date');
  if (dateEl) {
    const now = new Date();
    const options = { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric' };
    dateEl.textContent = now.toLocaleDateString('en-US', options);
  }
}

// ============================================
// LOAD REVIEWS
// ============================================
async function loadReviews() {
  const container = document.querySelector('.reviews-container');
  if (!container) return;

  try {
    const res = await fetch(`${API_URL}/reviews`);
    const reviews = await res.json();

    if (reviews && reviews.length > 0) {
      container.innerHTML = reviews.map(r => `
        <div class="review-item">
          <div class="review-header">
            <div class="review-avatar"></div>
            <div class="review-name">${r.name}</div>
          </div>
          <div class="review-card">
            <div class="review-text">"${r.text}"</div>
            <div class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
          </div>
        </div>
      `).join('');
      initReviewsCarousel();
    }
  } catch (err) {
    console.error('Failed to load reviews');
    // Keep static HTML on error
  }
}

// ============================================
// SMOOTH SCROLL
// ============================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// ============================================
// PARALLAX HERO
// ============================================
function initParallaxHero() {
  const heroContent = document.querySelector('.hero-content');
  const hero = document.querySelector('.hero');
  if (!heroContent || !hero) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        if (scrollY < window.innerHeight) {
          heroContent.style.transform = `translateY(${scrollY * 0.15}px)`;
          heroContent.style.opacity = `${1 - scrollY / (window.innerHeight * 0.8)}`;
        }
        ticking = false;
      });
      ticking = true;
    }
  });
}

// ============================================
// CURSOR GLOW
// ============================================
function initCursorGlow() {
  const glow = document.getElementById('cursorGlow');
  if (!glow) return;

  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  if (isTouchDevice) {
    glow.style.display = 'none';
    return;
  }

  let ticking = false;
  document.addEventListener('mousemove', (e) => {
    if (!ticking) {
      requestAnimationFrame(() => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
        ticking = false;
      });
      ticking = true;
    }
  });
}

// ============================================
// 3D HERO BACKGROUND
// ============================================
function init3DHero() {
  const container = document.getElementById('hero-3d-container');
  if (!container || typeof THREE === 'undefined') return;

  try {
    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ 
      alpha: true, 
      antialias: true,
      powerPreference: 'low-power' // Better performance
    });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Create floating particles - reduced count for better performance
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 800; // Reduced from 1500
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 15;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.02,
      color: 0xc9a06a,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Create floating geometric shapes - reduced count
    const geometries = [];
    const materials = [];
    const meshes = [];

    // Create fewer shapes for better performance
    for (let i = 0; i < 5; i++) { // Reduced from 8
      let geometry;
      const shapeType = Math.floor(Math.random() * 3);
      
      if (shapeType === 0) {
        geometry = new THREE.OctahedronGeometry(0.3 + Math.random() * 0.4, 0);
      } else if (shapeType === 1) {
        geometry = new THREE.IcosahedronGeometry(0.3 + Math.random() * 0.4, 0);
      } else {
        geometry = new THREE.TorusGeometry(0.2 + Math.random() * 0.3, 0.1, 8, 16);
      }

      const material = new THREE.MeshPhongMaterial({
        color: i % 2 === 0 ? 0xc9a06a : 0xb8945f,
        transparent: true,
        opacity: 0.25 + Math.random() * 0.25,
        wireframe: true,
        shininess: 100
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 5 - 2
      );
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        0
      );

      geometries.push(geometry);
      materials.push(material);
      meshes.push(mesh);
      scene.add(mesh);
    }

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xc9a06a, 1, 20);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xe8d5a3, 0.8, 20);
    pointLight2.position.set(-5, -5, 5);
    scene.add(pointLight2);

    camera.position.z = 5;

    // Mouse interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
      mouseX = (event.clientX - windowHalfX) / 100;
      mouseY = (event.clientY - windowHalfY) / 100;
    });

    // Animation loop
    const clock = new THREE.Clock();
    let animationId = null;

    function animate() {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      targetX = mouseX * 0.5;
      targetY = mouseY * 0.5;

      // Rotate particles slowly
      particlesMesh.rotation.y = elapsedTime * 0.05;
      particlesMesh.rotation.x += 0.001;

      // Animate geometric shapes
      meshes.forEach((mesh, i) => {
        mesh.rotation.x += 0.005 * (i % 2 === 0 ? 1 : -1);
        mesh.rotation.y += 0.008 * (i % 2 === 0 ? 1 : -1);
        mesh.position.y += Math.sin(elapsedTime + i) * 0.002;
      });

      // Smooth camera movement
      camera.position.x += (mouseX - camera.position.x) * 0.05;
      camera.position.y += (-mouseY - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    }

    animate();

    // Handle resize
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Performance: pause animation when not visible
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            if (!animationId) animate();
          } else {
            if (animationId) {
              cancelAnimationFrame(animationId);
              animationId = null;
            }
          }
        });
      }, { threshold: 0.1 });
      observer.observe(heroSection);
    }
  } catch (error) {
    console.warn('3D Hero failed to initialize:', error);
    // Gracefully fail - remove container if 3D fails
    if (container) {
      container.style.display = 'none';
    }
  }
}

// ============================================
// TESTIMONIALS CAROUSEL
// ============================================
function initReviewsCarousel() {
  const container = document.querySelector('.reviews-container');
  const wrapper = document.querySelector('.reviews-carousel-wrapper');
  const dotsContainer = document.querySelector('.reviews-dots');
  if (!container || !wrapper || !dotsContainer) return;

  const items = Array.from(container.querySelectorAll('.review-item'));
  if (items.length === 0) return;

  let currentIndex = 0;
  let itemsPerPage = Math.max(1, Math.ceil(items.length / 3));
  let totalDots = Math.min(3, Math.ceil(items.length / itemsPerPage));

  function syncPageSize() {
    itemsPerPage = Math.max(1, Math.ceil(items.length / 3));
    totalDots = Math.min(3, Math.ceil(items.length / itemsPerPage));
    currentIndex = Math.min(currentIndex, totalDots - 1);
  }

  function renderDots() {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < (totalDots > 0 ? totalDots : 1); i++) {
      const dot = document.createElement('div');
      dot.className = `dot ${i === currentIndex ? 'active' : ''}`;
      dot.addEventListener('click', () => {
        currentIndex = i;
        updateCarousel();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function updateCarousel() {
    const itemWidth = items[0].offsetWidth + 32; // width + gap
    container.style.transform = `translateX(-${currentIndex * itemsPerPage * itemWidth}px)`;
    
    // Update dots
    const dots = dotsContainer.querySelectorAll('.dot');
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === currentIndex);
    });
  }

  if (window.__reviewsCarouselResizeHandler) {
    window.removeEventListener('resize', window.__reviewsCarouselResizeHandler);
  }

  window.__reviewsCarouselResizeHandler = () => {
    syncPageSize();
    renderDots();
    updateCarousel();
  };

  window.addEventListener('resize', window.__reviewsCarouselResizeHandler);

  // Optional: Auto-slide
  // setInterval(() => {
  //   currentIndex = (currentIndex + 1) % totalDots;
  //   updateCarousel();
  // }, 5000);

  syncPageSize();
  renderDots();
  updateCarousel();
}

// ============================================
// INITIALIZE
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initSmartHeader();
  initBackToTop();
  initMobileMenu();
  initHeroTextReveal();
  initScrollAnimations();
  initImageReveals();
  initMagneticButtons();
  initCarousel();
  initReviewsCarousel();
  initCounters();
  initContactForm();
  initBookingForm();
  setCurrentDate();
  loadReviews();
  initSmoothScroll();
  initParallaxHero();
  initCursorGlow();
  init3DHero();
});
