// ===============================================
// E-COMMERCE CART AND SEARCH LOGIC
// ===============================================

// Default products (IMAGE NAME FOR ID 4 CORRECTED)
let defaultProducts = [
    // ⭐ IMPORTANT: Ensure these image files exist in your 'images/' directory
    { id: 1, name: "Wireless Noise-Cancelling Headphones", price: 4999.00, image: "headphone.jpeg" },
    { id: 2, name: "4K Ultra HD Smart TV", price: 45000.00, image: "smart_tv.jpeg" }, 
    { id: 3, name: "Stainless Steel Coffee Maker", price: 2500.00, image: "coffee_maker.jpeg" },
    // Image name corrected for better probability of existence or placeholder function
    { id: 4, name: "Luxury Home Decor", price: 6500.00, image: "default_home_decor.jpg" } 
];

// Load products and cart from Local Storage
let products = JSON.parse(localStorage.getItem('products')) || defaultProducts; 
let cart = JSON.parse(localStorage.getItem('cart')) || []; 
let nextProductId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1; 


// ===============================================
// CUSTOM ALERT/TOAST FUNCTION (Remains the same)
// ===============================================

function showCustomAlert(message, isSuccess = true) {
    let alertDiv = document.getElementById('custom-alert');
    if (!alertDiv) {
        alertDiv = document.createElement('div');
        alertDiv.id = 'custom-alert';
        alertDiv.style.position = 'fixed';
        alertDiv.style.top = '20px';
        alertDiv.style.left = '50%';
        alertDiv.style.transform = 'translateX(-50%)';
        alertDiv.style.padding = '15px 30px';
        alertDiv.style.borderRadius = '8px';
        alertDiv.style.zIndex = '9999';
        alertDiv.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
        alertDiv.style.transition = 'opacity 0.5s, transform 0.5s';
        alertDiv.style.opacity = '0';
        alertDiv.style.visibility = 'hidden';
        alertDiv.style.fontFamily = 'inherit'; 
        alertDiv.style.fontWeight = 'bold';
        document.body.appendChild(alertDiv);
    }
    
    alertDiv.textContent = message;
    alertDiv.style.backgroundColor = 'white';
    
    if (isSuccess) {
        alertDiv.style.color = '#28a745';
        alertDiv.style.border = '2px solid #28a745';
    } else {
        alertDiv.style.color = '#dc3545';
        alertDiv.style.border = '2px solid #dc3545';
    }

    alertDiv.style.visibility = 'visible';
    setTimeout(() => {
        alertDiv.style.opacity = '1';
        alertDiv.style.transform = 'translateX(-50%) translateY(0)';
    }, 10); 

    setTimeout(() => {
        alertDiv.style.opacity = '0';
        alertDiv.style.transform = 'translateX(-50%) translateY(-20px)';
        setTimeout(() => {
            alertDiv.style.visibility = 'hidden';
        }, 500); 
    }, 3000);
}


// ===============================================
// CART & GENERAL UI FUNCTIONS (UPDATED FOR QTY, REMOVE, AND SINGLE CHECKOUT)
// ===============================================

function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeItem(productId);
        } else {
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartDisplay();
        }
    }
}

function removeItem(productId) {
    cart = cart.filter(i => i.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    showCustomAlert('Item removed from cart.', false);
}

function checkoutSingleItem(productId) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        // You would typically redirect to a checkout page here
        showCustomAlert(`Proceeding to checkout for: ${item.name} (Qty: ${item.quantity})., true`);
        
        // ⭐ Optional: If the item is immediately checked out and paid, remove it from cart:
        // cart = cart.filter(i => i.id !== productId);
        // localStorage.setItem('cart', JSON.stringify(cart));
        // updateCartDisplay();
        // window.location.href = 'checkout.html?productId=' + productId; 
    }
}

function checkoutAll() {
    if (cart.length === 0) {
        showCustomAlert('Your cart is empty. Nothing to checkout.', false);
        return;
    }
    // You would typically redirect to the general checkout page here
    showCustomAlert('Proceeding to checkout for the entire cart.', true);
    // window.location.href = 'checkout.html'; 
}

