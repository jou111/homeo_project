//script.js

// DOM Elements
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const sidebar = document.querySelector('.sidebar');
const sidebarOverlay = document.querySelector('.sidebar-overlay');
const submenuItems = document.querySelectorAll('.submenu > a');
const cartCount = document.getElementById('cart-count');
const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('searchInput');
const searchInputWrapper = document.getElementById('searchInputWrapper');
const sortSelect = document.getElementById('sort-by');
const categorySelect = document.getElementById('category-filter');
const checkoutBtn = document.querySelector('.checkout-btn');
const checkoutModal = document.getElementById('checkoutModal');
const checkoutClose = document.getElementById('checkoutClose');
const nextToPayment = document.getElementById('nextToPayment');
const backToShipping = document.getElementById('backToShipping');
const placeOrder = document.getElementById('placeOrder');
const returnToShop = document.getElementById('returnToShop');
const checkoutSteps = document.querySelectorAll('.checkout-step');
const checkoutForms = document.querySelectorAll('.checkout-form');
const clearCartBtn = document.querySelector('.clear-cart-btn');

let allProductCards = [];

// Initialize the page
document.addEventListener('DOMContentLoaded', function () {
    updateCartCount();
    initEventListeners();
    highlightCurrentPage();
    setupQuantityControls();
    initCartPage();
    initCheckout();
    setupProductLinks();
    loadProductDetails();

    // بعد تحميل العناصر بس بنخزن كل المنتجات الأصلية
    setTimeout(() => {
        const productGrid = document.querySelector('.products-grid');
        if (productGrid) {
            // هنا نخزن كل الكروت الأصلية قبل أي فلترة
            const originalCards = document.querySelectorAll('.products-grid .product-card');
            allProductCards = Array.from(document.querySelectorAll('.products-grid .product-card')).map(card => card.outerHTML);
            const urlParams = new URLSearchParams(window.location.search);
            const category = urlParams.get('category');
            if (category && categorySelect) {
                categorySelect.value = category;
                filterProducts(category); // فلترة أول مرة حسب الرابط
            } else {
                filterProducts(); // لو مفيش فلترة، اعرض الكل
            }
        }
    }, 0);
});

function setupProductLinks() {
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.closest('.add-to-cart')) {
                const productId = this.getAttribute('data-id');
                window.location.href = `product-detail.html?id=${productId}`;
            }
        });
    });
}

// Initialize event listeners
function initEventListeners() {
    // Mobile menu toggle
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    }
    
    // Close sidebar when clicking overlay
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', closeMobileMenu);
    }
    
    // Search functionality
    if (searchInput) {
        searchInput.addEventListener('input', handleSearchInput);
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', toggleSearch);
    }
    
    // Submenu toggle
    submenuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            this.parentElement.classList.toggle('active');
        });
    });
    
    // Sort and filter changes
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            const selectedCategory = categorySelect ? categorySelect.value : 'all';
            filterProducts(selectedCategory);
        });
    }
    
    if (categorySelect) {
        categorySelect.addEventListener('change', () => {
            const selectedCategory = categorySelect.value;
            console.log("Category changed to:", selectedCategory);
            
            // بدلاً من تحديث التاريخ، نقوم بإعادة توجيه المستخدم إلى الصفحة مع المعلمة الجديدة
            // هذا يضمن إعادة تحميل الصفحة وتطبيق الفلتر بشكل صحيح
            const baseUrl = window.location.pathname;
            let newUrl;
            
            if (selectedCategory === 'all') {
                newUrl = baseUrl;
            } else {
                newUrl = `${baseUrl}?category=${selectedCategory}`;
            }
            
            console.log("Redirecting to:", newUrl);
            window.location.href = newUrl;
        });
    }

    // Add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', addToCart);
    });

    // Category cards in homepage
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('data-category');
            window.location.href = `products.html?category=${category}`;
        });
    });

    // Clear cart button
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }

    // Thumbnail image clicks
    document.querySelectorAll('.thumbnail-images img').forEach(thumb => {
        thumb.addEventListener('click', function() {
            const mainImage = document.getElementById('main-product-image');
            mainImage.src = this.src;
        });
    });

    const productsGrid = document.querySelector('.products-grid');
    if (productsGrid) {
        productsGrid.addEventListener('click', function (e) {
            const button = e.target.closest('.add-to-cart');
            if (button) {
                addToCart.call(button, e);
            }
        });
    }
}

// Setup product links to detail page
function setupProductLinks() {
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', function(e) {
            // Don't redirect if clicking on add to cart button or its children
            if (!e.target.closest('.add-to-cart')) {
                const productId = this.getAttribute('data-id');
                window.location.href = `product-detail.html?id=${productId}`;
            }
        });
    });
}

