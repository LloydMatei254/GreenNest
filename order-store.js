(() => {
  const storageKey = "greennest.demo-orders.v1";
  const paymentMethods = ["Card terminal", "Cash", "Mobile wallet"];

  function isSavedOrder(order) {
    if (!order || typeof order !== "object" || typeof order.orderNumber !== "string" ||
      !/^GN-[A-Z0-9]+-[A-Z0-9]{4}$/.test(order.orderNumber)) return false;
    if (typeof order.email !== "string" || !order.email ||
      typeof order.createdAt !== "string" || !Number.isFinite(Date.parse(order.createdAt))) return false;
    if (!paymentMethods.includes(order.paymentMethod) || order.status !== "confirmed") return false;
    if (!Array.isArray(order.items) || order.items.length === 0) return false;
    const validItems = order.items.every((item) =>
      item && typeof item.name === "string" && item.name.length > 0 &&
      Number.isFinite(item.price) && item.price > 0 &&
      Number.isInteger(item.quantity) && item.quantity > 0
    );
    if (!validItems) return false;
    const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    return order.subtotal === subtotal && order.tax === tax && order.total === subtotal + tax;
  }

  function readAll() {
    try {
      const storedOrders = window.localStorage.getItem(storageKey);
      if (storedOrders === null) return [];
      const orders = JSON.parse(storedOrders);
      if (!Array.isArray(orders) || !orders.every(isSavedOrder)) {
        throw new TypeError("Saved order data has an unexpected format.");
      }
      return orders;
    } catch (error) {
      console.error("Could not read GreenNest demo orders from this browser.", error);
      return null;
    }
  }

  function createOrderNumber(savedOrders) {
    let orderNumber;
    do {
      const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "0");
      orderNumber = `GN-${Date.now().toString(36).toUpperCase()}-${suffix}`;
    } while (savedOrders.some((order) => order.orderNumber === orderNumber));
    return orderNumber;
  }

  function save(order, savedOrders) {
    if (!isSavedOrder(order) || savedOrders.some((savedOrder) => savedOrder.orderNumber === order.orderNumber)) {
      console.error("The GreenNest demo order could not be saved because its data is invalid.");
      return false;
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify([...savedOrders, order]));
      return true;
    } catch (error) {
      console.error("Could not save the GreenNest demo order in this browser.", error);
      return false;
    }
  }

  window.GreenNestOrderStore = Object.freeze({ readAll, createOrderNumber, save });
})();
