/* ======================================================
   1. HAMBURGER MENU (TABLET & MOBILE)
====================================================== */
const hamburger = document.querySelector(".hamburger");
const nav = document.querySelector(".nav");

hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("active");
  nav.classList.toggle("active");
});


/* ======================================================
   2. PRODUCT IMAGE GALLERY (ARROWS, DOTS, THUMBNAILS)
====================================================== */

const mainImage = document.querySelector(".main-image img");
const thumbnails = document.querySelectorAll(".thumbnail-list img");
const dots = document.querySelectorAll(".dots span");
const prevBtn = document.querySelector(".arrow.left");
const nextBtn = document.querySelector(".arrow.right");

let currentIndex = 0;

// Only initialize gallery if elements exist
if (!mainImage || thumbnails.length === 0) {
  console.warn("Gallery elements not found");
}

// Collect image sources from thumbnails
const images = Array.from(thumbnails).map(img => img.src);

// Set initial main image to first thumbnail if thumbnails exist
if (images.length > 0 && mainImage) {
  mainImage.src = images[0];
}

// Update main image + dots
function updateGallery(index) {
  if (!mainImage || index < 0 || index >= images.length) return;
  
  mainImage.src = images[index];

  dots.forEach(dot => dot.classList.remove("active"));
  if (dots[index]) dots[index].classList.add("active");

  // Update thumbnail active state
  thumbnails.forEach((thumb, i) => {
    thumb.style.opacity = i === index ? "1" : "0.6";
  });

  currentIndex = index;
}

// Initialize gallery
if (images.length > 0 && mainImage) {
  updateGallery(0);
}

// Arrow navigation
if (nextBtn) {
  nextBtn.addEventListener("click", () => {
    if (images.length > 0) {
      let next = (currentIndex + 1) % images.length;
      updateGallery(next);
    }
  });
}

if (prevBtn) {
  prevBtn.addEventListener("click", () => {
    if (images.length > 0) {
      let prev = (currentIndex - 1 + images.length) % images.length;
      updateGallery(prev);
    }
  });
}

// Thumbnail click
thumbnails.forEach((thumb, index) => {
  thumb.addEventListener("click", () => {
    updateGallery(index);
  });
});

// Dot click
dots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    updateGallery(index);
  });
});


/* ======================================================
   3. RADIO SELECTION → DYNAMIC ADD TO CART LINK
====================================================== */

const fragranceRadios = document.querySelectorAll("input[name='fragrance']");
const purchaseRadios = document.querySelectorAll("input[name='purchase']");
const addToCartBtn = document.querySelector(".add-to-cart");

// Update active state for fragrance labels
function updateFragranceActiveState(radioInput) {
  if (!radioInput) return;
  
  // Remove active class from all fragrances in the same group
  const groupName = radioInput.name;
  const allRadios = document.querySelectorAll(`input[name='${groupName}']`);
  allRadios.forEach(radio => {
    const label = radio.closest('.fragrance');
    if (label) label.classList.remove('active');
  });
  
  // Add active class to checked fragrance
  const checkedLabel = radioInput.closest('.fragrance');
  if (checkedLabel) checkedLabel.classList.add('active');
}

// Dummy link generator - supports 9 variations (3 fragrances × 3 purchase types)
// Note: For double subscription, uses fragrance1 selection
function updateCartLink() {
  let fragrance = document.querySelector("input[name='fragrance']:checked")?.value;
  const purchase = document.querySelector("input[name='purchase']:checked")?.value;

  // For double subscription, check fragrance1 if fragrance not found
  if (!fragrance && purchase === 'double') {
    fragrance = document.querySelector("input[name='fragrance1']:checked")?.value;
  }

  if (!fragrance || !purchase) return;

  // Generate cart URL based on selections (9 possible combinations)
  const cartUrl = `https://example.com/cart?fragrance=${fragrance}&purchase=${purchase}`;

  if (addToCartBtn) {
    addToCartBtn.setAttribute("data-link", cartUrl);
    addToCartBtn.onclick = (e) => {
      e.preventDefault();
      window.location.href = cartUrl;
      // In a real app, you might want to use: window.open(cartUrl, '_blank');
    };
  }
}