// Load product details on product detail page
function loadProductDetails() {
    if (window.location.pathname.includes('product-detail.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        
        if (productId) {
            const productElement = document.querySelector(`.product-data[data-id="${productId}"]`);
            
            if (productElement) {
                const mainImage = document.getElementById('main-product-image');
                const thumbnailsContainer = document.querySelector('.thumbnail-images');
                
                // Set main product info
                document.getElementById('product-name').textContent = productElement.querySelector('.product-name').textContent;
                document.getElementById('product-price').textContent = `${parseFloat(productElement.querySelector('.product-price').textContent).toFixed(2)} EGP`;
                
                const oldPrice = productElement.querySelector('.product-old-price');
                if (oldPrice) {
                    document.querySelector('.old-price').textContent = `${parseFloat(oldPrice.textContent).toFixed(2)} EGP`;
                    document.querySelector('.old-price').style.display = 'inline';
                }
                
                document.getElementById('product-description').textContent = productElement.querySelector('.product-description').textContent;
                
                // Set images using Swiper
                const images = productElement.querySelectorAll('.product-images img');
                const mainWrapper = document.getElementById('main-swiper-wrapper');
                const thumbWrapper = document.getElementById('thumb-swiper-wrapper');

                mainWrapper.innerHTML = '';
                thumbWrapper.innerHTML = '';

                images.forEach((img, index) => {
                    const mainSlide = document.createElement('div');
                    mainSlide.className = 'swiper-slide';
                    mainSlide.innerHTML = `<img src="${img.src}" alt="${img.alt}">`;
                    mainWrapper.appendChild(mainSlide);

                    const thumbSlide = document.createElement('div');
                    thumbSlide.className = 'swiper-slide';
                    thumbSlide.innerHTML = `<img src="${img.src}" alt="${img.alt}">`;
                    thumbWrapper.appendChild(thumbSlide);
                });

                // بعد تحميل الصور، فعل Swiper
                const thumbSwiper = new Swiper('.thumb-swiper', {
                    spaceBetween: 10,
                    slidesPerView: 3,
                    freeMode: true,
                    watchSlidesProgress: true,
                    breakpoints: {
                        768: { slidesPerView: 4 }
                    }
                });

                const mainSwiper = new Swiper('.main-swiper', {
                    spaceBetween: 10,
                    navigation: {
                        nextEl: '.swiper-button-next',
                        prevEl: '.swiper-button-prev',
                    },
                    thumbs: {
                        swiper: thumbSwiper
                    }
                });
                
                // Set details list
                const detailsList = document.getElementById('product-details-list');
                detailsList.innerHTML = '';
                const details = productElement.querySelectorAll('.product-details li');
                details.forEach(detail => {
                    const li = document.createElement('li');
                    li.textContent = detail.textContent;
                    detailsList.appendChild(li);
                });
                
                // Update add to cart button
                const addToCartBtn = document.querySelector('.add-to-cart');
                if (addToCartBtn) {
                    addToCartBtn.setAttribute('data-id', productId);
                }

                loadRelatedProducts(productId);
            }
        }
    }
}

function loadRelatedProducts(currentProductId) {
    const relatedProductsGrid = document.getElementById('related-products-grid');
    if (!relatedProductsGrid) return;

    // مسح المحتوى الحالي
    relatedProductsGrid.innerHTML = '';

    // تحميل جميع المنتجات ما عدا المنتج الحالي
    const allProducts = document.querySelectorAll('#products-data .product-data');
    
    allProducts.forEach(product => {
        const productId = product.getAttribute('data-id');
        if (productId !== currentProductId) {
            const productCard = createProductCard(product);
            relatedProductsGrid.appendChild(productCard);
        }
    });

    // إعداد أحداث النقر على المنتجات
    setupProductLinks();
}

function createProductCard(productElement) {
    const productId = productElement.getAttribute('data-id');
    const category = productElement.getAttribute('data-category');
    const name = productElement.querySelector('.product-name').textContent;
    const price = productElement.querySelector('.product-price').textContent;
    const oldPriceElement = productElement.querySelector('.product-old-price');
    const image = productElement.querySelector('.product-images img').src;

    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-id', productId);
    card.setAttribute('data-category', category);

    let priceHtml = `<span class="price">${parseFloat(price).toFixed(2)} EGP</span>`;
    if (oldPriceElement) {
        const oldPrice = oldPriceElement.textContent;
        priceHtml = `
            <span class="old-price">${parseFloat(oldPrice).toFixed(2)} EGP</span>
            <span class="price">${parseFloat(price).toFixed(2)} EGP</span>
        `;
    }

    card.innerHTML = `
        <div class="product-image">
            <img src="${image}" alt="${name}">
        </div>
        <div class="product-info">
            <h3 class="product-title">${name}</h3>
            <div class="product-price">
                <div>${priceHtml}</div>
            </div>
        </div>
    `;

    return card;
}

// Toggle mobile menu
function toggleMobileMenu() {
    document.body.classList.toggle('sidebar-open');
    sidebar.classList.toggle('active');
    
    if (sidebar.classList.contains('active')) {
        mobileMenuBtn.innerHTML = '<i class="fas fa-times"></i>';
    } else {
        mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
    }
}

// Close mobile menu
function closeMobileMenu() {
    document.body.classList.remove('sidebar-open');
    sidebar.classList.remove('active');
    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
}

// Update cart count
function updateCartCount() {
    if (cartCount) {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

function getPriceFromCard(card) {
    const priceEl = card.querySelector('.price');
    if (!priceEl) return Infinity;
    return parseFloat(priceEl.textContent.replace('$', '').trim()) || Infinity;
}

function filterProducts(forceCategory = null) {
    const sortValue = sortSelect ? sortSelect.value : 'default';
    let categoryValue = forceCategory !== null
        ? forceCategory
        : (categorySelect && categorySelect.value) ? categorySelect.value : 'all';

    console.log("Filtering by category:", categoryValue);

    // تأكد من أن categoryValue هو نص، لأنه يمكن أن يكون رقمًا من URL
    categoryValue = categoryValue.toString().trim();

    // احصل على العناصر الفعلية من الصفحة بدلاً من استخدام allProductCards
    const productCards = document.querySelectorAll('.product-card');
    
    // فلترة حسب التصنيف
    productCards.forEach(card => {
        const productCategory = card.getAttribute('data-category') || '';
        const productCategoryId = card.getAttribute('data-id') || '';
        
        console.log(`Product: ${card.querySelector('.product-title')?.textContent}, Category: ${productCategory}, ID: ${productCategoryId}`);
        
        if (categoryValue === 'all' || 
            productCategory.toLowerCase() === categoryValue.toLowerCase() || 
            productCategoryId === categoryValue) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });

    // ترتيب حسب القيمة - تطبيق الترتيب على العناصر المرئية فقط
    const productGrid = document.querySelector('.products-grid');
    if (productGrid && sortValue !== 'default') {
        const visibleCards = Array.from(productCards).filter(card => card.style.display !== 'none');
        
        switch (sortValue) {
            case 'price-low':
                visibleCards.sort((a, b) => getPriceFromCard(a) - getPriceFromCard(b));
                break;
            case 'price-high':
                visibleCards.sort((a, b) => getPriceFromCard(b) - getPriceFromCard(a));
                break;
            case 'name-asc':
                visibleCards.sort((a, b) =>
                    a.querySelector('.product-title')?.textContent.localeCompare(
                        b.querySelector('.product-title')?.textContent
                    )
                );
                break;
            case 'name-desc':
                visibleCards.sort((a, b) =>
                    b.querySelector('.product-title')?.textContent.localeCompare(
                        a.querySelector('.product-title')?.textContent
                    )
                );
                break;
        }
        
        // إعادة ترتيب العناصر في DOM
        visibleCards.forEach(card => {
            productGrid.appendChild(card);
        });
    }
}

// Helper function to get category from URL
function getCategoryFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('category');
}

// Add to cart function
function addToCart(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const productId = parseInt(this.getAttribute('data-id'));
    const product = products[productId];
    
    if (!product) return;
    
    // Get selected options
    const selectedSize = document.querySelector('input[name="size"]:checked')?.value || 'M';
    const selectedColor = document.querySelector('input[name="color"]:checked')?.value || 'Default';
    const quantity = parseInt(document.getElementById('quantity')?.value) || 1;
    
    // تأكد من أن السعر هو رقم
    let productPrice = parseFloat(product.price);
    if (isNaN(productPrice)) {
        productPrice = parseFloat(product.price.toString().replace(/[^\d.]/g, ''));
        if (isNaN(productPrice)) {
            console.error("Invalid price format:", product.price);
            productPrice = 0;
        }
    }
    
    console.log(`Adding product to cart - ID: ${productId}, Name: ${product.name}, Original Price: ${product.price}, Parsed Price: ${productPrice}`);
    
    // Get product details
    const cartProduct = {
        id: productId,
        name: product.name,
        price: productPrice,
        image: product.images[0],
        quantity: quantity,
        size: selectedSize,
        color: selectedColor
    };
    
    // Get or initialize cart
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if product already in cart
    const existingItemIndex = cart.findIndex(item => 
        item.id === productId && 
        item.size === selectedSize && 
        item.color === selectedColor
    );
    
    if (existingItemIndex >= 0) {
        console.log(`Updating existing item in cart - Name: ${product.name}, Current quantity: ${cart[existingItemIndex].quantity}, Adding: ${quantity}`);
        cart[existingItemIndex].quantity += quantity;
        // تأكد من أن السعر محدث ومصحح
        cart[existingItemIndex].price = productPrice;
    } else {
        console.log(`Adding new item to cart - Name: ${product.name}, Price: ${productPrice}, Quantity: ${quantity}`);
        cart.push(cartProduct);
    }
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart count
    updateCartCount();
    
    // Change button style temporarily
    const button = this;
    const originalHTML = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check"></i> Added!';
    button.style.backgroundColor = '#4CAF50';
    
    setTimeout(() => {
        button.innerHTML = originalHTML;
        button.style.backgroundColor = '';
    }, 2000);
    
    // Pulse animation for cart count
    if (cartCount) {
        cartCount.style.transform = 'scale(1.5)';
        setTimeout(() => {
            cartCount.style.transform = 'scale(1)';
        }, 300);
    }
    
    // Update cart page if we're on it
    if (document.getElementById('cart-items-list')) {
        displayCartItems();
    }
}

// Quantity controls functionality
function setupQuantityControls() {
    const quantityInput = document.getElementById('quantity');
    const minusBtn = document.querySelector('.quantity-minus');
    const plusBtn = document.querySelector('.quantity-plus');

    if (minusBtn && plusBtn && quantityInput) {
        minusBtn.addEventListener('click', (e) => {
            e.preventDefault();
            let currentValue = parseInt(quantityInput.value);
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
            }
        });

        plusBtn.addEventListener('click', (e) => {
            e.preventDefault();
            let currentValue = parseInt(quantityInput.value);
            quantityInput.value = currentValue + 1;
        });
    }
}

// Display cart items
function displayCartItems() {
    const cartItemsList = document.getElementById('cart-items-list');
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // سجل محتويات السلة الكاملة لأغراض التصحيح
    console.log("==== DISPLAYING CART ITEMS ====");
    console.log("Cart items count:", cart.length);
    console.log("Cart items full data:", JSON.stringify(cart));
    
    if (cart.length === 0) {
        showEmptyCartMessage();
        updateCartSummaryEGP(0);
        return;
    }
    
    // تأكد من تفريغ العربة قبل إضافة العناصر الجديدة
    cartItemsList.innerHTML = '';
    
    let subtotal = 0;
    
    cart.forEach((item, index) => {
        // تأكد من أن السعر هو قيمة رقمية
        let price = parseFloat(item.price);
        if (isNaN(price)) {
            // إذا كان السعر يحتوي على نص، حاول استخراج الرقم منه
            price = parseFloat(item.price.toString().replace(/[^\d.]/g, ''));
            if (isNaN(price)) {
                console.error("Invalid price for item:", item);
                price = 0;
            }
        }
        
        const itemTotal = price * item.quantity;
        subtotal += itemTotal;
        
        console.log(`Item ${index} - Name: ${item.name}, Price: ${price}, Quantity: ${item.quantity}, Total: ${itemTotal}`);
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.dataset.index = index;
        cartItem.innerHTML = `
            <div class="cart-item-product">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-header">
                        <h3 class="cart-item-title">${item.name}</h3>
                        <button class="cart-item-remove" 
                             data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    <div class="item-options">
                        <span class="cart-item-size">Size: ${item.size}</span>
                        <span class="cart-item-color">Color: ${item.color}</span>
                    </div>
                </div>
            </div>
            <div class="cart-item-price">${price.toFixed(2)} EGP</div>
            <div class="cart-item-quantity">
                <div class="quantity-control">
                    <button type="button" class="quantity-btn quantity-minus" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">-</button>
                    <input type="number" value="${item.quantity}" min="1" max="10" 
                           data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">
                    <button type="button" class="quantity-btn quantity-plus" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">+</button>
                </div>
            </div>
            <div class="cart-item-total">${itemTotal.toFixed(2)} EGP</div>
            <div class="cart-item-remove mobile-remove" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">
                <i class="fas fa-times"></i>
            </div>
        `;
        cartItemsList.appendChild(cartItem);
    });
    
    updateCartSummaryEGP(subtotal);
    setupCartItemEvents();
}

// Setup events for cart items
function setupCartItemEvents() {
    // Quantity change
    document.querySelectorAll('.cart-item-quantity input').forEach(input => {
        input.addEventListener('change', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            const newQuantity = parseInt(this.value);
            
            updateCartItemQuantity(id, size, color, newQuantity);
        });
    });
    
    // Plus button
    document.querySelectorAll('.quantity-plus').forEach(button => {
        button.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            const input = this.parentNode.querySelector('input');
            let value = parseInt(input.value) || 1;
            
            if (value < 10) {
                value++;
                input.value = value;
                updateCartItemQuantity(id, size, color, value);
            }
        });
    });
    
    // Minus button
    document.querySelectorAll('.quantity-minus').forEach(button => {
        button.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            const input = this.parentNode.querySelector('input');
            let value = parseInt(input.value) || 2;
            
            if (value > 1) {
                value--;
                input.value = value;
                updateCartItemQuantity(id, size, color, value);
            }
        });
    });
    
    // Remove item
    document.querySelectorAll('.cart-item-remove').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const id = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            
            removeCartItem(id, size, color);
        });
    });
}

