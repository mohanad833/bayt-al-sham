const category = document.querySelector('#category');
const menu = document.querySelector('#menu');
const categoryPhotos = {
  "الفراخ المشوية": "category-0",
  "اللحوم المشوية": "category-1",
  "مكس جريل بيت الشام": "category-2",
  "البروستد": "category-3",
  "الكرسبي": "category-4",
  "الفرايد المسحب": "category-4",
  "الفرنساوي": "category-5",
  "البرجر": "category-6",
  "ساندوتشات الفرايد": "category-7",
  "الصواني والوجبات": "category-2",
  "الشاورما العائلي": "category-8",
  "السندوتشات": "category-9",
  "بوكسات العربي": "category-10",
  "الكريب": "category-12",
  "المقبلات": "category-13",
  "السلطات": "category-14",
  "العصائر": "category-15",
  "الكعك": "category-16",
  "صحون ترويقة": "category-17",
  "الحلو": "category-18",
  "البيتزا": "category-19",
  "بوكسات البيتزا": "category-20",
  "المناقيش": "category-21",
  "مناقيش لبنة": "category-22",
  "مناقيش كيري": "category-22",
  "العجة": "category-23",
  "ترويقة الصباح": "category-23"
};
const quickGroups = {
  shawarma: ['الشاورما العائلي', 'السندوتشات', 'بوكسات العربي'],
  grills: ['الفراخ المشوية', 'اللحوم المشوية', 'مكس جريل بيت الشام'],
};
const products = Object.entries(catalog).flatMap(([section, items]) =>
  items.map(([name, options]) => ({
    section, name, options: Array.isArray(options) ? options : [['', options]],
  })),
);
const variants = new Map(products.flatMap(({section, name, options}) =>
  options.map(([size, price]) => [JSON.stringify([section, name, size]), {name, size, price}]),
));
const currency = new Intl.NumberFormat('ar-EG');
const money = value => currency.format(value) + ' جنيه';
const storageKey = 'bayt-al-sham-cart-v1';
const basket = new Map();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) for (const entry of saved) {
    if (!Array.isArray(entry)) continue;
    const [key, count] = entry;
    if (variants.has(key) && Number.isInteger(count) && count > 0 && count <= 99) basket.set(key, count);
  }
} catch {}
const dialog = document.querySelector('#cart');
const cartItems = document.querySelector('#cart-items');
const cartTotal = document.querySelector('#cart-total');
const summary = document.querySelector('#cart-summary');
const status = document.querySelector('#cart-status');
const tabs = [...document.querySelectorAll('.tabs button')];

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(text, label, action) {
  const node = element('button', text);
  node.type = 'button';
  node.setAttribute('aria-label', label);
  node.addEventListener('click', action);
  return node;
}
function changeQuantity(key, count) {
  if (count > 0) basket.set(key, Math.min(count, 99));
  else basket.delete(key);
  try { localStorage.setItem(storageKey, JSON.stringify([...basket])); } catch {}
  status.textContent = variants.get(key).name + ' · الكمية ' + (basket.get(key) || 0);
  renderCart();
}
function renderCart() {
  let total = 0;
  let count = 0;
  const focused = document.activeElement?.dataset.cartControl;
  cartItems.replaceChildren();
  for (const [key, quantity] of basket) {
    const {name, size, price} = variants.get(key);
    count += quantity;
    total += price * quantity;
    const row = element('div');
    row.className = 'cart-row';
    const info = element('div');
    info.append(element('strong', size ? name + ' · ' + size : name), element('p', money(price * quantity)));
    const controls = element('div');
    controls.className = 'quantity';
    const minus = button('−', 'تقليل كمية ' + name, () => changeQuantity(key, quantity - 1));
    const plus = button('+', 'زيادة كمية ' + name, () => changeQuantity(key, quantity + 1));
    const remove = button('حذف', 'حذف ' + name, () => changeQuantity(key, 0));
    minus.dataset.cartControl = key + 'minus';
    plus.dataset.cartControl = key + 'plus';
    remove.dataset.cartControl = key + 'remove';
    remove.className = 'remove';
    controls.append(minus, element('span', currency.format(quantity)), plus, remove);
    row.append(info, controls);
    cartItems.append(row);
  }
  if (!count) cartItems.append(element('p', 'السلة فاضية.'));
  summary.textContent = count ? currency.format(count) + ' · ' + money(total) : '';
  cartTotal.textContent = count ? 'الإجمالي · ' + money(total) : '';
  if (focused) {
    const next = [...cartItems.querySelectorAll('button')].find(node => node.dataset.cartControl === focused);
    (next || document.querySelector('#close-cart')).focus();
  }
}
function renderMenu(group) {
  const sections = quickGroups[group] || [group];
  menu.replaceChildren();
  for (const {section, name, options} of products) {
    if (!sections.includes(section)) continue;
    if (group === 'shawarma' && !name.includes('شاورما')) continue;
    const card = element('article');
    const photo = Object.hasOwn(photos, name) ? photos[name] : categoryPhotos[section];
    if (photo) {
      const img = element('img');
      img.src = 'photos/' + photo + '.webp';
      img.alt = '';
      img.loading = 'lazy';
      card.append(img);
    }
    const info = element('div');
    info.className = 'item-info';
    info.append(element('h2', name));
    for (const [size, price] of options) {
      const row = element('div');
      row.className = 'item-option';
      const key = JSON.stringify([section, name, size]);
      const add = button('+', 'أضف ' + name + (size ? ' · ' + size : ''), () => changeQuantity(key, (basket.get(key) || 0) + 1));
      add.className = 'add';
      row.append(element('span', (size ? size + ' · ' : '') + money(price)), add);
      info.append(row);
    }
    card.append(info);
    menu.append(card);
  }
}
category.add(new Option('اختار قسم', ''));
for (const name of Object.keys(catalog)) category.add(new Option(name, name));
const showGroup = group => {
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.group === group));
  category.value = Object.hasOwn(catalog, group) ? group : '';
  renderMenu(group);
};
for (const tab of tabs) tab.addEventListener('click', () => showGroup(tab.dataset.group));
category.addEventListener('change', () => showGroup(category.value || 'shawarma'));
document.querySelector('#open-cart').addEventListener('click', () => dialog.showModal());
document.querySelector('#close-cart').addEventListener('click', () => dialog.close());
showGroup('shawarma');
renderCart();
