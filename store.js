// MY Store without a server: the same tables, keys and queries, kept in this page.
// Table shapes and the 21 foreign keys come from the project's store.sql.
const t = (cols, pk, fk = {}) => ({
  cols: cols.split(' '),
  pk: pk.split(' '),
  fk,
});
export const schema = {
  Categories: t('Category_ID Name Description', 'Category_ID'),
  Brands: t('Brand_ID Name Description', 'Brand_ID'),
  Products: t(
    'Product_ID Name Description Price Stock_Level Category_ID Brand_ID',
    'Product_ID',
    { Category_ID: 'Categories', Brand_ID: 'Brands' },
  ),
  Addresses: t('Address_ID Street City State Zip_Code Country', 'Address_ID'),
  Customers: t(
    'Customer_ID Name Email Phone_Number Address_ID Subclass',
    'Customer_ID',
    { Address_ID: 'Addresses' },
  ),
  Store: t('Store_ID Name Street City', 'Store_ID'),
  Inventory: t(
    'Store_ID Product_ID Quantity_in_Stock Reorder_Threshold',
    'Store_ID Product_ID',
    { Store_ID: 'Store', Product_ID: 'Products' },
  ),
  Orders: t(
    'Order_ID Customer_ID Order_Date Shipping_Address_ID Payment_Method Order_Status Payment_Status',
    'Order_ID',
    { Customer_ID: 'Customers', Shipping_Address_ID: 'Addresses' },
  ),
  Payment: t(
    'Payment_ID Order_ID Payment_Amount Payment_Date Payment_Method Installment_Plan',
    'Payment_ID',
    { Order_ID: 'Orders' },
  ),
  Wishlist: t('Wishlist_ID Customer_ID Date Product_ID', 'Wishlist_ID', {
    Customer_ID: 'Customers',
    Product_ID: 'Products',
  }),
  Supplier: t(
    'Supplier_ID Name Contact_Name Email Phone_Number Address_ID Website Payment_Terms',
    'Supplier_ID',
    { Address_ID: 'Addresses' },
  ),
  Categories_Brands: t('Category_ID Brand_ID', 'Category_ID Brand_ID', {
    Category_ID: 'Categories',
    Brand_ID: 'Brands',
  }),
  Products_Categories: t('Product_ID Category_ID', 'Product_ID Category_ID', {
    Product_ID: 'Products',
    Category_ID: 'Categories',
  }),
  Supplier_Products: t('Supplier_ID Product_ID', 'Supplier_ID Product_ID', {
    Supplier_ID: 'Supplier',
    Product_ID: 'Products',
  }),
  Customer_Order: t('Customer_ID Order_ID', 'Customer_ID Order_ID', {
    Customer_ID: 'Customers',
    Order_ID: 'Orders',
  }),
  Wishlist_Order: t('Wishlist_ID Order_ID', 'Wishlist_ID Order_ID', {
    Wishlist_ID: 'Wishlist',
    Order_ID: 'Orders',
  }),
  Delivery_Man: t(
    'Delivery_Man_ID Name Contact_Number Transport_Type Status Rating',
    'Delivery_Man_ID',
  ),
  Sales_Reports: t('Report_ID Date_Range Total_Sales Units_Sold', 'Report_ID'),
  Users: t('Id Username Email Age Password', 'Id'),
};

