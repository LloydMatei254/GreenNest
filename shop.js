const products = [
  { id: "philodendron", name: "Philodendron", price: 28, description: "Easy care · 6″ nursery pot", categories: ["easy", "pet"], stock: 12, tag: "Bestseller", image: "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=700&q=85" },
  { id: "peace-lily", name: "Peace Lily", price: 32, description: "Soft blooms · 5″ ceramic pot", categories: ["easy", "pet"], stock: 8, tag: "", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=700&q=85" },
  { id: "caladium", name: "Caladium", price: 24, description: "Bright indirect light · 5″ pot", categories: ["easy"], stock: 9, tag: "New", image: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=700&q=85" },
  { id: "zz-plant", name: "ZZ Plant", price: 30, description: "Low light · 6″ nursery pot", categories: ["easy", "pet"], stock: 15, tag: "", image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=700&q=85" },
  { id: "fiddle-leaf-fig", name: "Fiddle Leaf Fig", price: 58, description: "Bright light · 8″ ceramic pot", categories: ["statement"], stock: 4, tag: "Statement", image: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=700&q=85" },
  { id: "anthurium", name: "Anthurium", price: 36, description: "Flowering · 5″ nursery pot", categories: ["statement", "pet"], stock: 7, tag: "", image: "https://images.unsplash.com/photo-1598880940080-ff9a29891b85?auto=format&fit=crop&w=700&q=85" },
  { id: "golden-pothos", name: "Golden Pothos", price: 26, description: "Easy care · 6″ hanging pot", categories: ["easy", "pet"], stock: 11, tag: "Staff pick", image: "https://images.unsplash.com/photo-1604762524889-3e2fcc145683?auto=format&fit=crop&w=700&q=85" },
  { id: "rubber-plant", name: "Rubber Plant", price: 34, description: "Easy care · 6″ nursery pot", categories: ["easy"], stock: 6, tag: "", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=700&q=85" },
  { id: "care-kit", name: "Plant Care Kit", price: 18, description: "Pruning shears · mister · care guide", categories: ["accessory"], stock: 10, tag: "Plant care", image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=700&q=85" },
  { id: "ceramic-planter", name: "Ceramic Planter", price: 22, description: "Hand-finished · 6″ · drainage hole", categories: ["accessory"], stock: 5, tag: "", image: "https://images.unsplash.com/photo-1487700160041-babef9c3cb55?auto=format&fit=crop&w=700&q=85" }
];

const cart = new Map();
const productGrid = document.querySelector("#product-grid");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const resultCount = document.querySelector("#result-count");
const searchInput = document.querySelector("#product-search");
const toast = document.querySelector(".toast");
const checkoutDialog = document.querySelector("#checkout-dialog");
const checkoutForm = document.querySelector("#checkout-form");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
let selectedCategory = "all";
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function renderProducts() {
  const search = searchInput.value.trim().toLowerCase();
  const visibleProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.categories.includes(selectedCategory);
    const matchesSearch = `${product.name} ${product.description} ${product.categories.join(" ")}`.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });

  resultCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "item" : "items"}`;
  document.querySelector("#empty-results").hidden = visibleProducts.length > 0;
  productGrid.innerHTML = visibleProducts.map((product) => {
    const inCart = cart.get(product.id) || 0;
    const soldOut = inCart >= product.stock;
    const stockText = product.stock <= 5 ? `Only ${product.stock - inCart} left` : `${product.stock - inCart} in stock`;
    return `
      <article class="shop-product-card">
        <div class="shop-product-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          ${product.tag ? `<span class="shop-product-tag">${product.tag}</span>` : ""}
        </div>
        <div class="shop-product-details">
          <div class="shop-product-title-row"><h3>${product.name}</h3><strong>${money.format(product.price)}</strong></div>
          <p>${product.description}</p>
          <div class="shop-product-footer">
            <span class="stock-status${product.stock <= 5 ? " low-stock" : ""}">${soldOut ? "Out of stock" : stockText}</span>
            <button class="add-to-order" type="button" data-add-product="${product.id}" aria-label="Add ${product.name} to order" ${soldOut ? "disabled" : ""}>
              <span aria-hidden="true">+</span> Add
            </button>
          </div>
        </div>
      </article>`;
  }).join("");
}

function renderCart() {
  let quantity = 0;
  let subtotal = 0;
  const lines = [];

  cart.forEach((count, id) => {
    const product = products.find((item) => item.id === id);
    if (!product || count < 1) return;
    quantity += count;
    subtotal += product.price * count;
    lines.push(`
      <article class="cart-line">
        <img class="cart-line-image" src="${product.image}" alt="" loading="lazy">
        <div class="cart-line-info">
          <h3>${product.name}</h3>
          <p>${money.format(product.price)} each</p>
          <div class="quantity-control" aria-label="${product.name} quantity">
            <button type="button" data-quantity-action="decrease" data-product-id="${id}" aria-label="Remove one ${product.name}">−</button>
            <span>${count}</span>
            <button type="button" data-quantity-action="increase" data-product-id="${id}" aria-label="Add one ${product.name}">+</button>
          </div>
        </div>
        <div class="cart-line-end">
          <strong>${money.format(product.price * count)}</strong>
          <button class="remove-item" type="button" data-quantity-action="remove" data-product-id="${id}" aria-label="Remove ${product.name} from order">Remove</button>
        </div>
      </article>`);
  });

  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + tax;
  cartItems.innerHTML = lines.join("");
  cartEmpty.hidden = quantity > 0;
  cartItems.hidden = quantity === 0;
  document.querySelector("#subtotal").textContent = money.format(subtotal);
  document.querySelector("#tax").textContent = money.format(tax);
  document.querySelector("#total").textContent = money.format(total);
  document.querySelector("#checkout-total").textContent = money.format(total);
  document.querySelector("#dialog-total").textContent = money.format(total);
  document.querySelector("#header-cart-count").textContent = String(quantity);
  document.querySelector("#checkout-button").disabled = quantity === 0;
  renderProducts();
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-product]");
  if (!button) return;
  const product = products.find((item) => item.id === button.dataset.addProduct);
  if (!product) return;
  const quantity = cart.get(product.id) || 0;
  if (quantity >= product.stock) {
    showToast(`${product.name} is out of stock`);
    return;
  }
  cart.set(product.id, quantity + 1);
  renderCart();
  showToast(`${product.name} added to your order`);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity-action]");
  if (!button) return;
  const id = button.dataset.productId;
  const quantity = cart.get(id) || 0;
  if (button.dataset.quantityAction === "remove" || (button.dataset.quantityAction === "decrease" && quantity <= 1)) {
    cart.delete(id);
  } else if (button.dataset.quantityAction === "decrease") {
    cart.set(id, quantity - 1);
  } else if (button.dataset.quantityAction === "increase") {
    const product = products.find((item) => item.id === id);
    if (product && quantity < product.stock) {
      cart.set(id, quantity + 1);
    } else {
      showToast(`${product.name} is out of stock`);
    }
  }
  renderCart();
});

document.querySelectorAll(".shop-filter").forEach((button) => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    document.querySelector(".shop-filter.selected").classList.remove("selected");
    button.classList.add("selected");
    document.querySelectorAll(".shop-filter").forEach((filter) => {
      filter.setAttribute("aria-pressed", String(filter === button));
    });
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);
document.querySelector(".shop-cart-link").addEventListener("click", (event) => {
  if (cart.size === 0) {
    event.preventDefault();
    showToast("Your order is empty — add a plant to get started");
  }
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  if (cart.size > 0) checkoutDialog.showModal();
});

document.querySelector("#close-checkout").addEventListener("click", () => checkoutDialog.close());

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (cart.size === 0) {
    checkoutDialog.close();
    return;
  }

  const method = document.querySelector("#payment-method").value;
  const email = document.querySelector("#receipt-email").value.trim().toLowerCase();
  const savedOrders = window.GreenNestOrderStore.readAll();
  if (savedOrders === null) {
    showToast("Couldn't save this demo order");
    return;
  }

  const subtotal = Array.from(cart.entries()).reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + product.price * quantity;
  }, 0);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const order = {
    orderNumber: window.GreenNestOrderStore.createOrderNumber(savedOrders),
    email,
    createdAt: new Date().toISOString(),
    status: "confirmed",
    paymentMethod: method,
    items: Array.from(cart.entries()).map(([id, quantity]) => {
      const product = products.find((item) => item.id === id);
      return { id, name: product.name, price: product.price, quantity };
    }),
    subtotal,
    tax,
    total: subtotal + tax
  };
  if (!window.GreenNestOrderStore.save(order, savedOrders)) {
    showToast("Couldn't save this demo order");
    return;
  }

  cart.clear();
  renderCart();
  checkoutDialog.close();
  checkoutForm.reset();
  window.location.href = `track-order.html?order=${encodeURIComponent(order.orderNumber)}`;
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

renderCart();
