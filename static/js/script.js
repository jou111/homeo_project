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
});

function setupProductLinks() {
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.closest('.add-to-cart')) {
                const productId = this.getAttribute('data-id');
                window.location.href = `/product/${productId}/`;
            }
        });
    });
    
    if (sortSelect) {
        sortSelect.addEventListener('change', filterProducts);
    }
    
    if (categorySelect) {
        categorySelect.addEventListener('change', filterProducts);
    }

    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', addToCart);
    });

    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }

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

function loadProductDetails() {
    if (window.location.pathname.includes('product-detail.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        if (productId) {
            const productElement = document.querySelector(`.product-data[data-id="${productId}"]`);
            
            if (productElement) {
                const mainImage = document.getElementById('main-product-image');
                const thumbnailsContainer = document.querySelector('.thumbnail-images');
                
                document.getElementById('product-name').textContent = productElement.querySelector('.product-name').textContent;
                document.getElementById('product-price').textContent = `${parseFloat(productElement.querySelector('.product-price').textContent).toFixed(2)} EGP`;
                
                const oldPrice = productElement.querySelector('.product-old-price');
                if (oldPrice) {
                    document.querySelector('.old-price').textContent = `${parseFloat(oldPrice.textContent).toFixed(2)} EGP`;
                    document.querySelector('.old-price').style.display = 'inline';
                }
                
                document.getElementById('product-description').textContent = productElement.querySelector('.product-description').textContent;
                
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
                
                const detailsList = document.getElementById('product-details-list');
                detailsList.innerHTML = '';
                const details = productElement.querySelectorAll('.product-details li');
                details.forEach(detail => {
                    const li = document.createElement('li');
                    li.textContent = detail.textContent;
                    detailsList.appendChild(li);
                });
                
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

    relatedProductsGrid.innerHTML = '';

    const allProducts = document.querySelectorAll('#products-data .product-data');
    
    allProducts.forEach(product => {
        const productId = product.getAttribute('data-id');
        if (productId !== currentProductId) {
            const productCard = createProductCard(product);
            relatedProductsGrid.appendChild(productCard);
        }
    });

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

function toggleMobileMenu() {
    document.body.classList.toggle('sidebar-open');
    sidebar.classList.toggle('active');
    
    if (sidebar.classList.contains('active')) {
        mobileMenuBtn.innerHTML = '<i class="fas fa-times"></i>';
    } else {
        mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
    }
}

function closeMobileMenu() {
    document.body.classList.remove('sidebar-open');
    sidebar.classList.remove('active');
    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
}

function updateCartCount() {
    if (cartCount) {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

function filterProducts() {
    const category = categorySelect ? categorySelect.value : 'all';
    const sort = sortSelect ? sortSelect.value : 'default';
    const url = new URL(window.location.href.split('?')[0]);
    
    if (category && category !== 'all') {
        url.searchParams.set('category', category);
    }
    
    if (sort && sort !== 'default') {
        url.searchParams.set('sort', sort);
    }
    window.location.href = url.href;
}

function addToCart(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const button = this;

    if (button.classList.contains('is-adding')) {
        return;
    }

    const productContainer = button.closest('.product-detail-container') || button.closest('.product-card');
    if (!productContainer) return;
    
    const productId = parseInt(productContainer.dataset.id);
    const productName = productContainer.querySelector('.product-title, #product-name').textContent;
    const priceText = productContainer.querySelector('.price, #product-price').textContent;
    const productPrice = parseFloat(priceText.replace(/[^\d.]/g, ''));
    const productImage = productContainer.querySelector('.product-image img, #main-product-image').src;
    
    const selectedSize = document.querySelector('input[name="size"]:checked')?.value || 'M';
    const selectedColor = document.querySelector('input[name="color"]:checked')?.value || 'Default';
    const quantity = parseInt(document.getElementById('quantity')?.value) || 1;

    const cartProduct = { id: productId, name: productName, price: productPrice, image: productImage, quantity, size: selectedSize, color: selectedColor };
    
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItemIndex = cart.findIndex(item => item.id === productId && item.size === selectedSize && item.color === selectedColor);
    
    if (existingItemIndex > -1) {
        cart[existingItemIndex].quantity += quantity;
    } else {
        cart.push(cartProduct);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    button.classList.add('is-adding');
    const originalHTML = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check"></i> Added!';
    
    setTimeout(() => {
        button.innerHTML = originalHTML;
        button.classList.remove('is-adding');
    }, 2000);
}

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

function displayCartItems() {
    const cartItemsList = document.getElementById('cart-items-list');
    const emptyCartMessage = document.getElementById('emptyCartMessage');
    const cartSummary = document.getElementById('cart-summary');
    if (!cartItemsList) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    cartItemsList.innerHTML = '';

    if (cart.length === 0) {
        if (emptyCartMessage) emptyCartMessage.style.display = 'block';
        if (cartSummary) cartSummary.style.display = 'none';
        return;
    }

    if (emptyCartMessage) emptyCartMessage.style.display = 'none';
    if (cartSummary) cartSummary.style.display = 'block';

    let subtotal = 0;

    cart.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        itemElement.innerHTML = `
            <div class="cart-item-product">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <span class="cart-item-title">${item.name}</span>
                    <div class="item-options">
                        <span class="cart-item-size">Size: ${item.size_name || 'N/A'}</span>
                    </div>
                </div>
            </div>
            <div class="cart-item-quantity">
                <div class="quantity-control">
                    <button class="quantity-btn" data-id="${item.product_id}" data-size="${item.size_id}" data-color="${item.color_id}" data-action="decrement">-</button>
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" readonly>
                    <button class="quantity-btn" data-id="${item.product_id}" data-size="${item.size_id}" data-color="${item.color_id}" data-action="increment">+</button>
                </div>
            </div>
            <div class="cart-item-total">${itemTotal.toFixed(2)} EGP</div>
            <div class="cart-item-remove">
                <button class="remove-btn" data-id="${item.product_id}" data-size="${item.size_id}" data-color="${item.color_id}"><i class="fas fa-trash"></i></button>
            </div>
        `;
        cartItemsList.appendChild(itemElement);
    });

    updateCartSummary(subtotal);
    setupCartItemEvents();
}

function setupCartItemEvents() {
    // للموبايل: فقط أزرار
    if (window.innerWidth <= 900) {
        document.querySelectorAll('.cart-item-quantity .quantity-plus').forEach(button => {
            button.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const size = this.getAttribute('data-size');
                const color = this.getAttribute('data-color');
                const span = this.parentElement.querySelector('span');
                let value = parseInt(span.textContent);
                if (value < 10) {
                    value++;
                    updateCartItemQuantity(id, size, color, value);
                }
            });
        });
        document.querySelectorAll('.cart-item-quantity .quantity-minus').forEach(button => {
            button.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const size = this.getAttribute('data-size');
                const color = this.getAttribute('data-color');
                const span = this.parentElement.querySelector('span');
                let value = parseInt(span.textContent);
                if (value > 1) {
                    value--;
                    updateCartItemQuantity(id, size, color, value);
                }
            });
        });
    } else {
        // ديسكتوب: input + أزرار
    document.querySelectorAll('.cart-item-quantity input').forEach(input => {
        input.addEventListener('change', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            const newQuantity = parseInt(this.value);
            updateCartItemQuantity(id, size, color, newQuantity);
        });
    });
    document.querySelectorAll('.cart-item-quantity .quantity-plus').forEach(button => {
        button.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            const input = this.closest('.quantity-control').querySelector('input');
            let value = parseInt(input.value);
            if (value < 10) {
                value++;
                updateCartItemQuantity(id, size, color, value);
            }
        });
    });
    document.querySelectorAll('.cart-item-quantity .quantity-minus').forEach(button => {
        button.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            const input = this.closest('.quantity-control').querySelector('input');
            let value = parseInt(input.value);
            if (value > 1) {
                value--;
                updateCartItemQuantity(id, size, color, value);
            }
        });
    });
    }
    // زر الحذف
    document.querySelectorAll('.cart-item-remove .remove-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const id = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            removeCartItem(id, size, color);
        });
    });
}