const seed = {
  Categories: [
    [1, 'Electronics', 'Electronic devices and gadgets'],
    [2, 'Clothing', 'Apparel and fashion accessories'],
    [3, 'Home & Kitchen', 'Home appliances and kitchenware'],
    [4, 'Books', 'Books and reading materials'],
    [5, 'Toys & Games', "Children's toys and games"],
    [6, 'Phones', 'Mobile phones'],
  ],
  Brands: [
    [1, 'Samsung', 'Consumer electronics brand'],
    [2, 'Nike', 'Sportswear and equipment brand'],
    [3, 'KitchenAid', 'Kitchen appliances brand'],
    [4, 'Penguin Books', 'Publisher of fiction and non-fiction books'],
    [5, 'LEGO', 'Toy building blocks manufacturer'],
    [6, 'Apple', 'Phones and computers brand'],
  ],
  Products: [
    [1, 'Samsung Galaxy S20', 'Flagship smartphone', '999.99', 155, 1, 1],
    [2, 'Nike Air Max', 'Running shoes', '129.99', 50, 2, 2],
    [3, 'KitchenAid Stand Mixer', 'Kitchen appliance', '349.99', 20, 3, 3],
    [4, '1984 by George Orwell', 'Dystopian novel', '55.00', 200, 4, 4],
    [
      5,
      'LEGO Star Wars Millennium Falcon',
      'Building toy set',
      '159.99',
      30,
      5,
      5,
    ],
  ],
  Addresses: [
    [1, '123 Main St', 'New York', 'NY', '10001', 'USA'],
    [2, '456 Elm St', 'Los Angeles', 'CA', '90001', 'USA'],
    [3, '789 Oak St', 'Chicago', 'IL', '60601', 'USA'],
    [4, '101 Pine St', 'Houston', 'TX', '77001', 'USA'],
    [5, '202 Maple St', 'Miami', 'FL', '33101', 'USA'],
  ],
  Customers: [
    [1, 'John Doe', 'john.doe@example.com', '123-456-7890', 1, 'Regular'],
    [2, 'Jane Smith', 'jane.smith@example.com', '987-654-3210', 2, 'Premium'],
    [
      3,
      'Alice Johnson',
      'alice.johnson@example.com',
      '555-123-4567',
      3,
      'Regular',
    ],
    [4, 'Bob Brown', 'bob.brown@example.com', '777-888-9999', 4, 'Regular'],
    [5, 'Emily Davis', 'emily.davis@example.com', '222-333-4444', 5, 'Premium'],
  ],
  Store: [
    [1, 'ElectroMart', '789 Broadway', 'New York'],
    [2, 'SportSpot', '456 Hollywood Blvd', 'Los Angeles'],
    [3, 'Home Essentials', '101 Michigan Ave', 'Chicago'],
    [4, 'Book Haven', '555 Main St', 'Houston'],
    [5, 'Toy Kingdom', '202 Ocean Dr', 'Miami'],
  ],
  Inventory: [
    [1, 1, 50, 10],
    [2, 2, 20, 5],
    [3, 3, 10, 3],
    [4, 4, 100, 20],
    [5, 5, 15, 5],
  ],
  // The original has no screens for the tables below.
  Orders: [
    [1, 1, '2024-05-01', 1, 'Credit Card', 'Processing', 'Pending'],
    [2, 2, '2024-05-15', 2, 'PayPal', 'Shipped', 'Paid'],
    [3, 3, '2024-05-10', 3, 'Credit Card', 'Delivered', 'Paid'],
    [4, 4, '2024-05-20', 4, 'Cash on Delivery', 'Processing', 'Pending'],
    [5, 5, '2024-05-05', 5, 'Credit Card', 'Shipped', 'Paid'],
  ],
  Payment: [
    [1, 1, '999.99', '2024-05-01', 'Credit Card'],
    [2, 2, '129.99', '2024-05-15', 'PayPal'],
    [3, 3, '349.99', '2024-05-10', 'Credit Card'],
    [4, 4, '14.99', '2024-05-20', 'Cash on Delivery'],
    [5, 5, '159.99', '2024-05-05', 'Credit Card'],
  ],
  Wishlist: [
    [1, 1, null, 2],
    [2, 2, null, 4],
    [3, 3, null, 1],
    [4, 4, null, 3],
    [5, 5, null, 5],
  ],
  Supplier: [1, 2, 3, 4, 5].map((n) => [n, null, null, null, null, n]),
  Users: [[1, 'Guest', 'guest@mystore.test', 21, 'sample']],
};

const isNumber = (col) =>
  /(_ID|^Id|Level|Stock|Threshold|Age)$/.test(col) || col === 'Price';
const lit = (col, v) =>
  v == null
    ? 'NULL'
    : isNumber(col) && v !== '' && !Number.isNaN(Number(v))
      ? String(v)
      : `'${String(v).replaceAll("'", "''")}'`;