function renderCartItems() {
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalElement = document.getElementById('cart-total'); 
    const checkoutButton = document.querySelector('.checkout-btn'); 

    if (!cartItemsContainer || !cartTotalElement) return;

    cartItemsContainer.innerHTML = '';
    let grandTotal = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align: center; padding: 20px;">Your cart is empty.</p>';
        cartTotalElement.textContent = '0.00'; 
        if (checkoutButton) checkoutButton.disabled = true;
        return;
    }

    if (checkoutButton) checkoutButton.disabled = false;


    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        grandTotal += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item expanded-cart-item'; 

        // Detailed Cart Item HTML
        cartItem.innerHTML = `
            <div class="item-info-row">
                <img src="./images/${item.image}" alt="${item.name}">
                <div class="item-name-price">
                    <p class="item-name">${item.name}</p>
                    <p class="item-price-per-unit">₹${item.price.toFixed(2)} / unit</p>
                </div>
            </div>

            <div class="item-controls-row">
                <div class="quantity-control">
                    <button class="qty-btn" data-action="decrease" data-id="${item.id}">-</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
                </div>
                
                <div class="item-total-and-checkout">
                     <p class="item-total">Total: ₹${itemTotal.toFixed(2)}</p>
                     <button class="btn btn-single-checkout" data-id="${item.id}">Order This</button>
                </div>
            </div>
            <button class="btn btn-remove" data-id="${item.id}">Remove</button>
            <hr>
        `;
        cartItemsContainer.appendChild(cartItem);
    });

    cartTotalElement.textContent = grandTotal.toFixed(2);

    // Attach event listeners to the dynamically added buttons
    cartItemsContainer.querySelectorAll('.qty-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            const action = e.target.dataset.action;
            updateQuantity(productId, action === 'increase' ? 1 : -1);
        });
    });

    cartItemsContainer.querySelectorAll('.btn-remove').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            removeItem(productId);
        });
    });

    cartItemsContainer.querySelectorAll('.btn-single-checkout').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            checkoutSingleItem(productId);
        });
    });
}

function updateCartDisplay() {
    const cartCount = document.getElementById('cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    renderCartItems(); 
}

function renderProducts(listToRender = products) {
    const productList = document.getElementById('product-list');
    if (!productList) return;
    productList.innerHTML = ''; 

    if (listToRender.length === 0) {
        productList.innerHTML = '<p style="text-align: center; width: 100%;">No products found for your search.</p>';
        return;
    }

    listToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        // Added onerror for better image handling (Placeholder if file missing)
        productCard.innerHTML = `
            <a href="product-detail.html?id=${product.id}" class="product-link">
                <img src="./images/${product.image}" alt="${product.name}"
                     onerror="this.onerror=null; this.src='https://via.placeholder.com/200?text=Image+Missing';"> 
                <h3>${product.name}</h3>
            </a>
            <p class="price">₹${product.price.toFixed(2)}</p>
            <button class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
        `;
        productList.appendChild(productCard);
    });

    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', handleAddToCart);
    });
}

function handleAddToCart(event) {
    if (!event.target.dataset.id) return;
    const productId = parseInt(event.target.dataset.id);
    const productToAdd = products.find(p => p.id === productId);

    if (productToAdd) {
        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...productToAdd, quantity: 1 });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartDisplay();
        showCustomAlert(`${productToAdd.name} added to cart!, true`); 
    }
}

function performSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    const searchTerm = searchInput.value.toLowerCase();
    
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm)
    );
    renderProducts(filteredProducts);
}

// ===============================================
// USER PROFILE & AUTHENTICATION LOGIC (UPDATED FOR NAV LINKS)
// ===============================================

function updateProfileUI() {
    const userName = localStorage.getItem('userName');
    const userRole = localStorage.getItem('userRole');
    const userToken = localStorage.getItem('userToken');
    
    const profileIconContainer = document.getElementById('profile-icon-container');
    const profileInitial = document.getElementById('profile-initial');
    const loginLinkNav = document.getElementById('login-link-nav'); 
    
    // References for the new navigation links
    const myOrdersLink = document.getElementById('nav-my-orders');
    const paymentHistoryLink = document.getElementById('nav-payment-history');
    const profileLinksContainer = document.getElementById('modal-profile-links'); 

    // Apply bold style to the dynamic link
    if (loginLinkNav) {
        loginLinkNav.style.fontWeight = 'bold';
    }
    
    if (userToken && userRole) {
        if (profileIconContainer) profileIconContainer.style.display = 'flex';
        
        const initial = (userName || userRole || 'U').charAt(0).toUpperCase();
        if (profileInitial) profileInitial.textContent = initial;

        if (loginLinkNav) {
             loginLinkNav.textContent = 'Profile';
             loginLinkNav.href = '#'; 
        }
        
        // Show new navigation links in the triple menu bar
        if (myOrdersLink) myOrdersLink.style.display = 'block';
        if (paymentHistoryLink) paymentHistoryLink.style.display = 'block';


        const modalUserName = document.getElementById('modal-user-name');
        const modalUserEmail = document.getElementById('modal-user-email');
        const modalUserRole = document.getElementById('modal-user-role');
        
        if (modalUserName) modalUserName.textContent = userName || 'N/A';
        
        const emailBase = (userName || 'user').toLowerCase().split(' ')[0];
        if (modalUserEmail) modalUserEmail.textContent = `${emailBase}@deemall.com`; 
        
        if (modalUserRole) {
            modalUserRole.textContent = userRole.toUpperCase();
        }
        
        // Clear links from modal as they are now in the main navigation
        if (profileLinksContainer) {
             profileLinksContainer.innerHTML = '';
        }


    } else {
        // User is logged out
        if (profileIconContainer) profileIconContainer.style.display = 'none';
        if (loginLinkNav) {
            loginLinkNav.textContent = 'Account'; 
            loginLinkNav.href = 'account.html'; 
        }
        
        // Hide navigation links
        if (myOrdersLink) myOrdersLink.style.display = 'none';
        if (paymentHistoryLink) paymentHistoryLink.style.display = 'none';
        
        if (profileLinksContainer) {
             profileLinksContainer.innerHTML = ''; 
        }
    }
}

