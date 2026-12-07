document.addEventListener('DOMContentLoaded', () => {
  const STORE_PHONE = '79280455335';
  const STORAGE_KEY = 'kakashura_cart_v1';

  let cart = {};
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) cart = JSON.parse(saved);
  } catch (e) {
    cart = {};
  }

  const cartCountEl = document.getElementById('cartCount');
  const orderTextarea = document.getElementById('userOrder');
  const orderTotalEl = document.getElementById('orderTotal');
  const floatingCart = document.getElementById('floatingCart');
  const floatingCountEl = document.getElementById('floatingCount');
  const floatingTotalEl = document.getElementById('floatingTotal');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  const toastEl = document.getElementById('toast');

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {}
  }

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.remove('hidden');
    setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  function formatItemsWord(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `В корзине: ${count} товар`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `В корзине: ${count} товара`;
    return `В корзине: ${count} товаров`;
  }

  function updateCartUI() {
    let totalCount = 0;
    let totalSum = 0;
    const lines = [];

    for (const [name, item] of Object.entries(cart)) {
      if (item && item.qty > 0) {
        totalCount += item.qty;
        totalSum += item.qty * item.price;
        lines.push(`• ${name} — ${item.qty} шт. (${item.qty * item.price} ₽)`);
      }
    }

    cartCountEl.textContent = totalCount;
    orderTotalEl.textContent = `Итого: ${totalSum} ₽`;
    orderTextarea.value = lines.join('\n');
    saveCart();

    if (floatingCart) {
      if (totalCount > 0) {
        floatingCart.classList.remove('hidden');
        floatingCountEl.textContent = formatItemsWord(totalCount);
        floatingTotalEl.textContent = `${totalSum} ₽`;
      } else {
        floatingCart.classList.add('hidden');
      }
    }
  }

  function renderCardControl(footer, name, price) {
    const qty = cart[name]?.qty || 0;
    const existing = footer.querySelector('.add-btn, .qty-control');
    if (existing) existing.remove();

    if (qty === 0) {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn-glass btn-sm add-btn';
      addBtn.dataset.name = name;
      addBtn.dataset.price = price;
      addBtn.textContent = '+ В корзину';
      addBtn.addEventListener('click', () => {
        cart[name] = { price, qty: 1 };
        renderCardControl(footer, name, price);
        updateCartUI();
      });
      footer.appendChild(addBtn);
    } else {
      const control = document.createElement('div');
      control.className = 'qty-control';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'qty-btn';
      minusBtn.textContent = '−';
      minusBtn.addEventListener('click', () => {
        cart[name].qty -= 1;
        if (cart[name].qty <= 0) delete cart[name];
        renderCardControl(footer, name, price);
        updateCartUI();
      });

      const valSpan = document.createElement('span');
      valSpan.className = 'qty-value';
      valSpan.textContent = qty;

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'qty-btn';
      plusBtn.textContent = '+';
      plusBtn.addEventListener('click', () => {
        cart[name].qty += 1;
        renderCardControl(footer, name, price);
        updateCartUI();
      });

      control.append(minusBtn, valSpan, plusBtn);
      footer.appendChild(control);
    }
  }

  const productCards = document.querySelectorAll('.product-card');
  productCards.forEach((card) => {
    const btn = card.querySelector('.add-btn');
    const footer = card.querySelector('.product-footer');
    if (!btn || !footer) return;

    const name = btn.dataset.name;
    const price = Number(btn.dataset.price);
    card.dataset.productName = name;
    card.dataset.productPrice = price;
    renderCardControl(footer, name, price);
  });

  updateCartUI();

  // Фильтры категорий каталога
  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.dataset.filter;

      productCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        if (filter === 'all' || categories.includes(filter)) {
          card.classList.remove('hidden-card');
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  });

    // Кнопки «Поделиться»
  async function shareSite() {
    const shareData = {
      title: 'Молочная кухня «Какашура» — Махачкала',
      text: 'Свежее натуральное молоко, детский творожок и биолакт каждый день. Самовывоз: пр. Гамидова, 13.',
      url: 'https://github.io'
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (e) {}
    }

    try {
      await navigator.clipboard.writeText(shareData.url);
      showToast('Ссылка на сайт скопирована!');
    } catch (e) {
      showToast('Ссылка: https://github.io');
    }
  }


  document.getElementById('shareHeaderBtn')?.addEventListener('click', shareSite);
  document.getElementById('shareCardBtn')?.addEventListener('click', shareSite);

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      for (const key of Object.keys(cart)) delete cart[key];
      productCards.forEach((card) => {
        const footer = card.querySelector('.product-footer');
        const name = card.dataset.productName;
        const price = Number(card.dataset.productPrice || 0);
        if (footer && name) renderCardControl(footer, name, price);
      });
      updateCartUI();
      status.textContent = 'Корзина очищена.';
      setTimeout(() => { status.textContent = ''; }, 2500);
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('userName').value.trim();
      const contact = document.getElementById('userContact').value.trim();
      const orderText = orderTextarea.value.trim() || 'Уточнить наличие';
      const totalText = orderTotalEl.textContent;

      const message = `Здравствуйте! Хочу оформить заказ в молочной кухне «Какашура» (самовывоз: пр. Гамидова, 13):\n\nИмя: ${name}\nТелефон: ${contact}\n\nСостав заказа:\n${orderText}\n\n${totalText}`;
      const waUrl = `https://wa.me{STORE_PHONE}?text=${encodeURIComponent(message)}`;

      status.textContent = 'Открываем WhatsApp для оформления заказа...';
      window.open(waUrl, '_blank');
    });
  }
});