// `saved` brings back the rows of this browser tab. Accounts are never saved.
export function createStore(saved = {}, changed = () => {}) {
  const rows = {};
  for (const [name, { cols }] of Object.entries(schema))
    rows[name] =
      (name !== 'Users' && saved[name]) ||
      (seed[name] ?? []).map((r) =>
        Object.fromEntries(cols.map((c, i) => [c, r[i] ?? null])),
      );
  const same = (a, b) => String(a) === String(b);
  const find = (table, key) =>
    rows[table].find((r) => schema[table].pk.every((k) => same(r[k], key[k])));
  const where = (table, key) =>
    schema[table].pk.map((k) => `${k} = ${lit(k, key[k])}`).join(' AND ');
  const clean = (table, data) =>
    Object.fromEntries(
      Object.entries(data).map(([c, v]) => [
        c,
        v == null
          ? null
          : c === 'Price'
            ? Number(v).toFixed(2)
            : isNumber(c)
              ? Number(v)
              : String(v).trim(),
      ]),
    );
  // A key must point at a row that exists.
  const orphan = (table, data) => {
    for (const [col, parent] of Object.entries(schema[table].fk))
      if (col in data && !find(parent, { [schema[parent].pk[0]]: data[col] }))
        return { parent, col, value: data[col] };
  };
  // A row cannot go while another table still points at it.
  const children = (table, row) =>
    Object.entries(schema).flatMap(([child, { fk }]) =>
      Object.entries(fk).some(
        ([col, parent]) =>
          parent === table &&
          rows[child].some((r) => same(r[col], row[schema[table].pk[0]])),
      )
        ? [child]
        : [],
    );
  return {
    dump: () => {
      const { Users, ...rest } = rows;
      return rest;
    },
    all: (table) => ({ rows: rows[table], sql: `SELECT * FROM ${table}` }),
    get: (table, key) => ({
      row: find(table, key),
      sql: `SELECT * FROM ${table} WHERE ${where(table, key)}`,
    }),
    search(text) {
      const q = text.toLowerCase(),
        safe = text.replaceAll("'", "''");
      return {
        rows: rows.Products.filter((r) =>
          (r.Name + '\n' + r.Description).toLowerCase().includes(q),
        ),
        sql: `SELECT * FROM Products WHERE Name LIKE '%${safe}%' OR Description LIKE '%${safe}%'`,
      };
    },
    insert(table, input) {
      const { cols, pk } = schema[table],
        data = clean(table, input);
      const sql = `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map((c) => lit(c, data[c])).join(', ')})`;
      if (find(table, data))
        return {
          sql,
          error: `${pk.map((k) => `${k.replaceAll('_', ' ')} ${data[k]}`).join(' with ')} already exists.`,
          rule: 'Primary key: two rows cannot share it.',
        };
      const bad = orphan(table, data);
      if (bad)
        return {
          sql,
          error: `${bad.col.replace('_ID', '')} with ID ${bad.value} does not exist.`,
          rule: `Foreign key: ${bad.col} must match a row in ${bad.parent}.`,
        };
      rows[table].push(data);
      changed();
      return { sql };
    },
    update(table, key, input) {
      const data = clean(table, input),
        row = find(table, key);
      const sql = `UPDATE ${table} SET ${Object.keys(data)
        .map((c) => `${c} = ${lit(c, data[c])}`)
        .join(', ')} WHERE ${where(table, key)}`;
      const bad = orphan(table, data);
      if (bad)
        return {
          sql,
          error: `${bad.col.replace('_ID', '')} with ID ${bad.value} does not exist.`,
          rule: `Foreign key: ${bad.col} must match a row in ${bad.parent}.`,
        };
      Object.assign(row, data);
      changed();
      return { sql };
    },
    remove(table, key) {
      const sql = `DELETE FROM ${table} WHERE ${where(table, key)}`,
        row = find(table, key),
        used = children(table, row);
      if (used.length)
        return {
          sql,
          error: `Still used by ${used.join(', ').replaceAll('_', ' ')}.`,
          rule: 'Foreign key: remove the rows that point here first.',
        };
      rows[table].splice(rows[table].indexOf(row), 1);
      changed();
      return { sql };
    },
    login: (email, password) => ({
      row: rows.Users.find(
        (u) =>
          u.Email.toLowerCase() === email.toLowerCase() &&
          u.Password === password,
      ),
      sql: `SELECT * FROM Users WHERE Email = ${lit('Email', email)} AND Password = '••••••'`,
    }),
  };
}
