const API_URL = 'http://localhost:3000/api';

// Состояние приложения
let currentUser = null;
let currentPage = 'home';
let products = [];
let cart = [];

// Элементы DOM
const mainContent = document.getElementById('main-content');
const authModal = document.getElementById('authModal');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const authButtons = document.getElementById('authButtons');
const userInfo = document.getElementById('userInfo');
const userName = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    checkAuth();
    loadPage('home');
});

function setupEventListeners() {
    // Навигация
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            loadPage(page);
        });
    });

    // Модальное окно
    document.getElementById('loginBtn').addEventListener('click', () => showAuthModal('login'));
    document.getElementById('registerBtn').addEventListener('click', () => showAuthModal('register'));
    document.querySelector('.close').addEventListener('click', () => hideAuthModal());

    // Переключение между формами
    document.getElementById('showRegister').addEventListener('click', (e) => {
        e.preventDefault();
        showAuthModal('register');
    });

    document.getElementById('showLogin').addEventListener('click', (e) => {
        e.preventDefault();
        showAuthModal('login');
    });

    // Отправка форм
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    logoutBtn.addEventListener('click', handleLogout);
}

async function checkAuth() {
    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            currentUser = await response.json();
            authButtons.style.display = 'none';
            userInfo.style.display = 'block';
            userName.textContent = currentUser.name;
        }
    } catch (error) {
        console.error('Auth check failed:', error);
    }
}

function showAuthModal(type) {
    authModal.style.display = 'flex';
    if (type === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    }
}

function hideAuthModal() {
    authModal.style.display = 'none';
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
            credentials: 'include'
        });

        const data = await response.json();
        
        if (response.ok) {
            hideAuthModal();
            await checkAuth();
            loadPage(currentPage);
        } else {
            alert(data.error || 'Ошибка входа');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Ошибка сервера');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const phone = document.getElementById('registerPhone').value;

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, phone }),
            credentials: 'include'
        });

        const data = await response.json();
        
        if (response.ok) {
            hideAuthModal();
            await checkAuth();
            loadPage(currentPage);
        } else {
            alert(data.error || 'Ошибка регистрации');
        }
    } catch (error) {
        console.error('Register error:', error);
        alert('Ошибка сервера');
    }
}

async function handleLogout() {
    try {
        await fetch(`${API_URL}/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        
        currentUser = null;
        authButtons.style.display = 'block';
        userInfo.style.display = 'none';
        loadPage('home');
    } catch (error) {
        console.error('Logout error:', error);
    }
}

async function loadPage(page) {
    currentPage = page;
    
    // Обновление активной ссылки
    document.querySelectorAll('nav a').forEach(link => {
        link.classList.toggle('active', link.dataset.page === page);
    });

    switch (page) {
        case 'home':
            await loadHomePage();
            break;
        case 'cart':
            await loadCartPage();
            break;
        case 'order':
            await loadOrderPage();
            break;
    }
}

async function loadHomePage() {
    try {
        const response = await fetch(`${API_URL}/products`);
        products = await response.json();
        
        let html = `
            <div class="filters">
                <input type="text" id="searchInput" placeholder="Поиск по названию или бренду">
                <select id="categoryFilter">
                    <option value="">Все категории</option>
                    <option value="face">Лицо</option>
                    <option value="eyes">Глаза</option>
                    <option value="lips">Губы</option>
                    <option value="skincare">Уход</option>
                    <option value="fragrance">Парфюмерия</option>
                    <option value="hair">Волосы</option>
                    <option value="body">Тело</option>
                    <option value="sets">Наборы</option>
                </select>
                <select id="sortSelect">
                    <option value="">Сортировка</option>
                    <option value="price_asc">Цена: по возрастанию</option>
                    <option value="price_desc">Цена: по убыванию</option>
                    <option value="rating_desc">По рейтингу</option>
                    <option value="name_asc">По названию</option>
                </select>
            </div>
            <div class="products-grid" id="productsGrid"></div>
        `;
        
        mainContent.innerHTML = html;
        
        document.getElementById('searchInput').addEventListener('input', filterProducts);
        document.getElementById('categoryFilter').addEventListener('change', filterProducts);
        document.getElementById('sortSelect').addEventListener('change', filterProducts);
        
        renderProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        mainContent.innerHTML = '<p>Ошибка загрузки товаров</p>';
    }
}

function renderProducts(productsToRender) {
    const grid = document.getElementById('productsGrid');
    
    grid.innerHTML = productsToRender.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/250'">
            <div class="product-info">
                <div class="product-brand">${product.brand}</div>
                <div class="product-title" data-title="${product.name}">${product.name}</div>
                <div class="product-price" data-price="${product.price}">${product.price} ₽</div>
                <button class="add-to-cart-btn" onclick="addToCart('${product.id}')">В корзину</button>
            </div>
        </div>
    `).join('');
}

function filterProducts() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const sort = document.getElementById('sortSelect').value;

    let filtered = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search) || 
                             p.brand.toLowerCase().includes(search) ||
                             p.description.toLowerCase().includes(search);
        const matchesCategory = !category || p.category === category;
        return matchesSearch && matchesCategory;
    });

    // Сортировка
    if (sort) {
        switch (sort) {
            case 'price_asc':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price_desc':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'rating_desc':
                filtered.sort((a, b) => b.rating - a.rating);
                break;
            case 'name_asc':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }
    }

    renderProducts(filtered);
}