function updateCartItemQuantity(id, size, color, newQuantity) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => 
        item.id === id && 
        item.size === size && 
        item.color === color
    );
    
    if (itemIndex >= 0 && newQuantity > 0) {
        // تأكد من أن السعر رقمي قبل تحديث الكمية
        let price = parseFloat(cart[itemIndex].price);
        if (isNaN(price)) {
            price = parseFloat(cart[itemIndex].price.toString().replace(/[^\d.]/g, ''));
            if (isNaN(price)) {
                console.error("Invalid price for item:", cart[itemIndex]);
                price = 0;
            }
            // تحديث السعر في العربة
            cart[itemIndex].price = price;
        }
        
        console.log(`Updating quantity - Item: ${cart[itemIndex].name}, New Quantity: ${newQuantity}, Price: ${price}`);
        
        cart[itemIndex].quantity = newQuantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // حساب المجموع الجديد للسلة
        let subtotal = 0;
        cart.forEach(item => {
            const itemPrice = parseFloat(item.price);
            if (!isNaN(itemPrice)) {
                subtotal += itemPrice * item.quantity;
            }
        });
        
        // تحديث واجهة المستخدم
        displayCartItems();
        updateCartCount();
        updateCartSummaryEGP(subtotal);
    } else if (newQuantity <= 0) {
        removeCartItem(id, size, color);
    }
}

