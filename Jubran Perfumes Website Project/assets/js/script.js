// Jubran Perfumes - Custom JavaScript

// Global Variables
let cart = JSON.parse(localStorage.getItem('jubranCart')) || [];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize Application
function initializeApp() {
    updateCartBadge();
    setupEventListeners();
    loadCartItems();
    setupFilters();
}

// Setup Event Listeners
function setupEventListeners() {
    // Add to Cart Buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', handleAddToCart);
    });

    // Contact Form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }

    // Login Forms
    const signinForm = document.getElementById('signinForm');
    const signupForm = document.getElementById('signupForm');
    
    if (signinForm) {
        signinForm.addEventListener('submit', handleSignIn);
    }
    
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignUp);
    }

    // Cart Actions
    setupCartEventListeners();
    
    // Coupon
    const applyCouponBtn = document.getElementById('applyCoupon');
    if (applyCouponBtn) {
        applyCouponBtn.addEventListener('click', applyCoupon);
    }
}

// Handle Add to Cart
function handleAddToCart(e) {
    e.preventDefault();
    
    const button = e.target.closest('.add-to-cart');
    const productName = button.getAttribute('data-product');
    const productPrice = parseFloat(button.getAttribute('data-price'));
    
    // Create product object
    const product = {
        id: generateProductId(productName),
        name: productName,
        price: productPrice,
        quantity: 1,
        image: button.closest('.card').querySelector('img').src
    };
    
    // Add to cart
    addToCart(product);
    
    // Show success message
    showNotification('تم إضافة المنتج إلى السلة بنجاح!', 'success');
    
    // Update button temporarily
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check me-2"></i>تم الإضافة';
    button.classList.add('btn-success');
    button.classList.remove('btn-primary');
    
    setTimeout(() => {
        button.innerHTML = originalText;
        button.classList.add('btn-primary');
        button.classList.remove('btn-success');
    }, 2000);
}

// Add Product to Cart
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(product);
    }
    
    localStorage.setItem('jubranCart', JSON.stringify(cart));
    updateCartBadge();
}

// Update Cart Badge
function updateCartBadge() {
    const badge = document.getElementById('cartBadge') || document.querySelector('.badge');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = totalItems;
        
        if (totalItems > 0) {
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }
}