async function addToCart(productId) {
    if (!currentUser) {
        alert('Необходимо войти в систему');
        showAuthModal('login');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cart/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId, quantity: 1 }),
            credentials: 'include'
        });

        if (response.ok) {
            alert('Товар добавлен в корзину');
        } else {
            const data = await response.json();
            alert(data.error || 'Ошибка добавления в корзину');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('Ошибка сервера');
    }
}

async function loadCartPage() {
    if (!currentUser) {
        mainContent.innerHTML = '<p>Необходимо войти в систему</p>';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cart`, {
            credentials: 'include'
        });
        
        cart = await response.json();
        
        if (cart.length === 0) {
            mainContent.innerHTML = '<p>Корзина пуста</p>';
            return;
        }

        const total = cart.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);

        let html = '<h2>Корзина</h2>';
        
        cart.forEach(item => {
            if (!item.product) return;
            
            html += `
                <div class="cart-item">
                    <img src="${item.product.image}" alt="${item.product.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <div class="cart-item-title" data-title="basket">${item.product.name}</div>
                        <div class="cart-item-price" data-price="basket">${item.product.price} ₽</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateCartItem('${item.productId}', ${item.quantity - 1})">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateCartItem('${item.productId}', ${item.quantity + 1})">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart('${item.productId}')">Удалить</button>
                </div>
            `;
        });

        html += `
            <div class="cart-total">
                Итого: ${total} ₽
            </div>
            <button class="submit-btn" onclick="loadPage('order')">Оформить доставку</button>
        `;

        mainContent.innerHTML = html;
    } catch (error) {
        console.error('Error loading cart:', error);
        mainContent.innerHTML = '<p>Ошибка загрузки корзины</p>';
    }
}

async function updateCartItem(productId, newQuantity) {
    if (newQuantity < 1) {
        await removeFromCart(productId);
        return;
    }

    try {
        await fetch(`${API_URL}/cart/items/${productId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: newQuantity }),
            credentials: 'include'
        });
        
        await loadCartPage();
    } catch (error) {
        console.error('Error updating cart:', error);
    }
}

async function removeFromCart(productId) {
    try {
        await fetch(`${API_URL}/cart/items/${productId}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        
        await loadCartPage();
    } catch (error) {
        console.error('Error removing from cart:', error);
    }
}

async function loadOrderPage() {
    if (!currentUser) {
        mainContent.innerHTML = '<p>Необходимо войти в систему</p>';
        return;
    }

    try {
        const cartResponse = await fetch(`${API_URL}/cart`, {
            credentials: 'include'
        });
        const cart = await cartResponse.json();

        if (cart.length === 0) {
            mainContent.innerHTML = '<p>Корзина пуста</p>';
            return;
        }

        const total = cart.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);

        mainContent.innerHTML = `
            <h2>Оформление доставки</h2>
            <form id="deliveryForm" class="delivery-form" data-delivery-form>
                <div class="form-group">
                    <label>Адрес доставки</label>
                    <input type="text" id="street" placeholder="Улица, дом, квартира" required>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <input type="text" id="city" placeholder="Город" required>
                    </div>
                    <div class="form-group">
                        <input type="text" id="postalCode" placeholder="Индекс">
                    </div>
                </div>
                
                <div class="form-group">
                    <label>Телефон для связи</label>
                    <input type="tel" id="phone" placeholder="+7 (999) 999-99-99" required>
                </div>
                
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="email" value="${currentUser.email}" required>
                </div>
                
                <div class="form-group">
                    <label>Способ оплаты</label>
                    <select id="paymentMethod" required>
                        <option value="card">Банковская карта</option>
                        <option value="cash">Наличными при получении</option>
                        <option value="online">Онлайн-оплата</option>
                    </select>
                </div>
                
                <div class="cart-total">
                    К оплате: ${total} ₽
                </div>
                
                <button type="submit" class="submit-btn">Подтвердить заказ</button>
            </form>
        `;

        document.getElementById('deliveryForm').addEventListener('submit', handleOrderSubmit);
    } catch (error) {
        console.error('Error loading order page:', error);
    }
}

async function handleOrderSubmit(e) {
    e.preventDefault();

    const orderData = {
        deliveryAddress: {
            street: document.getElementById('street').value,
            city: document.getElementById('city').value,
            postalCode: document.getElementById('postalCode').value,
            country: 'Россия'
        },
        contactPhone: document.getElementById('phone').value,
        contactEmail: document.getElementById('email').value,
        paymentMethod: document.getElementById('paymentMethod').value
    };

    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData),
            credentials: 'include'
        });

        const data = await response.json();

        if (response.ok) {
            alert('Заказ успешно оформлен!');
            loadPage('home');
        } else {
            alert(data.error || 'Ошибка оформления заказа');
        }
    } catch (error) {
        console.error('Error creating order:', error);
        alert('Ошибка сервера');
    }
}