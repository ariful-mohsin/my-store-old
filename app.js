import { createStore, schema } from './store.js';
import { createShop } from './shop.js';
// Everything stays in this browser tab and goes away when the tab closes.
const KEY = 'my-store';
let memory = {};
try {
  memory = JSON.parse(sessionStorage.getItem(KEY)) ?? {};
} catch {}
const keep = () => {
  try {
    sessionStorage.setItem(
      KEY,
      JSON.stringify({ rows: db.dump(), shop: market.state() }),
    );
  } catch {}
};
const db = createStore(memory.rows, () => keep());
const app = document.querySelector('#app'),
  sqlLine = document.querySelector('#sql');
let user = null;

// screen name, table, singular, original button wording
const screens = {
  categories: ['Categories', 'Categories', 'Category', 'Add New Category'],
  brands: ['Brands', 'Brands', 'Brand', 'Add New Brand'],
  products: ['Products', 'Products', 'Product', 'Add New Product'],
  addresses: ['Addresses', 'Addresses', 'Address', 'Add New Address'],
  customers: ['Customers', 'Customers', 'Customer', 'Add New Customer'],
  stores: ['Stores', 'Store', 'Store', 'Add New Store'],
  inventory: ['Inventory', 'Inventory', 'Inventory', 'Add New Inventory'],
  orders: ['Orders', 'Orders', 'Order', 'Add New Order'],
};
const label = (c) =>
  c === 'Quantity_in_Stock' ? 'Quantity in Stock' : c.replaceAll('_', ' ');
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props))
    k.startsWith('on') || k in n ? (n[k] = v) : n.setAttribute(k, v);
  n.append(...kids.filter((k) => k != null));
  return n;
};
const btn = (text, onclick, cls = 'btn') =>
  el('button', { type: 'button', className: cls, onclick }, text);
const link = (text, onclick, aria) =>
  el(
    'button',
    {
      type: 'button',
      className: 'link',
      onclick,
      ...(aria && { ariaLabel: aria }),
    },
    text,
  );
const words =
  /\b(SELECT|FROM|WHERE|INSERT INTO|VALUES|UPDATE|SET|DELETE|JOIN|ON|LIKE|AND|OR)\b/;
const say = (sql, rule) => {
  sqlLine.replaceChildren(
    el(
      'code',
      {},
      ...sql.split(words).map((t, i) => (i % 2 ? el('b', {}, t) : t)),
    ),
  );
  if (rule) sqlLine.append(el('span', { className: 'rule' }, rule));
};
const show = (title, ...kids) => {
  document.title = title + ' | MY Store';
  app.replaceChildren(...kids);
  document.body.classList.remove('shopping');
  scrollTo(0, 0);
  // On small screens the menu scrolls sideways: bring the open page into view
  const tab = app.querySelector('.side [aria-current]');
  if (tab) tab.parentNode.scrollLeft = tab.offsetLeft - 60;
  const h = app.querySelector('h1');
  if (h && booted) {
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }
};
let booted = false;
const message = (text, good) =>
  el(
    'p',
    { className: good ? 'message good' : 'message', role: 'alert' },
    text,
  );