function updateCartItemQuantity(id, size, color, newQuantity) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.id === id && item.size === size && item.color === color);
    
    if (itemIndex > -1) {
        if (newQuantity > 0) {
            cart[itemIndex].quantity = newQuantity;
        } else {
            cart.splice(itemIndex, 1);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        displayCartItems();
        updateCartCount();
    }
}

function removeCartItem(id, size, color) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => {
        return !(item.product_id === id && item.size_id.toString() === size && item.color_id.toString() === color);
    });
    localStorage.setItem('cart', JSON.stringify(cart));
    displayCartItems();
    updateCartCount();
}

function showEmptyCartMessage() {
    const cartItemsList = document.getElementById('cart-items-list');
    cartItemsList.innerHTML = `<div class="empty-cart-message"><p>Your cart is empty</p><a href="/products/" class="btn">Continue Shopping</a></div>`;
    updateCartSummary(0);
}

function initCartPage() {
    if (document.getElementById('cart-items-list')) {
        displayCartItems();
        const checkoutBtn = document.getElementById('proceedToCheckoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', openCheckout);
        }
    }
}

function purgeCart() {
    localStorage.removeItem('cart');
    window.location.reload();
}

function clearCart() {
    purgeCart();
}

function toggleSearch(e) {
    e.stopPropagation();
    document.querySelector('.search').classList.toggle('active');
    if (document.querySelector('.search').classList.contains('active')) {
        searchInput.focus();
    }
}