function removeCartItem(id, size, color) {
    console.log("Removing item:", id, size, color); 

    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    cart = cart.filter(item =>
        !(
            item.id === id &&
            item.size.toLowerCase().trim() === size.toLowerCase().trim() &&
            item.color.toLowerCase().trim() === color.toLowerCase().trim()
        )
    );

    localStorage.setItem('cart', JSON.stringify(cart));
    
    // حساب المجموع الجديد للسلة بعد حذف المنتج
    let subtotal = 0;
    cart.forEach(item => {
        const itemPrice = parseFloat(item.price);
        if (!isNaN(itemPrice)) {
            subtotal += itemPrice * item.quantity;
        }
    });
    
    // تحديث واجهة المستخدم
    displayCartItems();
    updateCartCount();
    updateCartSummaryEGP(subtotal);

    if (cart.length === 0) {
        showEmptyCartMessage();
    } else {
        showToast('Item removed from cart');
    }
}

/*function removeCartItem(id, size, color) {
    console.log('Attempting to remove:', id, size, color);

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => 
        !(item.id === id && 
        item.size === size && 
        item.color === color)
    );
    
    localStorage.setItem('cart', JSON.stringify(cart));
    displayCartItems();
    updateCartCount();
    
    if (cart.length === 0) {
        showEmptyCartMessage();
    } else {
        showToast('Item removed from cart');
    }
}*/