const icons = {
  Home: 'M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6',
  Categories: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  Brands: 'M4 4h8l8 8-8 8-8-8zM8 8h.01',
  Product: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9',
  Addresses:
    'M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  Customers:
    'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6M18 14.500c2.200.8 3.500 2.700 3.500 5.500',
  Stores:
    'M4 9l1.500-5h13L20 9M4 9a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0A2.700 2.700 0 0 0 20 9M5.500 12v8h13v-8M10 20v-5h4v5',
  Inventory: 'M4 20V4M20 20V4M4 9h16M4 16h16M7 9V5h4v4M13 16v-4h4v4',
  Orders: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  Search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500',
};
const svg = (html, box, cls) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  n.setAttribute('viewBox', box);
  n.setAttribute('aria-hidden', 'true');
  if (cls) n.setAttribute('class', cls);
  n.innerHTML = html;
  return n;
};
const icon = (name) => svg(`<path d="${icons[name]}"/>`, '0 0 24 24', 'icon');
// The shop front on the login and home screens
const shop = () => {
  const stripe = [0, 1, 2, 3, 4, 5, 6]
    .map((n) => {
      const a = 40 + n * 40,
        t = 58 + n * 34.9;
      return `<path class="${n % 2 ? 'aw2' : 'aw1'}" d="M${t} 62H${t + 34.9}L${a + 40} 112a20 18 0 0 1-40 0z"/>`;
    })
    .join('');
  return svg(
    `<path class="wall" d="M54 112V262H306V112M66 62V26H294V62"/><text x="180" y="52" text-anchor="middle">MY Store</text>${stripe}
    <path class="line" d="M74 148H196V228H74zM74 190H196M218 148H284V262M218 262V148M230 162H272V222H230zM274 242h.01M20 262H340"/>
    <path class="goods" d="M86 190V172H108V190M91 172V165H103V172M118 190V160H124V190M124 190V164H131V190M131 190V158H137V190M150 190c0-12 4-10 4-20h10c0 10 4 8 4 20M178 190v-14h10v14M86 228V206H104V228M112 228a10 10 0 1 1 20 0M144 228V200H166V228M144 211H166M176 228V212H188V228"/>
    <path class="line" d="M24 262V240H42V262M33 240c0-14-9-16-12-22 9 0 12 8 12 14 0-10 4-18 12-20 0 12-8 16-12 28"/>`,
    '10 14 340 254',
    'shop',
  );
};
// Every screen after the login sits beside the same menu.
const shell = (here, ...kids) =>
  el(
    'div',
    { className: 'shell' },
    el(
      'header',
      { className: 'side' },
      el('p', { className: 'logo' }, 'MY Store'),
      el(
        'nav',
        { ariaLabel: 'Store' },
        ...['Home', ...Object.keys(screens), 'Search'].map((id) => {
          const name = id === 'products' ? 'Product' : (screens[id]?.[0] ?? id);
          return el(
            'button',
            {
              type: 'button',
              onclick:
                id === 'Home'
                  ? home
                  : id === 'Search'
                    ? () => search('')
                    : () => list(id),
              ...(name === here && { 'aria-current': 'page' }),
            },
            icon(name),
            name,
          );
        }),
      ),
      el(
        'div',
        { className: 'me' },
        link('View the shop', () => market.home()),
        link('Change Profile', profile),
        link('Log Out', () => login()),
      ),
    ),
    el('main', { className: 'sheet' }, ...kids),
  );
const door = (...kids) =>
  el(
    'main',
    { className: 'door' },
    el('div', { className: 'front' }, shop()),
    el('div', { className: 'desk' }, el('div', {}, ...kids)),
  );

function form(fields, submit, onsubmit, fk = {}) {
  const f = el(
    'form',
    {
      onsubmit: (e) => {
        e.preventDefault();
        onsubmit(Object.fromEntries(new FormData(f)));
      },
    },
    ...fields.map(([name, type, value = '']) =>
      el(
        'div',
        { className: 'field' },
        el('label', { htmlFor: name }, label(name)),
        el('input', {
          id: name,
          name,
          type,
          value,
          required: true,
          autocomplete: 'off',
          maxLength: 80,
          ...(type === 'number' && {
            min: '0',
            max: '999999',
            step: name === 'Price' ? '0.01' : '1',
          }),
        }),
        fk[name] && choices(name, fk[name]),
      ),
    ),
    el('button', { className: 'btn', type: 'submit' }, submit),
  );
  return f;
}
// Under an ID field: the rows it may point to
function choices(name, table) {
  return el(
    'div',
    { className: 'picks', role: 'group', ariaLabel: `Valid ${label(name)}` },
    ...db.all(table).rows.map((r) => {
      const id = r[schema[table].pk[0]];
      return el(
        'button',
        {
          type: 'button',
          onclick: (e) => {
            e.currentTarget.closest('.field').querySelector('input').value = id;
          },
        },
        `${id} ${r.Name ?? r.Street}`,
      );
    }),
  );
}
const type = (c) =>
  c === 'Email'
    ? 'email'
    : /_ID$|Level|Stock|Threshold|^Price$|^Age$/.test(c)
      ? 'number'
      : 'text';