function highlightCurrentPage() {
    const currentUrl = window.location.pathname;
    document.querySelectorAll('.sidebar ul li a').forEach(link => {
        if (link.getAttribute('href') === currentUrl) {
            link.classList.add('active');
        }
    });
}

function initCheckout() {
    const nextToPaymentBtn = document.getElementById('nextToPayment');
    const backToShippingBtn = document.getElementById('backToShipping');
    const placeOrderBtn = document.getElementById('placeOrder');
    const returnToShopBtn = document.getElementById('returnToShop');

    if (nextToPaymentBtn) {
        nextToPaymentBtn.addEventListener('click', () => {
            if (validateShippingForm()) {
                setCheckoutStep(2);
                updateShippingSummary();
                updateCheckoutSummary();
            }
        });
    }

    if (backToShippingBtn) {
        backToShippingBtn.addEventListener('click', () => {
            setCheckoutStep(1);
        });
    }

    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', completeOrder);
    }
    
    if (returnToShopBtn) {
        returnToShopBtn.addEventListener('click', () => {
            closeCheckout();
            window.location.href = '/products/';
        });
    }
}

function validateShippingForm() {
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'district'];
    for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            alert(`Please fill out the ${field.previousElementSibling.textContent.replace('*','').trim()} field.`);
            field.focus();
            return false;
        }
    }
    return true;
}

function setCheckoutStep(step) {
    document.querySelectorAll('.checkout-step').forEach(elem => {
        const stepNumber = parseInt(elem.getAttribute('data-step'));
        if (stepNumber < step) {
            elem.classList.add('completed');
            elem.classList.remove('active');
        } else if (stepNumber === step) {
            elem.classList.add('active');
            elem.classList.remove('completed');
        } else {
            elem.classList.remove('active', 'completed');
        }
    });
    
    document.querySelectorAll('.checkout-form').forEach(form => {
        form.classList.remove('active');
    });
    const activeForm = document.querySelector(`.checkout-form[data-step="${step}"]`);
    if(activeForm) activeForm.classList.add('active');
}

function updateShippingSummary() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const district = document.getElementById('district').value;
    const phone = document.getElementById('phone').value;

    const summaryContainer = document.getElementById('shippingSummary');
    if (summaryContainer) {
        summaryContainer.innerHTML = `
            <h4>Shipping Information <button type="button" id="editShippingBtn" class="edit-btn" style="background:none; border:none; color:var(--primary-color); cursor:pointer; text-decoration:underline; font-size:0.9rem;">Edit</button></h4>
            <p><strong>Name:</strong> ${firstName} ${lastName}</p>
            <p><strong>Address:</strong> ${address}, ${district}, ${city}</p>
            <p><strong>Phone:</strong> ${phone}</p>
        `;
        document.getElementById('editShippingBtn').addEventListener('click', () => setCheckoutStep(1));
    }
}