function showEmptyCartMessage() {
    const cartItemsList = document.getElementById('cart-items-list');
    cartItemsList.innerHTML = `
        <div class="empty-cart-message">
            <p>Your cart is currently empty.</p>
            <a href="/products/" class="btn">Continue Shopping</a>
        </div>
    `;
    updateCartSummaryEGP(0);
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// Initialize cart page
function initCartPage() {
    console.log("Initializing cart page...");
    
    // التأكد من وجود كائن السلة في التخزين المحلي
    let cart;
    try {
        cart = JSON.parse(localStorage.getItem('cart'));
        if (!cart || !Array.isArray(cart)) {
            console.log("Cart not found or invalid, creating new cart");
            cart = [];
            localStorage.setItem('cart', JSON.stringify(cart));
        }
    } catch (error) {
        console.error("Error parsing cart:", error);
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
    }
    
    // تسجيل محتويات السلة لأغراض التصحيح
    console.log("Current cart contents:", JSON.stringify(cart));
    
    // حساب مجموع السلة لتحديث الملخص
    let subtotal = 0;
    cart.forEach(item => {
        let price = parseFloat(item.price);
        if (isNaN(price)) {
            price = parseFloat(item.price.toString().replace(/[^\d.]/g, ''));
            if (isNaN(price)) {
                price = 0;
            }
        }
        subtotal += price * item.quantity;
    });
    
    // تحديث صفحة السلة
    if (document.getElementById('cart-items-list')) {
        if (cart.length === 0) {
            console.log("Cart is empty, showing empty message");
            showEmptyCartMessage();
            updateCartSummaryEGP(0);
        } else {
            console.log("Cart has items, displaying them:", cart.length);
            // تفريغ محتويات العربة الحالية أولاً
            document.getElementById('cart-items-list').innerHTML = '';
            // عرض محتويات السلة
            displayCartItems();
            // تحديث ملخص الطلب
            updateCartSummaryEGP(subtotal);
        }
    }
    
    // ربط حدث النقر بزر مسح السلة
    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) {
        console.log("Adding event listener to clear cart button");
        clearCartBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            clearCart();
            return false;
        });
    }
    
    // تحديث عداد السلة
    updateCartCount();
}

// Completely purge the cart and reload the page
function purgeCart() {
    console.log("Purging cart completely...");
    
    try {
        // Clear all storage
        localStorage.clear();
        sessionStorage.clear();
        
        // Clear all cookies
        var cookies = document.cookie.split(";");
        for (var i = 0; i < cookies.length; i++) {
            var cookie = cookies[i];
            var eqPos = cookie.indexOf("=");
            var name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
            document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
        }
        
        // Set an empty cart
        localStorage.setItem('cart', JSON.stringify([]));
        
        // Show toast and reload
        showToast("Cart has been completely cleared!");
        
        // Force reload the page
        setTimeout(function() {
            window.location.href = window.location.pathname;
        }, 500);
        
    } catch (error) {
        console.error("Error purging cart:", error);
    }
    
    return false;
}

// Replace the clear cart function with the purge cart function
function clearCart() {
    return purgeCart();
}

