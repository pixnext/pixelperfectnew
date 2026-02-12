// Cart State
let cart = [];
let currentSlide = 0;
let slideInterval;

// Hero Carousel Images (Natural Landscapes)
const heroImages = [
    'http://static.photos/nature/1024x576/101',
    'http://static.photos/nature/1024x576/102',
    'http://static.photos/nature/1024x576/103',
    'http://static.photos/nature/1024x576/104',
    'http://static.photos/nature/1024x576/105'
];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initHeroCarousel();
    loadCart();
    updateCartUI();
    lucide.createIcons();
});

// Hero Carousel Functions
function initHeroCarousel() {
    const container = document.getElementById('hero-carousel');
    const indicators = document.getElementById('carousel-indicators');
    
    // Create slides
    heroImages.forEach((img, index) => {
        const slide = document.createElement('div');
        slide.className = `hero-slide ${index === 0 ? 'active' : ''}`;
        slide.innerHTML = `<img src="${img}" alt="Landscape ${index + 1}" class="w-full h-full object-cover">`;
        container.appendChild(slide);
        
        // Create indicator
        const indicator = document.createElement('button');
        indicator.className = `w-3 h-3 rounded-full transition-all ${index === 0 ? 'bg-emerald-500 w-8' : 'bg-white/50 hover:bg-white'}`;
        indicator.onclick = () => goToSlide(index);
        indicators.appendChild(indicator);
    });
    
    // Start auto-play
    startSlideTimer();
}

function updateIndicators() {
    const indicators = document.getElementById('carousel-indicators').children;
    Array.from(indicators).forEach((ind, index) => {
        ind.className = `w-3 h-3 rounded-full transition-all ${index === currentSlide ? 'bg-emerald-500 w-8' : 'bg-white/50 hover:bg-white'}`;
    });
}

function goToSlide(index) {
    const slides = document.querySelectorAll('.hero-slide');
    slides[currentSlide].classList.remove('active');
    currentSlide = index;
    slides[currentSlide].classList.add('active');
    updateIndicators();
    resetSlideTimer();
}

function nextSlide() {
    const slides = document.querySelectorAll('.hero-slide');
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % heroImages.length;
    slides[currentSlide].classList.add('active');
    updateIndicators();
    resetSlideTimer();
}

function prevSlide() {
    const slides = document.querySelectorAll('.hero-slide');
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide - 1 + heroImages.length) % heroImages.length;
    slides[currentSlide].classList.add('active');
    updateIndicators();
    resetSlideTimer();
}

function startSlideTimer() {
    slideInterval = setInterval(nextSlide, 5000);
}

function resetSlideTimer() {
    clearInterval(slideInterval);
    startSlideTimer();
}

// Cart Functions
function addToCart(type, name, price, description) {
    const item = {
        id: Date.now(),
        type: type,
        name: name,
        price: price,
        description: description,
        quantity: 1
    };
    
    cart.push(item);
    saveCart();
    updateCartUI();
    showToast(`${name} added to cart!`);
    
    // Update button state if it exists
    lucide.createIcons();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
    showToast('Item removed from cart');
}

function updateCartUI() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartModalItems = document.getElementById('cart-modal-items');
    const cartTotal = document.getElementById('cart-total');
    const cartModalTotal = document.getElementById('cart-modal-total');
    const cartCount = document.getElementById('cart-count');
    const cartCountMobile = document.getElementById('cart-count-mobile');
    const submitBtn = document.getElementById('submit-order-btn');
    
    // Update counts
    const totalItems = cart.length;
    if (totalItems > 0) {
        cartCount.textContent = totalItems;
        cartCountMobile.textContent = totalItems;
        cartCount.classList.remove('hidden');
        cartCountMobile.classList.remove('hidden');
        if (submitBtn) submitBtn.disabled = false;
    } else {
        cartCount.classList.add('hidden');
        cartCountMobile.classList.add('hidden');
        if (submitBtn) submitBtn.disabled = true;
    }
    
    // Calculate total
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    if (cartTotal) cartTotal.textContent = `$${total.toFixed(2)}`;
    if (cartModalTotal) cartModalTotal.textContent = `$${total.toFixed(2)}`;
    
    // Generate HTML for cart items
    let cartHTML = '';
    if (cart.length === 0) {
        cartHTML = `
            <div class="p-8 text-center text-gray-500">
                <i data-lucide="shopping-bag" class="w-12 h-12 mx-auto mb-3 opacity-50"></i>
                <p>Your cart is empty. Add services or products to get started.</p>
            </div>
        `;
    } else {
        cart.forEach((item, index) => {
            cartHTML += `
                <div class="p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors">
                    <div class="flex items-center gap-4">
                        <div class="bg-emerald-500/20 p-2 rounded-lg">
                            <i data-lucide="${item.type === 'service' ? 'camera' : 'shopping-bag'}" class="w-5 h-5 text-emerald-400"></i>
                        </div>
                        <div>
                            <h4 class="text-white font-medium">${item.name}</h4>
                            <p class="text-gray-400 text-sm">${item.description}</p>
                            <p class="text-emerald-400 font-semibold">$${item.price.toFixed(2)}</p>
                        </div>
                    </div>
                    <button onclick="removeFromCart(${index})" class="text-gray-400 hover:text-red-400 transition-colors p-2">
                        <i data-lucide="trash-2" class="w-5 h-5"></i>
                    </button>
                </div>
            `;
        });
    }
    
    if (cartItemsContainer) cartItemsContainer.innerHTML = cartHTML;
    if (cartModalItems) cartModalItems.innerHTML = cartHTML;
    
    // Reinitialize icons
    lucide.createIcons();
}

