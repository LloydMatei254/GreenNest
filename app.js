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

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-button.selected").classList.remove("selected");
    button.classList.add("selected");
    const filter = button.dataset.filter;
    document.querySelectorAll(".product-card").forEach((card) => {
      const categories = card.dataset.category.split(" ");
      card.classList.toggle("hidden", filter !== "all" && !categories.includes(filter));
    });
  });
});

let itemCount = 0;
const cartCount = document.querySelector(".cart-count");
const toast = document.querySelector(".toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

document.querySelectorAll(".quick-add").forEach((button) => {
  button.addEventListener("click", () => {
    itemCount += 1;
    cartCount.textContent = String(itemCount);
    const productName = button.closest(".product-card").querySelector("h3").textContent;
    showToast(`${productName} added to your bag`);
  });
});

document.querySelector(".cart-button").addEventListener("click", () => {
  showToast(itemCount ? `You have ${itemCount} ${itemCount === 1 ? "plant" : "plants"} in your bag` : "Your bag is looking a little leafy-empty");
});

document.querySelector(".search-button").addEventListener("click", () => {
  document.querySelector("#plants").scrollIntoView({ behavior: "smooth" });
  document.querySelector(".product-filters").scrollIntoView({ behavior: "smooth", block: "center" });
  showToast("Browse our favorite plants below");
});

document.querySelector(".newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.querySelector("#email");
  if (!email.checkValidity()) {
    email.reportValidity();
    return;
  }
  document.querySelector(".form-message").textContent = "You're on the list! Keep an eye on your inbox.";
  email.value = "";
});