function openProfileModal() {
    const userToken = localStorage.getItem('userToken');
    const profileModal = document.getElementById('profile-modal');
    if (userToken && profileModal) {
        updateProfileUI();
        profileModal.style.display = 'block';
    } else {
        window.location.href = 'account.html';
    }
}

function closeProfileModal() {
    const profileModal = document.getElementById('profile-modal');
    if (profileModal) profileModal.style.display = 'none';
}


function handleLogout() {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName'); 
    showCustomAlert('Logged out successfully.', true);
    closeProfileModal();
    updateProfileUI(); 

    if (window.location.pathname.includes('admin_dashboard.html')) {
        window.location.href = 'admin_login.html';
    } else if (window.location.pathname.includes('account.html')) {
        window.location.reload(); 
    } else {
         window.location.href = 'index.html';
    }
}

// ===============================================
// ADMIN DASHBOARD & PRODUCT MODAL LOGIC (Remains the same)
// ===============================================

const productModal = document.getElementById('product-modal');
const productForm = document.getElementById('product-form');
const modalTitle = document.getElementById('modal-title');

function openProductModal(isEdit = false, product = null) {
    if (!productModal || !productForm) return;

    productForm.reset();

    if (isEdit && product) {
        modalTitle.textContent = `Edit Product: ${product.name}`;
        document.getElementById('product-id').value = product.id;
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-image').value = product.image;
    } else {
        modalTitle.textContent = 'Add New Product';
        document.getElementById('product-id').value = '';
    }
    
    productModal.style.display = 'block';
}

function closeProductModal() {
    if (productModal) {
        productModal.style.display = 'none';
        productForm.reset();
    }
}