function saveCart() {
    localStorage.setItem('pixelperfect_cart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('pixelperfect_cart');
    if (saved) {
        cart = JSON.parse(saved);
    }
}

function toggleCart() {
    const modal = document.getElementById('cart-modal');
    const sidebar = document.getElementById('cart-sidebar');
    
    if (modal.classList.contains('hidden')) {
        // Open cart
        modal.classList.remove('hidden');
        setTimeout(() => {
            sidebar.classList.remove('translate-x-full');
        }, 10);
        updateCartUI();
    } else {
        // Close cart
        sidebar.classList.add('translate-x-full');
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 300);
    }
}

function scrollToCart() {
    // Close mobile menu if open
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
        mobileMenu.classList.add('hidden');
    }
    
    // Close cart modal if open
    const cartModal = document.getElementById('cart-modal');
    if (cartModal && !cartModal.classList.contains('hidden')) {
        toggleCart();
    }
    
    // Scroll to cart section
    document.getElementById('cart').scrollIntoView({ behavior: 'smooth' });
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
}

// Gallery Scroll Functions
function scrollGallery(category, direction) {
    const container = document.getElementById(`${category}-gallery`);
    const scrollAmount = 300;
    container.scrollBy({
        left: direction * scrollAmount,
        behavior: 'smooth'
    });
}

// Lightbox Functions
function openLightbox(src) {
    const lightbox = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    img.src = src;
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
}

// Form Submission
function submitOrder(event) {
    event.preventDefault();
    
    if (cart.length === 0) {
        showToast('Please add items to your cart first');
        return;
    }
    
    const name = document.getElementById('customer-name').value;
    const email = document.getElementById('customer-email').value;
    const phone = document.getElementById('customer-phone').value;
    const notes = document.getElementById('customer-notes').value;
    
    // Generate order summary
    let orderDetails = `New Order from PixelPerfect Studio\n\n`;
    orderDetails += `Customer: ${name}\n`;
    orderDetails += `Email: ${email}\n`;
    orderDetails += `Phone: ${phone}\n\n`;
    orderDetails += `Order Items:\n`;
    
    cart.forEach((item, index) => {
        orderDetails += `${index + 1}. ${item.name} - $${item.price.toFixed(2)}\n`;
        orderDetails += `   ${item.description}\n`;
    });
    
    orderDetails += `\nTotal: $${cart.reduce((sum, item) => sum + item.price, 0).toFixed(2)}\n`;
    orderDetails += `\nNotes: ${notes || 'None'}\n`;
    
    // Create mailto link
    const subject = encodeURIComponent(`New Order from ${name}`);
    const body = encodeURIComponent(orderDetails);
    const mailtoLink = `mailto:info@pixelperfect.com?subject=${subject}&body=${body}`;
    
    // Open email client
    window.location.href = mailtoLink;
    
    // Clear cart after submission
    cart = [];
    saveCart();
    updateCartUI();
    showToast('Order submitted! Opening email client...');
    
    // Reset form
    document.getElementById('order-form').reset();
}

// Toast Notification
function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toastMessage.textContent = message;
    toast.classList.remove('translate-y-20', 'opacity-0');
    
    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 3000);
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('shadow-lg');
    } else {
        navbar.classList.remove('shadow-lg');
    }
});