// Load Cart Items
function loadCartItems() {
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        if (emptyCart) emptyCart.style.display = 'block';
        cartItemsContainer.innerHTML = '';
    } else {
        if (emptyCart) emptyCart.style.display = 'none';
        
        let cartHTML = '';
        cart.forEach((item, index) => {
            cartHTML += `
                <div class="cart-item d-flex align-items-center">
                    <img src="${item.image}" alt="${item.name}" class="me-3" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;">
                    <div class="flex-grow-1">
                        <h6 class="mb-1">${item.name}</h6>
                        <p class="text-muted mb-0">$${item.price}</p>
                    </div>
                    <div class="quantity-control me-3">
                        <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                        <span class="mx-2">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                    </div>
                    <div class="me-3">
                        <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
                    </div>
                    <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });
        
        cartItemsContainer.innerHTML = cartHTML;
    }
    
    updateCartSummary();
}

// Update Quantity
function updateQuantity(index, change) {
    if (cart[index]) {
        cart[index].quantity += change;
        
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        
        localStorage.setItem('jubranCart', JSON.stringify(cart));
        loadCartItems();
        updateCartBadge();
    }
}

// Remove from Cart
function removeFromCart(index) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
        cart.splice(index, 1);
        localStorage.setItem('jubranCart', JSON.stringify(cart));
        loadCartItems();
        updateCartBadge();
        showNotification('تم حذف المنتج من السلة', 'info');
    }
}

// Update Cart Summary
function updateCartSummary() {
    const subtotalElement = document.getElementById('subtotal');
    const shippingElement = document.getElementById('shipping');
    const taxElement = document.getElementById('tax');
    const totalElement = document.getElementById('total');
    const itemCountElement = document.getElementById('itemCount');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (!subtotalElement) return;
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 0 ? 10 : 0;
    const tax = subtotal * 0.05; // 5% tax
    const total = subtotal + shipping + tax;
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    shippingElement.textContent = subtotal > 100 ? 'مجاني' : `$${shipping.toFixed(2)}`;
    taxElement.textContent = `$${tax.toFixed(2)}`;
    totalElement.textContent = `$${total.toFixed(2)}`;
    
    if (itemCountElement) {
        itemCountElement.textContent = itemCount;
    }
    
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0;
    }
}

// Setup Cart Event Listeners
function setupCartEventListeners() {
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
}

// Handle Checkout
function handleCheckout() {
    if (cart.length === 0) {
        showNotification('السلة فارغة!', 'warning');
        return;
    }
    
    // Simulate checkout process
    showNotification('جاري معالجة الطلب...', 'info');
    
    setTimeout(() => {
        alert('شكراً لك! تم إرسال طلبك بنجاح. سيتم التواصل معك قريباً.');
        cart = [];
        localStorage.removeItem('jubranCart');
        updateCartBadge();
        loadCartItems();
    }, 2000);
}

// Apply Coupon
function applyCoupon() {
    const couponInput = document.getElementById('coupon');
    const couponCode = couponInput.value.trim().toUpperCase();
    
    const validCoupons = {
        'JUBRAN10': 10,
        'WELCOME15': 15,
        'SAVE20': 20
    };
    
    if (validCoupons[couponCode]) {
        showNotification(`تم تطبيق كود الخصم! خصم ${validCoupons[couponCode]}%`, 'success');
        // Apply discount logic here
    } else {
        showNotification('كود الخصم غير صحيح', 'error');
    }
    
    couponInput.value = '';
}

// Handle Contact Form
function handleContactForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
    // Simulate form submission
    showNotification('جاري إرسال الرسالة...', 'info');
    
    setTimeout(() => {
        showNotification('شكراً لتواصلك معنا! سنقوم بالرد عليك قريباً.', 'success');
        e.target.reset();
    }, 1500);
}

// Handle Sign In
function handleSignIn(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Simulate login
    showNotification('جاري تسجيل الدخول...', 'info');
    
    setTimeout(() => {
        showNotification('تم تسجيل الدخول بنجاح!', 'success');
        // Redirect to dashboard or home
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }, 2000);
}

// Handle Sign Up
function handleSignUp(e) {
    e.preventDefault();
    
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
        showNotification('كلمات المرور غير متطابقة!', 'error');
        return;
    }
    
    // Simulate registration
    showNotification('جاري إنشاء الحساب...', 'info');
    
    setTimeout(() => {
        showNotification('تم إنشاء الحساب بنجاح!', 'success');
        // Switch to signin tab
        document.getElementById('signin-tab').click();
    }, 2000);
}

// Setup Product Filters
function setupFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const priceFilter = document.getElementById('priceFilter');
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterProducts);
    }
    
    if (priceFilter) {
        priceFilter.addEventListener('change', filterProducts);
    }
}

// Filter Products
function filterProducts() {
    const categoryFilter = document.getElementById('categoryFilter');
    const priceFilter = document.getElementById('priceFilter');
    
    if (!categoryFilter || !priceFilter) return;
    
    const selectedCategory = categoryFilter.value;
    const selectedPriceRange = priceFilter.value;
    
    const products = document.querySelectorAll('.product-item');
    
    products.forEach(product => {
        const productCategory = product.getAttribute('data-category');
        const productPrice = parseFloat(product.getAttribute('data-price'));
        
        let showProduct = true;
        
        // Category filter
        if (selectedCategory !== 'all' && productCategory !== selectedCategory) {
            showProduct = false;
        }
        
        // Price filter
        if (selectedPriceRange !== 'all') {
            switch (selectedPriceRange) {
                case 'low':
                    if (productPrice >= 100) showProduct = false;
                    break;
                case 'medium':
                    if (productPrice < 100 || productPrice > 200) showProduct = false;
                    break;
                case 'high':
                    if (productPrice <= 200) showProduct = false;
                    break;
            }
        }
        
        product.style.display = showProduct ? 'block' : 'none';
    });
}

// Toggle Password Visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Show Notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'error' ? 'danger' : type} position-fixed`;
    notification.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    notification.textContent = message;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Add animation
    notification.classList.add('animate-fade-in');
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Generate Product ID
function generateProductId(productName) {
    return productName.replace(/\s+/g, '-').toLowerCase();
}

// Utility Functions
function formatPrice(price) {
    return `$${price.toFixed(2)}`;
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\+]?[1-9][\d]{0,15}$/;
    return re.test(phone);
}

// Smooth Scrolling
function smoothScrollTo(target) {
    document.querySelector(target).scrollIntoView({
        behavior: 'smooth'
    });
}

// Back to Top Button (if needed)
function addBackToTopButton() {
    const backToTop = document.createElement('button');
    backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
    backToTop.className = 'btn btn-primary position-fixed';
    backToTop.style.cssText = `
        bottom: 20px;
        right: 20px;
        z-index: 9998;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        display: none;
    `;
    
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTop.style.display = 'block';
        } else {
            backToTop.style.display = 'none';
        }
    });
    
    document.body.appendChild(backToTop);
}

// Initialize back to top button
addBackToTopButton();