function completeOrder(event) {
    event.preventDefault();
    
    const placeOrderBtn = document.getElementById('placeOrder');
    const originalBtnHTML = placeOrderBtn.innerHTML;

    // Set loading state
    placeOrderBtn.disabled = true;
    placeOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

    const orderData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        district: document.getElementById('district').value,
        notes: document.getElementById('notes').value,
        cart: JSON.parse(localStorage.getItem('cart')) || [],
        totalAmount: parseFloat(document.getElementById('checkout-total').textContent.replace(' EGP', ''))
    };

    if (orderData.cart.length === 0) {
        alert('Your cart is empty.');
        placeOrderBtn.disabled = false; // Restore button
        placeOrderBtn.innerHTML = originalBtnHTML;
        return;
    }

    fetch('/api/create-order/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken'),
        },
        body: JSON.stringify(orderData),
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw new Error(err.error || 'Server error'); });
        }
        return response.json();
    })
    .then(data => {
        if(data.success) {
            setCheckoutStep(3);
            document.getElementById('orderNumber').textContent = data.order_number;
            localStorage.removeItem('cart');
            updateCartCount();
        } else {
            alert('Order failed: ' + data.error);
            placeOrderBtn.disabled = false; // Restore button
            placeOrderBtn.innerHTML = originalBtnHTML;
        }
    })
    .catch(error => {
        console.error('Error placing order:', error);
        alert('An error occurred. Please try again. ' + error.message);
        placeOrderBtn.disabled = false; // Restore button
        placeOrderBtn.innerHTML = originalBtnHTML;
    });
}

function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

function updateCartSummary(subtotal) {
    const shipping = subtotal > 0 ? 80 : 0;
    const total = subtotal + shipping;
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    const shippingEl = document.getElementById('cart-shipping');

    if (subtotalEl) subtotalEl.textContent = `${subtotal.toFixed(2)} EGP`;
    if (totalEl) totalEl.textContent = `${total.toFixed(2)} EGP`;
    if (shippingEl) shippingEl.textContent = `${shipping.toFixed(2)} EGP`;
}

function initEventListeners() {
    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeMobileMenu);
    if (searchBtn) searchBtn.addEventListener('click', toggleSearch);
    
    const checkoutCloseBtn = document.getElementById('checkoutClose');
    if (checkoutCloseBtn) {
        checkoutCloseBtn.addEventListener('click', closeCheckout);
    }
    
    submenuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            this.parentElement.classList.toggle('active');
        });
    });
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', addToCart);
    });
}

function openCheckout() {
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) {
        updateCheckoutSummary();
        setCheckoutStep(1);
        checkoutModal.classList.add('active');
    }
}

function closeCheckout() {
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) {
        checkoutModal.classList.remove('active');
    }
}

function updateCheckoutSummary() {
    // احسب القيم من السلة مباشرة
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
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
    const shipping = subtotal > 0 ? 80 : 0;
    const total = subtotal + shipping;

    // ملخص الشحن (الخطوة 1)
    if (document.getElementById('checkout-subtotal')) {
    document.getElementById('checkout-subtotal').textContent = `${subtotal.toFixed(2)} EGP`;
    }
    if (document.getElementById('checkout-shipping')) {
    document.getElementById('checkout-shipping').textContent = `${shipping.toFixed(2)} EGP`;
    }
    if (document.getElementById('checkout-total')) {
    document.getElementById('checkout-total').textContent = `${total.toFixed(2)} EGP`;
    }

    // ملخص الدفع (الخطوة 2)
    if (document.getElementById('payment-subtotal')) {
        document.getElementById('payment-subtotal').textContent = `${subtotal.toFixed(2)} EGP`;
    }
    if (document.getElementById('payment-shipping')) {
        document.getElementById('payment-shipping').textContent = `${shipping.toFixed(2)} EGP`;
    }
    if (document.getElementById('payment-total')) {
        document.getElementById('payment-total').textContent = `${total.toFixed(2)} EGP`;
    }
}