function renderAdminProductList(listToRender = products) {
    const adminListBody = document.getElementById('admin-product-list');
    if (!adminListBody) return;
    adminListBody.innerHTML = '';

    if (listToRender.length === 0) {
        adminListBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No products available.</td></tr>';
        return;
    }
    
    listToRender.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>₹${product.price.toFixed(2)}</td>
            <td>${product.image}</td>
            <td>
                <button class="action-btn btn-edit" data-id="${product.id}">Edit</button>
                <button class="action-btn btn-delete" data-id="${product.id}">Delete</button>
            </td>
        `;
        adminListBody.appendChild(row);
    });
}


function handleProductFormSubmit(event) {
    event.preventDefault();

    const productId = document.getElementById('product-id').value;
    const newName = document.getElementById('product-name').value.trim();
    const newPrice = parseFloat(document.getElementById('product-price').value);
    const newImage = document.getElementById('product-image').value.trim();

    if (!newName || isNaN(newPrice) || newPrice <= 0 || !newImage) {
        showCustomAlert("Please fill all fields correctly. Price must be positive.", false);
        return;
    }

    // Simulate server delay
    setTimeout(() => {
        if (productId) {
            // EDIT LOGIC
            const index = products.findIndex(p => p.id === parseInt(productId));
            if (index !== -1) {
                products[index] = {
                    id: parseInt(productId),
                    name: newName,
                    price: newPrice,
                    image: newImage
                };
                showCustomAlert(`${newName} updated successfully!, true`);
            }
        } else {
            // ADD LOGIC
            const newProduct = {
                id: nextProductId++,
                name: newName,
                price: newPrice,
                image: newImage
            };
            products.push(newProduct);
            showCustomAlert(`${newName} added successfully!, true`);
        }
        
        localStorage.setItem('products', JSON.stringify(products));
        renderAdminProductList(products); 
        if (document.getElementById('product-list')) {
             renderProducts(); 
        }
        closeProductModal();

    }, 500); 
}

function handleAddProduct() {
    openProductModal(false);
}

function handleEditProduct(productId) {
    const productToEdit = products.find(p => p.id === productId);
    if (!productToEdit) {
        showCustomAlert('Product not found.', false);
        return;
    }
    openProductModal(true, productToEdit);
}

async function handleDeleteProduct(productId) {
    if (confirm(`Are you sure you want to delete Product ID ${productId}?`)) {
        await new Promise(resolve => setTimeout(resolve, 300));
        const initialLength = products.length;
        products = products.filter(p => p.id !== productId);
        
        if (products.length < initialLength) {
            showCustomAlert(`Product ID ${productId} deleted successfully!, true`);
            localStorage.setItem('products', JSON.stringify(products)); 
            renderAdminProductList(products);
            if (document.getElementById('product-list')) {
                 renderProducts(); 
            }
        } else {
            showCustomAlert('Deletion failed or product not found.', false);
        }
    }
}


function checkAdminAuth() {
    const userRole = localStorage.getItem('userRole');
    const token = localStorage.getItem('userToken');

    if (window.location.pathname.includes('admin_dashboard.html')) {
        if (userRole !== 'admin' || !token) {
            showCustomAlert('Access Denied. Please log in as an Admin.', false);
            window.location.href = 'admin_login.html';
        } else {
            renderAdminProductList();
        }
    }
}

// ===============================================
// MAIN INITIALIZATION & EVENT LISTENERS
// ===============================================

document.addEventListener('DOMContentLoaded', () => {
    
    // UI Element References
    const hamburgerButton = document.getElementById('hamburger-menu');
    const navWrapper = document.getElementById('nav-wrapper'); 
    const cartButton = document.getElementById('cart-button');
    const cartPopup = document.getElementById('cart-popup');
    const closeCartButton = document.getElementById('close-cart');
    const searchButton = document.getElementById('search-button');
    const searchInput = document.getElementById('search-input');
    const mainCheckoutBtn = document.querySelector('.checkout-btn'); // Main checkout button
    
    // PROFILE/MODAL ELEMENTS
    const profileIconContainer = document.getElementById('profile-icon-container');
    const closeProfileModalBtn = document.getElementById('close-profile-modal');
    const logoutBtnModal = document.getElementById('logout-btn-modal');
    const profileModal = document.getElementById('profile-modal');
    const loginLinkNav = document.getElementById('login-link-nav');

    // Admin elements
    const adminLogoutBtn = document.getElementById('admin-logout-btn');
    const addProductBtn = document.getElementById('add-product-btn');
    const adminProductListBody = document.getElementById('admin-product-list'); 
    const closeProductModalBtn = document.getElementById('close-product-modal'); 

    // --- Mobile Nav Toggle ---
    if (hamburgerButton && navWrapper) {
        hamburgerButton.addEventListener('click', () => {
            navWrapper.classList.toggle('menu-open'); 
        });
    }
    
    // --- Profile Modal Listeners ---
    if (profileIconContainer) {
        profileIconContainer.addEventListener('click', openProfileModal);
    }
    if (loginLinkNav) {
        loginLinkNav.addEventListener('click', (e) => {
            if (localStorage.getItem('userToken')) {
                e.preventDefault(); 
                openProfileModal();
            }
        });
    }

    if (closeProfileModalBtn) {
        closeProfileModalBtn.addEventListener('click', closeProfileModal);
    }
    if (logoutBtnModal) {
        logoutBtnModal.addEventListener('click', handleLogout);
    }
    if (profileModal) {
        window.addEventListener('click', (e) => {
            if (e.target === profileModal) {
                closeProfileModal();
            }
        });
    }

    // --- Cart Popup Toggle & Search ---
    if (cartButton && cartPopup) {
        cartButton.addEventListener('click', (e) => {
            e.stopPropagation(); 
            cartPopup.classList.toggle('cart-popup-hidden');
            updateCartDisplay(); 
        });
        if (closeCartButton) {
            closeCartButton.addEventListener('click', () => {
                cartPopup.classList.add('cart-popup-hidden');
            });
        }
        document.addEventListener('click', (e) => {
            if (cartPopup && !cartPopup.contains(e.target) && !cartButton.contains(e.target) && !cartPopup.classList.contains('cart-popup-hidden')) {
                 cartPopup.classList.add('cart-popup-hidden');
            }
        });
    }

    // ⭐ NEW: Main Checkout Button Listener
    if (mainCheckoutBtn) {
        mainCheckoutBtn.addEventListener('click', checkoutAll);
    }

    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    // --- Admin Dashboard Specific Listeners ---
    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener('click', handleLogout);
    }
    
    // Product Modal Listeners
    if (addProductBtn) {
        addProductBtn.addEventListener('click', handleAddProduct);
    }
    if (closeProductModalBtn) {
        closeProductModalBtn.addEventListener('click', closeProductModal);
    }
    if (productModal) {
        window.addEventListener('click', (e) => {
            if (e.target === productModal) {
                closeProductModal();
            }
        });
    }
    if (productForm) {
        productForm.addEventListener('submit', handleProductFormSubmit);
    }

    if (adminProductListBody) {
        adminProductListBody.addEventListener('click', (event) => {
            const target = event.target;
            const productId = parseInt(target.dataset.id);

            if (target.classList.contains('btn-edit')) {
                handleEditProduct(productId);
            } else if (target.classList.contains('btn-delete')) {
                handleDeleteProduct(productId);
            }
        });
    }

    // --- User Registration ---
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            const nameValue = document.getElementById('name').value;
            const emailValue = document.getElementById('reg-email').value; 
            const passwordValue = document.getElementById('reg-password').value;

            if (emailValue.toLowerCase() === 'admin@deemall.com') {
                 showCustomAlert('Admin accounts must be created directly on the server. You cannot register a new admin account via this form.', false);
                 return;
            }

            try {
                const response = await fetch('http://localhost:3000/api/auth/register', { 
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: nameValue, email: emailValue, password: passwordValue })
                });
                const data = await response.json();
                if (response.ok) {
                    showCustomAlert('Registration Successful! Please login now.', true); 
                    setTimeout(() => {
                        window.location.href = 'account.html'; 
                    }, 2000); 
                } else {
                    showCustomAlert('Registration Failed: ' + (data.message || 'Unknown error.'), false);
                }
            } catch (error) {
                showCustomAlert('Registration failed. Check server connection (port 3000).', false);
            }
        });
    }

    // --- User Login ---
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(event) {
            event.preventDefault(); 
            const userIdentifier = document.getElementById('email').value;
            const passwordValue = document.getElementById('password').value;
            
            try {
                const response = await fetch('http://localhost:3000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: userIdentifier, password: passwordValue })
                });

                const data = await response.json();
                
                if (response.ok) {
                    const userFullName = data.username || data.role || 'User'; 
                    
                    localStorage.setItem('userToken', data.token);
                    localStorage.setItem('userRole', data.role || 'user');
                    localStorage.setItem('userName', userFullName); 
                    
                    showCustomAlert(`Login Successful! Welcome ${userFullName}, true`); 
                    updateProfileUI(); 

                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 2000);

                } else {
                    showCustomAlert('Login Failed: ' + (data.message || 'Invalid credentials.'), false);
                }
            } catch (error) {
                showCustomAlert('Login failed. Check server connection (port 3000).', false);
            }
        });
    }
    
    // --- Admin Login ---
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', async function(event) {
            event.preventDefault(); 
            const emailValue = document.getElementById('admin-email').value; 
            const passwordValue = document.getElementById('admin-password').value;

            try {
                const response = await fetch('http://localhost:3000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: emailValue, password: passwordValue })
                });

                const data = await response.json();
                
                if (response.ok) {
                    if (data.role !== 'admin') {
                         showCustomAlert('Login successful, but this account is not an Admin.', false); 
                         return;
                    }
                    
                    const adminFullName = data.username || 'Admin';

                    localStorage.setItem('userToken', data.token);
                    localStorage.setItem('userRole', data.role); 
                    localStorage.setItem('userName', adminFullName); 
                    
                    showCustomAlert('Admin Login Successful! Redirecting to dashboard...', true); 
                    updateProfileUI();

                    setTimeout(() => {
                        window.location.href = 'admin_dashboard.html'; 
                    }, 2000);
                    
                } else {
                    showCustomAlert('Admin Login Failed: ' + (data.message || 'Invalid Admin credentials.'), false); 
                }
            } catch (error) {
                showCustomAlert('Admin Login failed. Check server connection (port 3000).', false); 
            }
        });
    }


    // --- 4. Page Load Initialization ---
    if (document.getElementById('product-list')) {
        renderProducts();
    }
    updateCartDisplay(); 
    checkAdminAuth(); 
    updateProfileUI(); 
});