// Handle search input
function handleSearchInput(e) {
    const query = e.target.value.toLowerCase().trim();
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        const productName = card.querySelector('.product-title').textContent.toLowerCase();
        if (productName.includes(query)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Toggle search bar
function toggleSearch(e) {
    e.stopPropagation();
    document.querySelector('.search').classList.toggle('active');
    
    if (document.querySelector('.search').classList.contains('active')) {
        searchInput.focus();
    } else {
        searchInput.value = '';
        // Reset product display if on products page
        const productCards = document.querySelectorAll('.product-card');
        productCards.forEach(card => {
            card.style.display = 'block';
        });
    }
}

// Highlight current page in navigation
function highlightCurrentPage() {
    const currentUrl = window.location.pathname;
    const navLinks = document.querySelectorAll('nav ul li a, .sidebar ul li a');
    
    navLinks.forEach(link => {
        // Get the path from href
        const linkPath = link.getAttribute('href');
        
        // Check if the link href matches the current URL
        if (linkPath && (linkPath === currentUrl || 
            (currentUrl === '/' && linkPath === '/') || 
            (currentUrl.includes(linkPath) && linkPath !== '/'))) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Initialize checkout modal
function initCheckout() {
    console.log("Initializing checkout");
    
    // الحصول على العناصر مباشرة بدلاً من الاعتماد على المتغيرات العامة
    const checkoutButton = document.querySelector('.checkout-btn');
    const checkoutCloseButton = document.getElementById('checkoutClose');
    const nextToPaymentButton = document.getElementById('nextToPayment');
    const backToShippingButton = document.getElementById('backToShipping');
    const placeOrderButton = document.getElementById('placeOrder');
    const returnToShopButton = document.getElementById('returnToShop');
    
    console.log("Checkout Elements:", {
        "Checkout Button": checkoutButton ? "Found" : "Not found",
        "Close Button": checkoutCloseButton ? "Found" : "Not found",
        "Next Button": nextToPaymentButton ? "Found" : "Not found",
        "Back Button": backToShippingButton ? "Found" : "Not found",
        "Place Order Button": placeOrderButton ? "Found" : "Not found",
        "Return Button": returnToShopButton ? "Found" : "Not found"
    });
    
    if (checkoutButton) {
        checkoutButton.addEventListener('click', function() {
            console.log("Checkout button clicked");
            openCheckout();
        });
    }
    
    if (checkoutCloseButton) {
        checkoutCloseButton.addEventListener('click', function() {
            console.log("Close button clicked");
            closeCheckout();
        });
    }
    
    if (nextToPaymentButton) {
        nextToPaymentButton.addEventListener('click', function() {
            console.log("Next to payment button clicked");
            goToPayment();
        });
    }
    
    if (backToShippingButton) {
        backToShippingButton.addEventListener('click', function() {
            console.log("Back to shipping button clicked");
            goBackToShipping();
        });
    }
    
    if (placeOrderButton) {
        placeOrderButton.addEventListener('click', function() {
            console.log("Place order button clicked");
            completeOrder();
        });
    }
    
    if (returnToShopButton) {
        returnToShopButton.addEventListener('click', function() {
            console.log("Return to shop button clicked");
            closeCheckout();
            window.location.href = '/products/';
        });
    }
}

// Open checkout modal
function openCheckout() {
    console.log("Opening checkout");
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        showToast('Your cart is empty. Please add items before checkout.');
        console.log("Cart is empty, checkout aborted");
        return;
    }
    
    // Update order summary in checkout
    updateCheckoutSummary();
    
    // الحصول على نافذة الدفع
    const checkoutModal = document.getElementById('checkoutModal');
    
    if (!checkoutModal) {
        console.error("Checkout modal not found");
        return;
    }
    
    // Show modal with animation
    checkoutModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    console.log("Checkout modal activated");
    
    // Reset to first step
    setCheckoutStep(1);
}

// Close checkout modal
function closeCheckout() {
    console.log("Closing checkout");
    
    // الحصول على نافذة الدفع
    const checkoutModal = document.getElementById('checkoutModal');
    
    if (!checkoutModal) {
        console.error("Checkout modal not found");
        return;
    }
    
    checkoutModal.classList.remove('active');
    document.body.style.overflow = '';
    console.log("Checkout modal deactivated");
    
    // Reset to first step for next time
    setCheckoutStep(1);
}

// Go to payment step
function goToPayment() {
    // Validate shipping form
    const shippingForm = document.getElementById('step1Form');
    
    if (!shippingForm) {
        console.error("Shipping form not found");
        return;
    }
    
    if (shippingForm) {
        shippingForm.setAttribute('data-step', '1');
    }

    // طباعة معلومات تصحيح الأخطاء
    console.log("Validating shipping form");
    
    const requiredFields = shippingForm.querySelectorAll('[required]');
    console.log("Required fields found:", requiredFields.length);
    
    let isValid = true;
    
    requiredFields.forEach(field => {
        console.log("Checking field:", field.id, "Value:", field.value);
        if (!field.value.trim()) {
            field.style.borderColor = 'red';
            isValid = false;
            console.log("Field is invalid:", field.id);
        } else {
            field.style.borderColor = '';
        }
    });
    
    if (!isValid) {
        showToast('Please fill in all required fields.');
        return;
    }
    
    // Update shipping summary
    updateShippingSummary();
    
    // طباعة رسالة نجاح
    console.log("Moving to payment step");
    showToast('Moving to payment step');
    
    // Go to payment step
    setCheckoutStep(2);
}

// Go back to shipping step
function goBackToShipping() {
    setCheckoutStep(1);
}

// Complete order
function completeOrder() {
    // In a real app, you would process the payment here
    // For demo, we'll just show the confirmation
    
    // Generate random order number
    const orderNumber = '#' + Math.floor(10000 + Math.random() * 90000);
    document.getElementById('orderNumber').textContent = orderNumber;
    
    // Go to confirmation step
    setCheckoutStep(3);
    
    // Clear cart
    clearCart();
}

// Set current checkout step
function setCheckoutStep(step) {
    console.log("Setting checkout step to:", step);
    
    // الحصول على عناصر الخطوات
    const checkoutSteps = document.querySelectorAll('.checkout-step');
    console.log("Checkout steps found:", checkoutSteps.length);
    
    // Update steps UI
    checkoutSteps.forEach(stepEl => {
        const stepNum = parseInt(stepEl.getAttribute('data-step'));
        console.log("Processing step:", stepNum);
        
        stepEl.classList.remove('active', 'completed');
        
        if (stepNum < step) {
            stepEl.classList.add('completed');
        } else if (stepNum === step) {
            stepEl.classList.add('active');
        }
    });
    
    // الحصول على نماذج الخطوات
    const checkoutForms = document.querySelectorAll('.checkout-form');
    console.log("Checkout forms found:", checkoutForms.length);
    
    // Show correct form
    checkoutForms.forEach(form => {
        form.classList.remove('active');
    });
    
    // محاولة العثور على النموذج باستخدام أكثر من طريقة
    const formBySelector = document.querySelector(`.checkout-form[data-step="${step}"]`);
    const formById = document.getElementById(`step${step}Form`);
    
    console.log("Form by selector:", formBySelector ? "Found" : "Not found");
    console.log("Form by ID:", formById ? "Found" : "Not found");
    
    if (formBySelector) {
        formBySelector.classList.add('active');
        console.log("Activated form by selector");
    }
    
    if (formById) {
        formById.classList.add('active');
        console.log("Activated form by ID");
    }
    
    if (!formBySelector && !formById) {
        console.error("No checkout form found for step:", step);
    }
}

// Update order summary in checkout
function updateCartSummaryEGP(subtotal) {
    // تأكد من أن subtotal هو قيمة رقمية
    if (isNaN(subtotal)) {
        console.error("Invalid subtotal value:", subtotal);
        subtotal = 0;
    }
    
    const shipping = subtotal > 0 ? 80 : 0;
    const total = subtotal + shipping;
    
    console.log("Cart Summary - Subtotal:", subtotal, "Shipping:", shipping, "Total:", total);

    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    const shippingEl = document.getElementById('cart-shipping');

    if (subtotalEl) subtotalEl.textContent = `${subtotal.toFixed(2)} EGP`;
    if (totalEl) totalEl.textContent = `${total.toFixed(2)} EGP`;
    if (shippingEl) shippingEl.textContent = `${shipping.toFixed(2)} EGP`;
}

// في دالة updateCheckoutSummary
function updateCheckoutSummary() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    let subtotal = 0;

    cart.forEach(item => {
        // تأكد من أن السعر هو قيمة رقمية
        let price = parseFloat(item.price);
        if (isNaN(price)) {
            // إذا كان السعر يحتوي على نص، حاول استخراج الرقم منه
            price = parseFloat(item.price.toString().replace(/[^\d.]/g, ''));
            if (isNaN(price)) {
                console.error("Invalid price for item:", item);
                price = 0;
            }
        }
        
        subtotal += price * item.quantity;
        console.log(`Checkout - Item: ${item.name}, Price: ${price}, Quantity: ${item.quantity}, Subtotal: ${price * item.quantity}`);
    });

    const shipping = 80;
    const total = subtotal + shipping;
    
    console.log("Checkout Summary - Subtotal:", subtotal, "Shipping:", shipping, "Total:", total);

    // داخل المودال
    document.getElementById('checkout-subtotal').textContent = `${subtotal.toFixed(2)} EGP`;
    document.getElementById('checkout-shipping').textContent = `${shipping.toFixed(2)} EGP`;
    document.getElementById('checkout-total').textContent = `${total.toFixed(2)} EGP`;

    document.getElementById('payment-subtotal').textContent = `${subtotal.toFixed(2)} EGP`;
    document.getElementById('payment-shipping').textContent = `${shipping.toFixed(2)} EGP`;
    document.getElementById('payment-total').textContent = `${total.toFixed(2)} EGP`;
}


// Update shipping information summary
function updateShippingSummary() {
    console.log("Updating shipping summary");
    
    // الحصول على قيم الحقول
    const firstName = document.getElementById('firstName')?.value || '';
    const lastName = document.getElementById('lastName')?.value || '';
    const email = document.getElementById('email')?.value || '';
    const phone = document.getElementById('phone')?.value || '';
    const address = document.getElementById('address')?.value || '';
    const city = document.getElementById('city')?.value || '';
    const district = document.getElementById('district')?.value || '';
    const notes = document.getElementById('notes')?.value || '';
    
    console.log("Shipping info - Name:", firstName, lastName, "Email:", email, "Phone:", phone);
    console.log("Address:", address, "City:", city, "District:", district);
    
    let html = `
        <div class="summary-item">
            <span>Name:</span>
            <span>${firstName} ${lastName}</span>
        </div>
        <div class="summary-item">
            <span>Email:</span>
            <span>${email}</span>
        </div>
        <div class="summary-item">
            <span>Phone:</span>
            <span>${phone}</span>
        </div>
        <div class="summary-item">
            <span>Address:</span>
            <span>${address}, ${district}, ${city}</span>
        </div>
    `;
    
    if (notes) {
        html += `
            <div class="summary-item">
                <span>Notes:</span>
                <span>${notes}</span>
            </div>
        `;
    }
    
    const shippingSummary = document.getElementById('shippingSummary');
    if (shippingSummary) {
        shippingSummary.innerHTML = html;
        console.log("Shipping summary updated");
    } else {
        console.error("Shipping summary element not found");
    }
}

// Initialize checkout when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart
    updateCartCount();
    
    // Add event handler for clear cart button
    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', function(e) {
            e.preventDefault();
            clearCart();
            return false;
        });
    }
    
    // Initialize cart page if on cart page
    if (window.location.pathname.includes('cart')) {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        if (cart.length === 0) {
            showEmptyCartMessage();
        } else {
            displayCartItems();
        }
    }
    
    // Initialize checkout
    initCheckout();
    
    // Add data-step attributes to forms
    const shippingForm = document.getElementById('shippingForm');
    if (shippingForm) shippingForm.setAttribute('data-step', '1');

    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) paymentForm.setAttribute('data-step', '2');

    const confirmationStep = document.getElementById('confirmationStep');
    if (confirmationStep) confirmationStep.setAttribute('data-step', '3');
});