function login(problem) {
  user = null;
  say('SELECT * FROM Users WHERE Email = ? AND Password = ?');
  show(
    'Login',
    door(
      el('h1', {}, 'Login'),
      problem && message(problem),
      form(
        [
          ['Email', 'text', 'guest@mystore.test'],
          ['Password', 'password', 'sample'],
        ],
        'Login',
        (d) => {
          const r = db.login(d.Email, d.Password);
          if (!r.row) login('Wrong Username or Password');
          else {
            user = r.row;
            home();
          }
          say(r.sql);
        },
      ),
      el(
        'p',
        { className: 'links' },
        "Don't have account? ",
        link('Sign Up Now', () => signup()),
      ),
      el(
        'p',
        { className: 'note' },
        'A sample login is filled in. Nothing you type here is saved or sent.',
      ),
      link('Back to the shop', () => market.home()),
    ),
  );
}
function signup() {
  say('INSERT INTO Users (Username, Email, Age, Password) VALUES (?, ?, ?, ?)');
  const box = door(
    el('h1', {}, 'Sign Up'),
    form(
      [
        ['Username', 'text', 'Sample visitor'],
        ['Email', 'email', 'visitor@mystore.test'],
        ['Age', 'number', '21'],
        ['Password', 'password', 'sample'],
      ],
      'Register',
      (d) => {
        const taken = db
          .all('Users')
          .rows.some((u) => u.Email.toLowerCase() === d.Email.toLowerCase());
        if (taken) {
          box.querySelector('.message')?.remove();
          box
            .querySelector('h1')
            .after(message('This email is used, Try another One Please!'));
          return;
        }
        const r = db.insert('Users', {
          Id: db.all('Users').rows.length + 1,
          ...d,
        });
        user = db.login(d.Email, d.Password).row ?? null;
        home();
        say(r.sql.replace(/'[^']*'\)$/, "'••••••')"));
      },
    ),
    el(
      'p',
      { className: 'links' },
      'Already a member? ',
      link('Sign In', () => login()),
    ),
    el(
      'p',
      { className: 'note' },
      'Use made-up details. They disappear when you close the demo.',
    ),
  );
  show('Sign Up', box);
}
function home() {
  const stock = db.all('Inventory').rows.map((r) => ({
    ...r,
    name: db.get('Products', r).row.Name,
    store: db.get('Store', r).row.Name,
  }));
  const most = Math.max(
    1,
    ...stock.map((r) => Math.max(r.Quantity_in_Stock, r.Reorder_Threshold)),
  );
  const pct = (n) => `${Math.min(100, (n / most) * 100)}%`;
  say(
    'SELECT Products.Name, Quantity_in_Stock, Reorder_Threshold FROM Inventory JOIN Products ON Products.Product_ID = Inventory.Product_ID',
  );
  show(
    'Home',
    shell(
      'Home',
      el(
        'div',
        { className: 'hello' },
        el(
          'div',
          {},
          el('h1', {}, 'Hello ', el('b', {}, user.Username), ', Welcome'),
          el('p', {}, 'Your email is ', el('b', {}, user.Email), '.'),
        ),
        shop(),
      ),
      el(
        'div',
        { className: 'home' },
        el(
          'section',
          { className: 'stock' },
          el('h2', {}, 'Quantity in Stock'),
          el(
            'p',
            { className: 'key' },
            'The small line marks the reorder threshold.',
          ),
          stock.length
            ? null
            : el('p', { className: 'none' }, 'Nothing in the inventory yet.'),
          ...stock.map((r) => {
            const low = r.Quantity_in_Stock <= r.Reorder_Threshold;
            const bar = el('span', { className: 'bar' }, el('i'), el('u'));
            bar.style.setProperty('--q', pct(r.Quantity_in_Stock));
            bar.style.setProperty('--r', pct(r.Reorder_Threshold));
            return el(
              'button',
              {
                type: 'button',
                className: low ? 'low' : '',
                onclick: () => edit('inventory', db.get('Inventory', r).row),
                ariaLabel: `${r.name}, ${r.Quantity_in_Stock} in stock at ${r.store}, reorder at ${r.Reorder_Threshold}. Edit`,
              },
              el('strong', {}, r.name),
              el(
                'span',
                { className: 'at' },
                low ? 'Time to reorder' : r.store,
              ),
              el('em', {}, String(r.Quantity_in_Stock)),
              bar,
            );
          }),
        ),
        el(
          'section',
          { className: 'counts' },
          el('h2', {}, 'In the database'),
          ...Object.entries(screens).map(([id, [name, table]]) =>
            el(
              'button',
              { type: 'button', onclick: () => list(id) },
              el('span', {}, name === 'Products' ? 'Product' : name),
              el('em', {}, String(db.all(table).rows.length)),
            ),
          ),
        ),
      ),
    ),
  );
}
function profile() {
  say(`SELECT * FROM Users WHERE Id = ${user.Id}`);
  show(
    'Change Profile',
    shell(
      '',
      el('h1', {}, 'Change Profile'),
      form(
        ['Username', 'Email', 'Age'].map((c) => [c, type(c), String(user[c])]),
        'Update',
        (d) => {
          const r = db.update('Users', { Id: user.Id }, d);
          home();
          say(r.sql);
        },
      ),
    ),
  );
}
const cell = (c) =>
  /Price|Level|Stock|Threshold/.test(c)
    ? 'n'
    : /_ID$/.test(c)
      ? 'id'
      : c === 'Name' || c === 'Street'
        ? 'name'
        : '';
const table = (cols, rows, actions) =>
  el(
    'div',
    { className: 'scroll', tabIndex: 0, role: 'region', ariaLabel: 'Table' },
    el(
      'table',
      {},
      el(
        'thead',
        {},
        el(
          'tr',
          {},
          ...cols.map((c) =>
            el(
              'th',
              { scope: 'col', className: cell(c) },
              label(
                c === cols[0] &&
                  actions &&
                  !/Store|Quantity/.test(cols[1]) &&
                  cols[1] !== 'Product_ID'
                  ? 'ID'
                  : c,
              ),
            ),
          ),
          actions && el('th', { scope: 'col' }, 'Actions'),
        ),
      ),
      el(
        'tbody',
        {},
        ...rows.map((r) =>
          el(
            'tr',
            {},
            ...cols.map((c) => el('td', { className: cell(c) }, String(r[c]))),
            actions &&
              el('td', { className: 'act' }, ...actions(r).filter(Boolean)),
          ),
        ),
      ),
    ),
  );
// An order moves one step at a time. The shop shows the same step to the customer.
const nextStep = {
  Processing: ['Ship', () => ({ Order_Status: 'Shipped' })],
  Shipped: [
    'Deliver',
    () => ({ Order_Status: 'Delivered', Payment_Status: 'Paid' }),
  ],
};
function list(id, note) {
  const [title, name, , add] = screens[id],
    { cols, pk } = schema[name],
    got = db.all(name);
  const ref = (r) => pk.map((k) => `${label(k)} ${r[k]}`).join(', ');
  say(got.sql);
  show(
    title,
    shell(
      id === 'products' ? 'Product' : title,
      el(
        'div',
        { className: 'head' },
        el('h1', {}, title),
        btn(add, () => edit(id)),
      ),
      note,
      table(cols, got.rows, (r) => [
        id === 'orders' &&
          nextStep[r.Order_Status] &&
          link(
            nextStep[r.Order_Status][0],
            () => {
              const res = db.update(name, r, nextStep[r.Order_Status][1](r));
              list(
                id,
                message(
                  `Order ${r.Order_ID} is ${r.Order_Status.toLowerCase()}.`,
                  true,
                ),
              );
              say(res.sql);
            },
            `${nextStep[r.Order_Status][0]}: order ${r.Order_ID}`,
          ),
        link('Edit', () => edit(id, r), `Edit ${ref(r)}`),
        link(
          'Delete',
          () => {
            const res = db.remove(name, r);
            list(
              id,
              res.error
                ? message(
                    `Cannot delete ${r.Name ?? r.Street ?? ref(r)}. ${res.error}`,
                  )
                : message(`${screens[id][2]} Deleted Successfully!`, true),
            );
            say(res.sql, res.rule);
          },
          `Delete ${ref(r)}`,
        ),
      ]),
    ),
  );
}
function edit(id, row) {
  const [, name, one] = screens[id],
    { cols, pk } = schema[name];
  const box = shell(
    id === 'products' ? 'Product' : screens[id][0],
    link('Back to ' + screens[id][0], () => list(id)),
    el('h1', {}, (row ? 'Edit ' : 'Add ') + one),
    form(
      cols
        .filter((c) => !row || !pk.includes(c))
        .map((c) => [c, type(c), row ? String(row[c]) : '']),
      (row ? 'Update ' : 'Add ') + one,
      (d) => {
        const r = row ? db.update(name, row, d) : db.insert(name, d);
        if (r.error) {
          box.querySelector('.message')?.remove();
          box.querySelector('h1').after(message('Error: ' + r.error));
          scrollTo(0, 0);
        } else
          list(
            id,
            message(`${one} ${row ? 'updated' : 'added'} successfully!`, true),
          );
        say(r.sql, r.rule);
      },
      schema[name].fk,
    ),
  );
  if (row) say(db.get(name, row).sql);
  else
    say(
      `INSERT INTO ${name} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
    );
  show((row ? 'Edit ' : 'Add ') + one, box);
}
function search(text) {
  const r = db.search(text),
    cols = schema.Products.cols;
  const f = el(
    'form',
    {
      className: 'search',
      onsubmit: (e) => {
        e.preventDefault();
        search(new FormData(f).get('q').trim());
        app.querySelector('[name=q]').focus();
      },
    },
    el('input', {
      name: 'q',
      type: 'search',
      placeholder: 'Search',
      ariaLabel: 'Product name or description',
      value: text,
      maxLength: 60,
      autocomplete: 'off',
    }),
    el('button', { className: 'btn', type: 'submit' }, 'Search'),
  );
  show(
    'Search',
    shell(
      'Search',
      el('h1', {}, 'Search Products name'),
      f,
      r.rows.length
        ? table(cols, r.rows)
        : el(
            'p',
            { className: 'none' },
            `No product matches “${text}”. Try “nike” or “set”.`,
          ),
    ),
  );
  say(r.sql);
}

// The table map
const map = document.querySelector('#map'),
  note = document.querySelector('#map-note'),
  start = note.textContent;
const boxes = Object.entries(schema).map(([name, s]) => {
  const b = el(
    'button',
    {
      type: 'button',
      ariaPressed: 'false',
      onclick: () => pick(b.ariaPressed === 'true' ? null : name),
    },
    el('strong', {}, name.replaceAll('_', ' ')),
    ...s.cols.map((c) =>
      el(
        'span',
        { className: s.pk.includes(c) ? 'pk' : c in s.fk ? 'fk' : '' },
        c,
      ),
    ),
  );
  b.dataset.t = name;
  return b;
});
document.querySelector('.tables').append(...boxes);
function pick(name) {
  const linked = new Set(
    name
      ? [
          ...Object.values(schema[name].fk),
          ...Object.keys(schema).filter((k) =>
            Object.values(schema[k].fk).includes(name),
          ),
        ]
      : [],
  );
  for (const b of boxes) {
    b.ariaPressed = String(b.dataset.t === name);
    b.classList.toggle('linked', linked.has(b.dataset.t));
    b.classList.toggle(
      'dim',
      !!name && b.dataset.t !== name && !linked.has(b.dataset.t),
    );
  }
  const nice = (s) => s.replaceAll('_', ' ');
  note.textContent = !name
    ? start
    : linked.size
      ? `${nice(name)} is linked to ${[...linked].map(nice).join(', ')}.`
      : `${nice(name)} has no foreign keys.`;
}
document.querySelector('#map-open').onclick = () => {
  pick(null);
  map.showModal();
};
document.querySelector('#map-close').onclick = () => map.close();
const market = createShop({
  db,
  el,
  btn,
  link,
  say,
  show,
  svg,
  saved: memory.shop,
  keep,
  reset: () => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {}
    location.reload();
  },
  staff: () => (user ? home() : login()),
});
// In the shop the SQL line stays folded until someone asks for it.
const fold = document.querySelector('#sql-fold');
fold.onclick = () => {
  const open = document.body.classList.toggle('sql-open');
  fold.setAttribute('aria-expanded', String(open));
  fold.textContent = open ? 'Hide the SQL' : 'Show the SQL';
};
market.home();
booted = true;
