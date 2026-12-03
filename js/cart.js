/**
 * Order Cart Module for Lelap Kecil
 * Persists items in localStorage under "lelap_cart" with try/catch,
 * mirrors JSON into window.name ("lk:" prefix) for file:// tab navigation,
 * and falls back to an in-memory array when storage is unavailable.
 * Dispatches "cart:change" on window after every mutation.
 */
(function (LK) {
  'use strict';

  var STORAGE_KEY = 'lelap_cart';
  var WINDOW_NAME_PREFIX = 'lk:';
  var MIN_QTY = 1;
  var MAX_QTY = 20;

  // In-memory fallback when localStorage and window.name are unavailable
  var memoryCart = [];

  function clampQty(qty) {
    var parsed = parseInt(qty, 10);
    if (isNaN(parsed) || parsed < MIN_QTY) return MIN_QTY;
    if (parsed > MAX_QTY) return MAX_QTY;
    return parsed;
  }

  function makeItemKey(productId, size, colorIndex) {
    return productId + '::' + size + '::' + colorIndex;
  }

  function readStorage() {
    // 1. Prefer localStorage
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      // Ignore localStorage errors (e.g. restricted file:// or private mode)
    }

    // 2. Fallback to window.name ("lk:" prefix) for file:// same-tab navigation
    try {
      if (typeof window.name === 'string' && window.name.indexOf(WINDOW_NAME_PREFIX) === 0) {
        var parsedName = JSON.parse(window.name.slice(WINDOW_NAME_PREFIX.length));
        if (Array.isArray(parsedName)) return parsedName;
      }
    } catch (err) {
      // Ignore parse errors
    }

    // 3. In-memory fallback
    return memoryCart.map(function (item) { return Object.assign({}, item); });
  }

  function writeStorage(items) {
    memoryCart = items.map(function (item) { return Object.assign({}, item); });
    var serialized = JSON.stringify(items);

    try {
      window.name = WINDOW_NAME_PREFIX + serialized;
    } catch (err) {
      // Ignore window.name errors
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch (err) {
      // Fallback already updated in memoryCart & window.name
    }

    dispatchCartChange();
  }

  function dispatchCartChange() {
    window.dispatchEvent(
      new CustomEvent('cart:change', {
        detail: {
          count: count(),
          subtotal: subtotal(),
          items: getItems()
        }
      })
    );
  }

  function getItems() {
    var rawItems = readStorage();
    var products = LK.products || [];
    var validItems = [];

    for (var i = 0; i < rawItems.length; i++) {
      var entry = rawItems[i];
      var product = products.find(function (p) { return p.id === entry.productId; });
      if (!product) continue;

      var size = product.sizes.indexOf(entry.size) !== -1 ? entry.size : product.sizes[0];
      var colorIndex = (entry.colorIndex >= 0 && entry.colorIndex < product.colors.length)
        ? entry.colorIndex
        : 0;
      var qty = clampQty(entry.qty);

      validItems.push({
        key: makeItemKey(product.id, size, colorIndex),
        productId: product.id,
        size: size,
        colorIndex: colorIndex,
        qty: qty,
        product: product,
        colorName: product.colorNames[colorIndex] || 'Standar',
        colorHex: product.colors[colorIndex] || '#E8DCC4',
        lineTotal: product.price * qty
      });
    }

    return validItems;
  }

  function addItem(productId, size, colorIndex, qty) {
    if (colorIndex === undefined) colorIndex = 0;
    if (qty === undefined) qty = 1;

    var products = LK.products || [];
    var product = products.find(function (p) { return p.id === productId; });
    if (!product) return;

    var validSize = product.sizes.indexOf(size) !== -1 ? size : product.sizes[0];
    var validColor = (colorIndex >= 0 && colorIndex < product.colors.length) ? colorIndex : 0;
    var key = makeItemKey(productId, validSize, validColor);

    var items = readStorage();
    var existing = items.find(function (item) { return item.key === key; });

    if (existing) {
      existing.qty = clampQty(existing.qty + (parseInt(qty, 10) || 1));
    } else {
      items.push({
        key: key,
        productId: productId,
        size: validSize,
        colorIndex: validColor,
        qty: clampQty(qty)
      });
    }

    writeStorage(items);
  }

  function removeItem(key) {
    var items = readStorage().filter(function (i) { return i.key !== key; });
    writeStorage(items);
  }

  function setQty(key, qty) {
    var items = readStorage();
    var target = items.find(function (i) { return i.key === key; });
    if (!target) return;
    target.qty = clampQty(qty);
    writeStorage(items);
  }

  function updateItemVariant(oldKey, newSize, newColorIndex) {
    var items = readStorage();
    var idx = items.findIndex(function (i) { return i.key === oldKey; });
    if (idx === -1) return;

    var current = items[idx];
    var newKey = makeItemKey(current.productId, newSize, newColorIndex);
    if (newKey === oldKey) return;

    var duplicate = items.find(function (i) { return i.key === newKey; });
    if (duplicate) {
      duplicate.qty = clampQty(duplicate.qty + current.qty);
      items.splice(idx, 1);
    } else {
      current.key = newKey;
      current.size = newSize;
      current.colorIndex = newColorIndex;
    }

    writeStorage(items);
  }

  function clear() {
    writeStorage([]);
  }

  function count() {
    return getItems().reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function subtotal() {
    return getItems().reduce(function (sum, item) { return sum + item.lineTotal; }, 0);
  }

  LK.cart = {
    makeItemKey: makeItemKey,
    getItems: getItems,
    addItem: addItem,
    removeItem: removeItem,
    setQty: setQty,
    updateItemVariant: updateItemVariant,
    clear: clear,
    count: count,
    subtotal: subtotal
  };
})(window.LK = window.LK || {});