document.addEventListener('DOMContentLoaded', function () {
    if (window.location.pathname.includes('product-detail.html')) {
        const addToCartBtn = document.querySelector('.add-to-cart');
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');

        if (addToCartBtn && productId) {
    const productElement = document.querySelector(`.product-data[data-id="${productId}"]`);
    if (!productElement) return;

        const name = productElement.querySelector('.product-name')?.textContent || 'Product';
        const price = parseFloat(productElement.querySelector('.product-price')?.textContent.replace('$', '')) || 0;
        const image = productElement.querySelector('.product-images img')?.src || '';

        const product = {
            id: parseInt(productId),
            name,
            price,
            images: [image]
        };

        addToCartBtn.setAttribute('data-id', product.id);

        addToCartBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            const selectedSize = document.querySelector('input[name="size"]:checked')?.value || 'M';
            const selectedColor = document.querySelector('input[name="color"]:checked')?.value || 'Default';
            const quantity = parseInt(document.getElementById('quantity')?.value) || 1;

            // تأكد من أن السعر هو رقم
            let productPrice = parseFloat(product.price);
            if (isNaN(productPrice)) {
                productPrice = parseFloat(product.price.toString().replace(/[^\d.]/g, ''));
                if (isNaN(productPrice)) {
                    console.error("Invalid price format:", product.price);
                    productPrice = 0;
                }
            }
            
            console.log(`Adding product to cart - ID: ${product.id}, Name: ${product.name}, Price: ${productPrice}`);
            
            const cartProduct = {
                id: product.id,
                name: product.name,
                price: productPrice,
                image: product.images[0],
                quantity: quantity,
                size: selectedSize,
                color: selectedColor
            };

            let cart = JSON.parse(localStorage.getItem('cart')) || [];

            const existingItemIndex = cart.findIndex(item =>
                item.id === product.id &&
                item.size === selectedSize &&
                item.color === selectedColor
            );

            if (existingItemIndex >= 0) {
                cart[existingItemIndex].quantity += quantity;
            } else {
                cart.push(cartProduct);
            }

            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();

            const originalHTML = this.innerHTML;
            this.innerHTML = '<i class="fas fa-check"></i> Added!';
            this.style.backgroundColor = '#4CAF50';

            setTimeout(() => {
                this.innerHTML = originalHTML;
                this.style.backgroundColor = '';
            }, 2000);

            if (cartCount) {
                cartCount.style.transform = 'scale(1.5)';
                setTimeout(() => {
                    cartCount.style.transform = 'scale(1)';
                }, 300);
            }
        });
    }
    }
});

// وظيفة لإعادة تعيين سلة التسوق بالكامل
function resetCartItems() {
    console.log("Resetting all cart items...");
    
    try {
        // مسح بيانات السلة
        localStorage.removeItem('cart');
        
        // إعادة تهيئة السلة كمصفوفة فارغة
        localStorage.setItem('cart', JSON.stringify([]));
        
        // تحديث العناصر في الصفحة
        if (document.getElementById('cart-items-list')) {
            document.getElementById('cart-items-list').innerHTML = '';
            showEmptyCartMessage();
        }
        
        // تحديث العدد
        updateCartCount();
        
        // تحديث الملخص
        updateCartSummaryEGP(0);
        
        // إظهار رسالة
        showToast('Cart has been reset');
        
        // إعادة تحميل الصفحة
        setTimeout(function() {
            window.location.reload();
        }, 1000);
        
    } catch (error) {
        console.error("Error resetting cart:", error);
    }
}

// وقف تنفيذ إضافة زر إعادة التعيين
// نحذف الكود الذي يضيف زر RESET CART