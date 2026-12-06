const trackingForm = document.querySelector("#tracking-form");
const trackingOrderNumber = document.querySelector("#tracking-order-number");
const trackingEmail = document.querySelector("#tracking-email");
const trackingStatus = document.querySelector("#tracking-status");
const trackingResult = document.querySelector("#tracking-result");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function showTrackedOrder(order) {
  const placedAt = new Date(order.createdAt).toLocaleString();
  const itemRows = order.items.map((item) => `
    <p><span>${escapeHtml(item.name)} × ${item.quantity}</span><span>${money.format(item.price * item.quantity)}</span></p>
  `).join("");
  trackingResult.innerHTML = `
    <div class="tracking-result-header">
      <div><h3>Order ${escapeHtml(order.orderNumber)}</h3><p>Placed ${escapeHtml(placedAt)} · ${escapeHtml(order.email)}</p></div>
      <span class="tracking-badge">Confirmed</span>
    </div>
    <ol class="tracking-steps" aria-label="Demo order progress">
      <li class="complete" aria-current="step">Order confirmed</li>
      <li>Preparing plants</li>
      <li>On the way</li>
      <li>Delivered</li>
    </ol>
    <div class="tracking-order-items">
      ${itemRows}
      <p><span>Total · ${escapeHtml(order.paymentMethod)}</span><span>${money.format(order.total)}</span></p>
    </div>`;
  trackingResult.hidden = false;
}

trackingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  trackingResult.hidden = true;
  const savedOrders = window.GreenNestOrderStore.readAll();
  if (savedOrders === null) {
    trackingStatus.textContent = "We couldn't read saved orders from this browser. Please try again later.";
    return;
  }

  const orderNumber = trackingOrderNumber.value.trim().toUpperCase();
  const email = trackingEmail.value.trim().toLowerCase();
  const order = savedOrders.find((savedOrder) =>
    savedOrder.orderNumber === orderNumber && savedOrder.email === email
  );
  if (!order) {
    trackingStatus.textContent = "No matching order found. Check both details and use the same browser as checkout.";
    return;
  }

  trackingStatus.textContent = "Demo order found. Live shipping updates aren't connected.";
  showTrackedOrder(order);
});

const orderNumber = new URLSearchParams(window.location.search).get("order");
if (orderNumber) {
  trackingOrderNumber.value = orderNumber;
  trackingStatus.textContent = "Enter the checkout email to look up this locally saved demo order.";
}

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