// Listen to both radio groups
fragranceRadios.forEach(radio => {
  radio.addEventListener("change", () => {
    updateFragranceActiveState(radio);
    updateCartLink();
  });
});

// Handle double subscription fragrance radios
const fragrance1Radios = document.querySelectorAll("input[name='fragrance1']");
fragrance1Radios.forEach(radio => {
  radio.addEventListener("change", () => {
    updateFragranceActiveState(radio);
    updateCartLink();
  });
});

purchaseRadios.forEach(radio => {
  radio.addEventListener("change", () => {
    updateCartLink();
    // toggleSubscription will be called, but we'll handle it below
  });
});

// Initialize cart link on page load
if (fragranceRadios.length > 0 || fragrance1Radios.length > 0) {
  updateCartLink();
}


/* ======================================================
   4. EXPAND / COLLAPSE SINGLE & DOUBLE SUBSCRIPTION
====================================================== */

const singleRadio = document.querySelector("#single-subscription");
const doubleRadio = document.querySelector("#double-subscription");

const singleBox = document.querySelector(".single-subscription-box");
const doubleBox = document.querySelector(".double-subscription-box");

function toggleSubscription() {
  if (!singleRadio || !doubleRadio || !singleBox || !doubleBox) return;
  
  // Update subscription option active states
  const subscriptionOptions = document.querySelectorAll(".subscription-option");
  subscriptionOptions.forEach(option => option.classList.remove("active"));
  
  if (singleRadio.checked) {
    singleBox.style.display = "block";
    doubleBox.style.display = "none";
    if (subscriptionOptions[0]) subscriptionOptions[0].classList.add("active");
  }

  if (doubleRadio.checked) {
    doubleBox.style.display = "block";
    singleBox.style.display = "none";
    if (subscriptionOptions[1]) subscriptionOptions[1].classList.add("active");
  }
  
  // Update cart link when switching subscriptions
  updateCartLink();
}

if (singleRadio) {
  singleRadio.addEventListener("change", toggleSubscription);
}
if (doubleRadio) {
  doubleRadio.addEventListener("change", toggleSubscription);
}

// Initialize on page load
if (singleBox && doubleBox) {
  toggleSubscription();
  
  // Initialize active states for checked fragrance radios
  document.querySelectorAll("input[name='fragrance']:checked, input[name='fragrance1']:checked, input[name='fragrance2']:checked").forEach(radio => {
    updateFragranceActiveState(radio);
  });
}


/* ======================================================
   5. COUNT-UP ANIMATION (84%, 78%, ETC.)
====================================================== */

const counters = document.querySelectorAll(".stat-item h3");

function animateCounter(counter) {
  // Extract number from text (e.g., "84%" -> 84)
  const text = counter.innerText;
  const target = parseInt(text);
  
  if (isNaN(target)) return;
  
  let count = 0;
  const duration = 2000; // 2 seconds
  const steps = 60;
  const increment = target / steps;
  const stepTime = duration / steps;

  const update = () => {
    count += increment;
    if (count >= target) {
      counter.innerText = target + "%";
    } else {
      counter.innerText = Math.floor(count) + "%";
      setTimeout(update, stepTime);
    }
  };

  // Reset to 0 first
  counter.innerText = "0%";
  update();
}

// Trigger when section is visible
const statsSection = document.querySelector(".stats-section");

if (statsSection && counters.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        counters.forEach(counter => {
          // Only animate if not already animated
          if (!counter.dataset.animated) {
            counter.dataset.animated = "true";
            animateCounter(counter);
          }
        });
        observer.disconnect();
      }
    },
    { threshold: 0.4 }
  );

  observer.observe(statsSection);
}
