const category = document.querySelector('#category');
const menu = document.querySelector('#menu');
const featured = 'الشاورما والمشويات';
const groups = [featured, ...Object.keys(catalog)];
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
const priceFormat = new Intl.NumberFormat('ar-EG');
for (const name of groups) category.add(new Option(name, name));
function renderMenu() {
  const items = category.value === featured
    ? Object.values(catalog).flat().filter(([name]) => Object.hasOwn(photos, name))
    : catalog[category.value];
  menu.replaceChildren();
  for (const [name, options] of items) {
    const card = document.createElement('article');
    const itemPhoto = Object.hasOwn(photos, name) ? photos[name] : null;
    const photo = itemPhoto ?? categoryPhotos[category.value];
    if (photo) {
      const img = document.createElement('img');
      img.src = 'photos/' + photo + '.webp';
      img.alt = itemPhoto ? name : '';
      img.loading = 'lazy';
      card.append(img);
    }
    const title = document.createElement('h2');
    title.textContent = name;
    const info = document.createElement('div');
    info.append(title);
    for (const [size, price] of Array.isArray(options) ? options : [['', options]]) {
      const line = document.createElement('p');
      line.textContent = (size ? size + ' · ' : '') + priceFormat.format(price) + ' جنيه';
      info.append(line);
    }
    card.append(info);
    menu.append(card);
  }
}
category.addEventListener('change', renderMenu);
renderMenu();
