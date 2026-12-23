// The customer side of MY Store. It reads and writes the same tables as the back office.
import { look } from './art.js';

const money = (n) =>
  '$' +
  Number(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const paths = {
  bag: 'M5 8h14l1 13H4zM8.500 10V7a3.500 3.500 0 0 1 7 0v3',
  heart:
    'M12 20.500S3.500 15.500 3.500 9.300A4.500 4.500 0 0 1 12 7.200a4.500 4.500 0 0 1 8.500 2.100c0 6.200-8.500 11.200-8.500 11.200z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500',
  home: 'M4 11 12 4l8 7M6 10v10h12V10',
  orders: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  shuffle: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3',
  plus: 'M12 5v14M5 12h14',
  close: 'M5 5l14 14M19 5 5 19',
  pin: 'M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
};

export function createShop({
  db,
  el,
  btn,
  link,
  say,
  show,
  svg,
  staff,
  saved,
  keep,
  reset,
}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bag = new Map(saved?.bag ?? []),
    // The schema has no table for the products inside an order, so the shop keeps them here.
    receipts = saved?.receipts ?? {};
  let shopper = saved?.shopper ?? 2,
    sort = 'new',
    aisle = 0,
    lead = 2,
    drawer = null;
  const icon = (name) => svg(`<path d="${paths[name]}"/>`, '0 0 24 24', 'icon');
  const all = (table) => db.all(table).rows;
  const product = (id) => db.get('Products', { Product_ID: id }).row;
  const named = (table, key, id) =>
    db.get(table, { [key]: id }).row?.Name ?? '';
  const brand = (p) => named('Brands', 'Brand_ID', p.Brand_ID);
  const category = (p) => named('Categories', 'Category_ID', p.Category_ID);
  const shelves = (id) =>
    all('Inventory').filter((r) => String(r.Product_ID) === String(id));
  const left = (id) =>
    shelves(id).reduce((sum, r) => sum + r.Quantity_in_Stock, 0);
  const next = (table, key) =>
    Math.max(0, ...all(table).map((r) => Number(r[key]))) + 1;
  // Rows can be deleted in the back office while they are in the bag.
  const lines = () =>
    [...bag].flatMap(([id, n]) => {
      const p = product(id);
      return p ? [{ p, n, sum: Number(p.Price) * n }] : [];
    });
  const total = () => lines().reduce((sum, l) => sum + l.sum, 0);
  const count = () => lines().reduce((sum, l) => sum + l.n, 0);
  const paint = (node, l) => {
    node.style.setProperty('--tint', l.tint);
    node.style.setProperty('--on', l.ink);
  };
  const picture = (p, cls = 'pic') => {
    const l = look(p.Product_ID),
      box = el('span', { className: cls }, l.draw());
    paint(box, l);
    return box;
  };
  const tell = () => {
    const n = count();
    document.querySelectorAll('.bag-count').forEach((b) => {
      b.textContent = String(n);
      b.hidden = !n;
    });
    document
      .querySelectorAll('.open-bag')
      .forEach((b) => b.setAttribute('aria-label', `Bag, ${n} items`));
  };
  const put = (id, n) => {
    const most = left(id);
    if (n <= 0) bag.delete(id);
    else bag.set(id, Math.min(n, most));
    tell();
    keep();
  };
  // The product jumps into the bag, then a short note confirms it.
  const fly = (p, from) => {
    const goal = [...document.querySelectorAll('.open-bag')].find(
      (b) => b.offsetWidth,
    );
    if (calm || !goal || !from) return;
    const a = from.getBoundingClientRect(),
      b = goal.getBoundingClientRect(),
      ghost = look(p.Product_ID).draw(),
      size = Math.min(a.width, a.height, 320);
    ghost.classList.add('ghost');
    ghost.style.cssText = `width:${size}px;height:${size}px;left:${a.left + a.width / 2 - size / 2}px;top:${a.top + a.height / 2 - size / 2}px`;
    document.body.append(ghost);
    const x = b.left + b.width / 2 - a.left - a.width / 2,
      y = b.top + b.height / 2 - a.top - a.height / 2;
    ghost
      .animate(
        [
          { transform: 'none' },
          {
            transform: `translate(${x * 0.45}px, ${y * 0.45 - 70}px) scale(.62) rotate(-14deg)`,
            offset: 0.45,
          },
          {
            transform: `translate(${x}px, ${y}px) scale(.07) rotate(24deg)`,
          },
        ],
        { duration: 620, easing: 'cubic-bezier(.5,0,.4,1)' },
      )
      .finished.finally(() => {
        ghost.remove();
        goal.animate(
          [
            { transform: 'none' },
            { transform: 'scale(1.3)' },
            { transform: 'none' },
          ],
          { duration: 320 },
        );
      });
  };
  let timer = 0;
  const note = (text, action, onclick) => {
    let box = document.querySelector('.toast');
    if (!box) {
      box = el('div', { className: 'toast', role: 'status' });
      document.body.append(box);
    }
    const close = () => {
      box.classList.remove('up');
      box.inert = true;
    };
    box.inert = false;
    box.replaceChildren(
      el('span', {}, text),
      ...(action
        ? [
            btn(
              action,
              () => {
                close();
                onclick();
              },
              'btn lime',
            ),
          ]
        : []),
    );
    box.classList.add('up');
    clearTimeout(timer);
    timer = setTimeout(close, 4200);
  };
  const add = (p, n = 1, from) => {
    const had = bag.get(p.Product_ID) ?? 0;
    put(p.Product_ID, had + n);
    const got = bag.get(p.Product_ID) - had;
    if (got) fly(p, from);
    note(
      got ? `${p.Name} is in your bag` : 'That is all we have in stock',
      'Open bag',
      openBag,
    );
    say(
      `SELECT Quantity_in_Stock FROM Inventory WHERE Product_ID = ${p.Product_ID}`,
    );
  };
  const addButton = (p, cls = 'btn', get = () => 1, face) => {
    const some = left(p.Product_ID);
    const b = btn(
      some ? 'Add to bag' : 'Sold out',
      (e) =>
        add(
          p,
          get(),
          e.currentTarget
            .closest('.item, .stage, .detail')
            ?.querySelector('.face .art, .big .art, .large .art'),
        ),
      cls,
    );
    b.disabled = !some;
    b.setAttribute('aria-label', `${b.textContent}: ${p.Name}`);
    if (face && some) b.replaceChildren(icon(face));
    return b;
  };
  const wish = (p) =>
    all('Wishlist').find(
      (w) =>
        String(w.Customer_ID) === String(shopper) &&
        String(w.Product_ID) === String(p.Product_ID),
    );
  const heart = (p) => {
    const b = el(
      'button',
      { type: 'button', className: 'heart' },
      icon('heart'),
    );
    const mark = () => {
      b.setAttribute('aria-pressed', String(!!wish(p)));
      b.setAttribute('aria-label', `Save ${p.Name} to the wishlist`);
    };
    b.onclick = () => {
      const w = wish(p);
      const r = w
        ? db.remove('Wishlist', w)
        : db.insert('Wishlist', {
            Wishlist_ID: next('Wishlist', 'Wishlist_ID'),
            Customer_ID: shopper,
            Date: today(),
            Product_ID: p.Product_ID,
          });
      say(r.sql, r.rule);
      mark();
      tell();
      note(
        w ? 'Removed from saved' : 'Saved for later',
        w ? '' : 'See saved',
        savedPage,
      );
    };
    mark();
    return b;
  };
  const today = () => new Date().toISOString().slice(0, 10);

  const stocked = () =>
    all('Categories').filter((c) =>
      all('Products').some(
        (p) => String(p.Category_ID) === String(c.Category_ID),
      ),
    );
  const top = (here, text = '') =>
    el(
      'header',
      { className: 'top' },
      el(
        'button',
        { type: 'button', className: 'mark', onclick: () => home() },
        'MY Store',
      ),
      el(
        'nav',
        { ariaLabel: 'Categories' },
        ...stocked().map((c) =>
          el(
            'button',
            {
              type: 'button',
              onclick: () => shelf(c),
              ...(c.Name === here && { 'aria-current': 'page' }),
            },
            c.Name,
          ),
        ),
      ),
      el(
        'form',
        {
          className: 'find',
          role: 'search',
          onsubmit: (e) => {
            e.preventDefault();
            const q = new FormData(e.currentTarget).get('q').trim();
            if (q) results(q);
          },
        },
        icon('search'),
        el('input', {
          name: 'q',
          type: 'search',
          value: text,
          placeholder: 'Search',
          ariaLabel: 'Search the store',
          autocomplete: 'off',
          maxLength: 60,
        }),
      ),
      el(
        'div',
        { className: 'mine' },
        el(
          'button',
          { type: 'button', ariaLabel: 'Saved', onclick: () => savedPage() },
          icon('heart'),
        ),
        el(
          'button',
          { type: 'button', ariaLabel: 'Orders', onclick: () => ordersPage() },
          icon('orders'),
        ),
        bagButton(),
      ),
    );
  const bagButton = (...more) =>
    el(
      'button',
      { type: 'button', className: 'open-bag', onclick: () => openBag() },
      icon('bag'),
      ...more,
      el('span', { className: 'bag-count', hidden: true }, '0'),
    );
  // On a phone the same places sit under the thumb.
  const tabs = (here) =>
    el(
      'nav',
      { className: 'tabs', ariaLabel: 'Shop' },
      ...[
        ['Shop', 'home', () => home()],
        ['Saved', 'heart', () => savedPage()],
        ['Orders', 'orders', () => ordersPage()],
      ].map(([name, face, go]) =>
        el(
          'button',
          {
            type: 'button',
            onclick: go,
            ...(name === here && { 'aria-current': 'page' }),
          },
          icon(face),
          name,
        ),
      ),
      bagButton('Bag'),
    );
  const foot = () =>
    el(
      'footer',
      { className: 'foot' },
      el(
        'div',
        {},
        el('p', { className: 'mark' }, 'MY Store'),
        el(
          'p',
          {},
          'A sample shop. No payment is taken. Your bag and orders stay in this tab until you close it.',
        ),
        el(
          'p',
          {},
          'Photos from Unsplash by Daniel Romero, Luis Felipe Lins, Khajonkiet Noobut, Ethan Rougon and Giampiero Fanni.',
        ),
      ),
      el(
        'div',
        { className: 'do' },
        btn('Open the back office', staff, 'btn'),
        btn('Start over', reset, 'btn pale'),
      ),
    );
  const page = (title, here, text, ...kids) => {
    show(
      title,
      el(
        'div',
        { className: 'market' },
        top(here, text),
        el('main', {}, ...kids),
        foot(),
        tabs(title),
      ),
    );
    document.body.classList.add('shopping');
    tell();
  };

  const card = (p) => {
    const box = el(
      'article',
      { className: 'item' },
      el(
        'button',
        {
          type: 'button',
          className: 'face',
          ariaLabel: `See ${p.Name}`,
          onclick: () => detail(p.Product_ID),
        },
        look(p.Product_ID).draw(),
      ),
      el('span', { className: 'tag' }, money(p.Price)),
      heart(p),
      el(
        'div',
        { className: 'info' },
        el('h3', {}, p.Name),
        el('p', {}, p.Description),
      ),
      addButton(p, 'plus', undefined, 'plus'),
    );
    paint(box, look(p.Product_ID));
    return box;
  };
  const grid = (rows) =>
    el(
      'div',
      { className: `items of-${Math.min(rows.length, 5)}` },
      ...rows.map(card),
    );

  // The front of the shop: one product at a time, its name as big as the page.
  const stage = () => {
    const rows = all('Products').slice(0, 5);
    if (!rows.length) return null;
    if (!rows.some((p) => p.Product_ID === lead)) lead = rows[0].Product_ID;
    const box = el('section', { className: 'stage', ariaLabel: 'Featured' });
    const big = el('div', { className: 'big' }),
      name = el('h1', {}),
      line = el('div', { className: 'name-line', ariaHidden: 'true' }),
      copy = el('div', { className: 'copy' });
    const turn = (id) => {
      lead = id;
      draw();
      say(`SELECT * FROM Products WHERE Product_ID = ${id}`);
    };
    const picks = rows.map((p) =>
      el(
        'button',
        {
          type: 'button',
          ariaLabel: `Show ${p.Name}`,
          onclick: () => turn(p.Product_ID),
        },
        look(p.Product_ID).draw(),
      ),
    );
    const shuffle = el(
      'button',
      {
        type: 'button',
        className: 'shuffle',
        onclick: () => {
          const rest = rows.filter((p) => p.Product_ID !== lead);
          if (rest.length)
            turn(rest[Math.floor(Math.random() * rest.length)].Product_ID);
        },
      },
      icon('shuffle'),
      'Surprise me',
    );
    const draw = () => {
      const p = product(lead);
      // At most three lines. The longest one decides the size.
      const words = p.Name.split(' '),
        lines = [];
      const most = Math.max(
        ...words.map((w) => w.length),
        Math.ceil(p.Name.length / 3) + 1,
      );
      for (const w of words) {
        const last = lines.at(-1);
        if (last && `${last} ${w}`.length <= most)
          lines[lines.length - 1] = `${last} ${w}`;
        else lines.push(w);
      }
      paint(box, look(lead));
      box.style.setProperty(
        '--long',
        String(Math.max(...lines.map((l) => l.length))),
      );
      box.style.setProperty('--rows', String(lines.length));
      const spell = () => lines.map((l) => el('span', {}, `${l} `));
      name.replaceChildren(...spell());
      line.replaceChildren(...spell());
      big.replaceChildren(look(lead).draw());
      copy.replaceChildren(
        el('p', { className: 'what' }, `${p.Description} by ${brand(p)}`),
        el(
          'div',
          { className: 'do' },
          addButton(p, 'btn lime'),
          btn('Take a look', () => detail(p.Product_ID), 'btn clear'),
        ),
      );
      copy.prepend(el('p', { className: 'cost' }, money(p.Price)));
      picks.forEach((b, i) =>
        b.setAttribute('aria-pressed', String(rows[i].Product_ID === lead)),
      );
    };
    draw();
    // The product leans towards the pointer.
    box.onpointermove = (e) => {
      if (calm || e.pointerType !== 'mouse') return;
      const r = box.getBoundingClientRect();
      big.style.setProperty(
        '--mx',
        ((e.clientX - r.left) / r.width - 0.5).toFixed(3),
      );
      big.style.setProperty(
        '--my',
        ((e.clientY - r.top) / r.height - 0.5).toFixed(3),
      );
    };
    box.append(
      name,
      big,
      line,
      copy,
      el('div', { className: 'picks-row' }, ...picks, shuffle),
    );
    return box;
  };

  const orderings = {
    new: ['Newest', (a, b) => b.Product_ID - a.Product_ID],
    low: ['Price, low to high', (a, b) => a.Price - b.Price],
    high: ['Price, high to low', (a, b) => b.Price - a.Price],
  };
  const everything = () => {
    const place = el('div', {});
    const chips = [{ Category_ID: 0, Name: 'All' }, ...stocked()].map((c) =>
      el(
        'button',
        {
          type: 'button',
          onclick: () => {
            aisle = c.Category_ID;
            fill();
          },
        },
        c.Name,
      ),
    );
    const ids = [0, ...stocked().map((c) => c.Category_ID)];
    if (!ids.includes(aisle)) aisle = 0;
    const order = el(
      'select',
      {
        ariaLabel: 'Sort by',
        onchange: (e) => {
          sort = e.currentTarget.value;
          fill();
        },
      },
      ...Object.entries(orderings).map(([value, [text]]) =>
        el('option', { value, selected: value === sort }, text),
      ),
    );
    const fill = (quiet) => {
      const by = {
        new: 'Product_ID DESC',
        low: 'Price ASC',
        high: 'Price DESC',
      }[sort];
      chips.forEach((b, i) =>
        b.setAttribute('aria-pressed', String(ids[i] === aisle)),
      );
      place.replaceChildren(
        grid(
          all('Products')
            .filter((p) => !aisle || p.Category_ID === aisle)
            .sort(orderings[sort][1]),
        ),
      );
      if (!quiet)
        say(
          `SELECT * FROM Products${aisle ? ` WHERE Category_ID = ${aisle}` : ''} ORDER BY ${by}`,
        );
    };
    fill(true);
    return el(
      'section',
      { className: 'block' },
      el('h2', {}, 'Shop it all'),
      el(
        'div',
        { className: 'rail' },
        el(
          'div',
          { className: 'chips', role: 'group', ariaLabel: 'Category' },
          ...chips,
        ),
        order,
      ),
      place,
    );
  };
  // A moving strip with the names and prices on sale
  const ticker = () => {
    const row = () =>
      el(
        'div',
        {},
        ...all('Products').flatMap((p) => [
          el('span', {}, p.Name),
          el('b', {}, money(p.Price)),
        ]),
      );
    return el('div', { className: 'ticker', ariaHidden: 'true' }, row(), row());
  };

  function home() {
    page(
      'Shop',
      '',
      '',
      stage(),
      ticker(),
      everything(),
      el(
        'section',
        { className: 'block shops' },
        el('h2', {}, 'Come see us'),
        el(
          'ul',
          {},
          ...all('Store').map((s) =>
            el(
              'li',
              {},
              icon('pin'),
              el('strong', {}, s.Name),
              el('span', {}, `${s.Street}, ${s.City}`),
            ),
          ),
        ),
      ),
    );
    say('SELECT * FROM Products');
  }
  const person = (then) =>
    el(
      'label',
      { className: 'as' },
      'Shopping as ',
      el(
        'select',
        {
          onchange: (e) => {
            shopper = Number(e.currentTarget.value);
            keep();
            then();
          },
        },
        ...all('Customers').map((c) =>
          el(
            'option',
            {
              value: String(c.Customer_ID),
              selected: String(c.Customer_ID) === String(shopper),
            },
            c.Name,
          ),
        ),
      ),
    );
  function savedPage() {
    const rows = all('Wishlist')
      .filter((w) => String(w.Customer_ID) === String(shopper))
      .map((w) => product(w.Product_ID));
    page(
      'Saved',
      '',
      '',
      el(
        'section',
        { className: 'block first' },
        el(
          'div',
          { className: 'rail' },
          el('h1', {}, 'Saved'),
          person(savedPage),
        ),
        rows.length
          ? grid(rows)
          : el(
              'div',
              { className: 'blank' },
              el('p', {}, 'Tap a heart and it lands here.'),
              btn('Find something', () => home()),
            ),
      ),
    );
    say(
      `SELECT * FROM Wishlist JOIN Products ON Products.Product_ID = Wishlist.Product_ID WHERE Customer_ID = ${shopper}`,
    );
  }
  function cancel(order) {
    const r = db.update('Orders', order, { Order_Status: 'Cancelled' });
    for (const [id, n, store] of receipts[order.Order_ID] ?? []) {
      const key = { Store_ID: store, Product_ID: id },
        row = db.get('Inventory', key).row,
        p = product(id);
      if (row)
        db.update('Inventory', key, {
          Quantity_in_Stock: row.Quantity_in_Stock + n,
        });
      if (p) db.update('Products', p, { Stock_Level: p.Stock_Level + n });
    }
    ordersPage();
    say(r.sql);
    note(`Order ${order.Order_ID} is cancelled and back in stock`);
  }
  function ordersPage() {
    const stops = ['Processing', 'Shipped', 'Delivered'];
    const mine = all('Orders')
      .filter((o) => String(o.Customer_ID) === String(shopper))
      .sort((a, b) => b.Order_ID - a.Order_ID);
    page(
      'Orders',
      '',
      '',
      el(
        'section',
        { className: 'block first' },
        el(
          'div',
          { className: 'rail' },
          el('h1', {}, 'Orders'),
          person(ordersPage),
        ),
        mine.length
          ? null
          : el(
              'div',
              { className: 'blank' },
              el('p', {}, 'No orders yet.'),
              btn('Start shopping', () => home()),
            ),
        ...mine.map((o) => {
          const paid = all('Payment').find(
              (x) => String(x.Order_ID) === String(o.Order_ID),
            ),
            at = stops.indexOf(o.Order_Status),
            things = (receipts[o.Order_ID] ?? []).filter(([id]) => product(id));
          return el(
            'article',
            { className: 'order' },
            el(
              'div',
              { className: 'order-top' },
              el('h2', {}, `Order ${o.Order_ID}`),
              el(
                'span',
                {},
                new Date(
                  `${String(o.Order_Date).slice(0, 10)}T12:00`,
                ).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }),
              ),
              paid && el('strong', {}, money(paid.Payment_Amount)),
            ),
            things.length
              ? el(
                  'ul',
                  { className: 'things' },
                  ...things.map(([id, n]) =>
                    el(
                      'li',
                      {},
                      picture(product(id), 'pic mini'),
                      el('span', {}, `${n} × ${product(id).Name}`),
                    ),
                  ),
                )
              : null,
            at < 0
              ? el('p', { className: 'off' }, o.Order_Status)
              : el(
                  'ol',
                  { className: 'track' },
                  ...stops.map((s, i) =>
                    el(
                      'li',
                      {
                        className: i <= at ? 'done' : '',
                        ...(i === at && { 'aria-current': 'step' }),
                      },
                      s,
                    ),
                  ),
                ),
            el(
              'p',
              { className: 'how' },
              `${o.Payment_Method}, ${String(o.Payment_Status).toLowerCase()}`,
            ),
            at === 0 && receipts[o.Order_ID]
              ? link(
                  'Cancel order',
                  () => cancel(o),
                  `Cancel order ${o.Order_ID}`,
                )
              : null,
          );
        }),
        mine.some((o) => ['Processing', 'Shipped'].includes(o.Order_Status))
          ? el(
              'p',
              { className: 'fine' },
              'Staff move an order along from the Orders list in the back office.',
            )
          : null,
      ),
    );
    say(
      `SELECT * FROM Orders JOIN Payment ON Payment.Order_ID = Orders.Order_ID WHERE Orders.Customer_ID = ${shopper}`,
    );
  }
  function shelf(c) {
    const rows = all('Products').filter(
      (p) => String(p.Category_ID) === String(c.Category_ID),
    );
    const rest = all('Products').filter((p) => !rows.includes(p));
    say(`SELECT * FROM Products WHERE Category_ID = ${c.Category_ID}`);
    page(
      c.Name,
      c.Name,
      '',
      el(
        'section',
        { className: 'block first' },
        el('h1', {}, c.Name),
        el('p', { className: 'lead' }, c.Description),
        grid(rows),
      ),
      rest.length &&
        el(
          'section',
          { className: 'block' },
          el('h2', {}, 'More from the store'),
          grid(rest),
        ),
    );
  }
  function results(q) {
    const r = db.search(q);
    say(r.sql);
    page(
      'Search',
      '',
      q,
      el(
        'section',
        { className: 'block first' },
        el(
          'h1',
          {},
          r.rows.length ? `Results for “${q}”` : `Nothing matches “${q}”`,
        ),
        r.rows.length
          ? null
          : el('p', { className: 'lead' }, 'Try “shoes”, “novel” or “lego”.'),
        grid(r.rows.length ? r.rows : all('Products')),
      ),
    );
  }
  const stepper = (get, set, name, most) => {
    const out = el('output', {}, String(get()));
    const step = (d) => () => {
      set(Math.max(1, Math.min(most, get() + d)));
      out.textContent = String(get());
    };
    return el(
      'div',
      { className: 'steps', role: 'group', ariaLabel: `Quantity of ${name}` },
      el(
        'button',
        { type: 'button', ariaLabel: 'One less', onclick: step(-1) },
        '−',
      ),
      out,
      el(
        'button',
        { type: 'button', ariaLabel: 'One more', onclick: step(1) },
        '+',
      ),
    );
  };
  function detail(id) {
    const p = product(id);
    if (!p) return home();
    let n = 1;
    const stock = shelves(id);
    say(
      `SELECT Store.Name, City, Quantity_in_Stock FROM Inventory JOIN Store ON Store.Store_ID = Inventory.Store_ID WHERE Product_ID = ${id}`,
    );
    page(
      p.Name,
      category(p),
      '',
      el(
        'section',
        { className: 'detail' },
        picture(p, 'pic large'),
        el(
          'div',
          { className: 'about' },
          el('p', { className: 'by' }, brand(p)),
          el('h1', {}, p.Name),
          el('p', { className: 'lead' }, p.Description),
          el('p', { className: 'price' }, money(p.Price)),
          el(
            'div',
            { className: 'do' },
            left(id)
              ? stepper(
                  () => n,
                  (v) => {
                    n = v;
                  },
                  p.Name,
                  left(id),
                )
              : null,
            addButton(p, 'btn', () => n),
            heart(p),
          ),
          el(
            'dl',
            {},
            el('dt', {}, 'Where it is'),
            ...(stock.length
              ? stock.map((r) => {
                  const s = db.get('Store', r).row;
                  return el(
                    'dd',
                    {},
                    el('span', {}, `${s.Name}, ${s.City}`),
                    el('b', {}, `${r.Quantity_in_Stock} in stock`),
                  );
                })
              : [el('dd', {}, 'Not in any shop yet.')]),
            el('dt', {}, 'Category'),
            el('dd', {}, category(p)),
            el('dt', {}, 'Brand'),
            el(
              'dd',
              {},
              db.get('Brands', { Brand_ID: p.Brand_ID }).row.Description,
            ),
          ),
        ),
      ),
      el(
        'section',
        { className: 'block' },
        el('h2', {}, 'More from the store'),
        grid(all('Products').filter((x) => x !== p)),
      ),
    );
  }

  const closeBag = () => drawer?.close();
  const panel = (label, ...kids) => {
    if (!drawer) {
      drawer = el('dialog', { className: 'drawer' });
      drawer.addEventListener('click', (e) => {
        if (e.target === drawer) drawer.close();
      });
      document.body.append(drawer);
    }
    drawer.setAttribute('aria-label', label);
    drawer.replaceChildren(
      el(
        'div',
        { className: 'drawer-head' },
        el('h2', {}, label),
        el(
          'button',
          {
            type: 'button',
            className: 'x',
            ariaLabel: 'Close',
            onclick: closeBag,
          },
          icon('close'),
        ),
      ),
      ...kids.filter(Boolean),
    );
    drawer.scrollTop = 0;
    if (!drawer.open) drawer.showModal();
  };
  const sumLine = () =>
    el(
      'p',
      { className: 'sum' },
      el('span', {}, 'Total'),
      el('strong', {}, money(total())),
    );
  function openBag() {
    const rows = lines();
    if (!rows.length)
      return panel(
        'Your bag',
        el('p', { className: 'lead' }, 'Empty for now. Go get something good.'),
        btn('Keep looking', closeBag),
      );
    panel(
      'Your bag',
      el(
        'ul',
        { className: 'lines' },
        ...rows.map(({ p, n, sum }) => {
          const price = el('strong', {}, money(sum));
          return el(
            'li',
            {},
            picture(p, 'pic mini'),
            el(
              'div',
              {},
              el('h3', {}, p.Name),
              stepper(
                () => bag.get(p.Product_ID) ?? n,
                (v) => {
                  put(p.Product_ID, v);
                  price.textContent = money(Number(p.Price) * v);
                  drawer.querySelector('.sum strong').textContent =
                    money(total());
                },
                p.Name,
                left(p.Product_ID),
              ),
            ),
            el(
              'div',
              { className: 'end' },
              price,
              link(
                'Remove',
                () => {
                  put(p.Product_ID, 0);
                  openBag();
                },
                `Remove ${p.Name}`,
              ),
            ),
          );
        }),
      ),
      sumLine(),
      btn('Check out', checkout, 'btn wide'),
    );
  }
  function checkout() {
    const where = el('p', { className: 'where' });
    const people = el(
      'select',
      { id: 'who', name: 'who' },
      ...all('Customers').map((c) =>
        el(
          'option',
          {
            value: String(c.Customer_ID),
            selected: String(c.Customer_ID) === String(shopper),
          },
          c.Name,
        ),
      ),
    );
    const address = () => {
      const c = db.get('Customers', { Customer_ID: people.value }).row,
        a = db.get('Addresses', c).row;
      where.textContent = `${a.Street}, ${a.City}, ${a.State} ${a.Zip_Code}`;
    };
    people.onchange = address;
    address();
    const form = el(
      'form',
      {
        onsubmit: (e) => {
          e.preventDefault();
          place(Number(people.value), new FormData(form).get('pay'));
        },
      },
      el('label', { htmlFor: 'who' }, 'Sample customer'),
      people,
      where,
      el(
        'fieldset',
        {},
        el('legend', {}, 'Payment method'),
        ...['Cash on Delivery', 'Credit Card', 'PayPal'].map((m, i) =>
          el(
            'label',
            { className: 'pay' },
            el('input', { type: 'radio', name: 'pay', value: m, checked: !i }),
            m,
          ),
        ),
      ),
      sumLine(),
      btn('Place sample order', null, 'btn wide'),
      el(
        'p',
        { className: 'fine' },
        'Nothing is charged, and no card details are asked for.',
      ),
    );
    form.querySelector('.wide').type = 'submit';
    panel('Check out', form, link('Back to the bag', openBag));
  }
  // One order touches five tables, the same way the schema links them.
  function place(who, pay) {
    shopper = who;
    const rows = lines(),
      amount = total().toFixed(2),
      items = count(),
      customer = db.get('Customers', { Customer_ID: who }).row,
      order = next('Orders', 'Order_ID');
    const done = [
      db.insert('Orders', {
        Order_ID: order,
        Customer_ID: who,
        Order_Date: today(),
        Shipping_Address_ID: customer.Address_ID,
        Payment_Method: pay,
        Order_Status: 'Processing',
        Payment_Status: pay === 'Cash on Delivery' ? 'Pending' : 'Paid',
      }),
      db.insert('Payment', {
        Payment_ID: next('Payment', 'Payment_ID'),
        Order_ID: order,
        Payment_Amount: amount,
        Payment_Date: today(),
        Payment_Method: pay,
        Installment_Plan: null,
      }),
      db.insert('Customer_Order', { Customer_ID: who, Order_ID: order }),
    ];
    receipts[order] = [];
    for (const { p, n } of rows) {
      let need = n;
      for (const r of shelves(p.Product_ID)) {
        const take = Math.min(need, r.Quantity_in_Stock);
        if (!take) continue;
        need -= take;
        receipts[order].push([p.Product_ID, take, r.Store_ID]);
        done.push(
          db.update('Inventory', r, {
            Quantity_in_Stock: r.Quantity_in_Stock - take,
          }),
        );
      }
      done.push(
        db.update('Products', p, {
          Stock_Level: Math.max(0, p.Stock_Level - n),
        }),
      );
    }
    bag.clear();
    keep();
    home();
    say(done[0].sql, `${done.length} statements ran for this order.`);
    panel(
      `Order ${order} is placed`,
      el(
        'p',
        { className: 'lead' },
        `${items} ${items === 1 ? 'item' : 'items'} for ${customer.Name}, ${money(amount)}, ${pay.toLowerCase().replace('paypal', 'PayPal')}.`,
      ),
      el(
        'div',
        { className: 'party', ariaHidden: 'true' },
        ...rows.slice(0, 3).map(({ p }) => picture(p, 'pic')),
      ),
      btn(
        'Track this order',
        () => {
          closeBag();
          ordersPage();
        },
        'btn wide',
      ),
      btn('Keep shopping', closeBag, 'btn wide pale'),
      btn(
        'See the new stock in the back office',
        () => {
          closeBag();
          staff();
        },
        'btn wide pale',
      ),
      el(
        'details',
        {},
        el('summary', {}, `See the ${done.length} database changes`),
        el(
          'ol',
          { className: 'did' },
          ...done.map((d) => el('li', {}, el('code', {}, d.sql))),
        ),
      ),
    );
  }
  return {
    home,
    state: () => ({ bag: [...bag], receipts, shopper }),
  };
}
