import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, schema } from '../store.js';
const product = {
  Product_ID: 6,
  Name: 'iPhone',
  Description: 'Phone',
  Price: '799',
  Stock_Level: 4,
  Category_ID: 6,
  Brand_ID: 6,
};

test('the schema matches store.sql: 19 tables and 21 foreign keys', () => {
  assert.equal(Object.keys(schema).length, 19);
  assert.equal(
    Object.values(schema).flatMap((t) => Object.keys(t.fk)).length,
    21,
  );
});
test('sample rows never point at a missing row', () => {
  const db = createStore();
  for (const [name, t] of Object.entries(schema))
    for (const row of db.all(name).rows)
      for (const [col, parent] of Object.entries(t.fk))
        assert.ok(
          db.get(parent, { [schema[parent].pk[0]]: row[col] }).row,
          `${name}.${col} = ${row[col]}`,
        );
});
test('insert, update and delete change the rows', () => {
  const db = createStore();
  assert.equal(db.insert('Products', product).error, undefined);
  assert.equal(db.search('iphone').rows[0].Price, '799.00');
  db.update('Products', { Product_ID: 6 }, { Name: 'iPhone 15' });
  assert.equal(db.get('Products', { Product_ID: 6 }).row.Name, 'iPhone 15');
  assert.equal(db.remove('Products', { Product_ID: 6 }).error, undefined);
  assert.equal(db.all('Products').rows.length, 5);
});
test('keys are enforced and a refused change leaves the data alone', () => {
  const db = createStore();
  assert.match(
    db.insert('Products', { ...product, Product_ID: 1 }).rule,
    /Primary/,
  );
  assert.match(
    db.insert('Products', { ...product, Category_ID: 99 }).rule,
    /Foreign/,
  );
  assert.match(
    db.update('Products', { Product_ID: 1 }, { Brand_ID: 99 }).rule,
    /Foreign/,
  );
  assert.match(db.remove('Brands', { Brand_ID: 1 }).error, /Products/);
  assert.match(
    db.insert('Inventory', {
      Store_ID: 1,
      Product_ID: 1,
      Quantity_in_Stock: 1,
      Reorder_Threshold: 1,
    }).rule,
    /Primary/,
  );
  assert.equal(db.all('Products').rows.length, 5);
  assert.equal(db.all('Brands').rows.length, 6);
  assert.equal(db.get('Products', { Product_ID: 1 }).row.Brand_ID, 1);
});
test('an empty value is stored and written as NULL', () => {
  const db = createStore();
  const r = db.insert('Payment', {
    Payment_ID: 6,
    Order_ID: 5,
    Payment_Amount: '55.00',
    Payment_Date: '2026-12-23',
    Payment_Method: 'PayPal',
    Installment_Plan: null,
  });
  assert.match(r.sql, /'PayPal', NULL\)$/);
  assert.equal(db.get('Payment', { Payment_ID: 6 }).row.Installment_Plan, null);
});
test('a quote in the search text stays text', () => {
  const r = createStore().search("' OR 1=1 --");
  assert.equal(r.rows.length, 0);
  assert.match(r.sql, /'' OR 1=1/);
});

test('a reload in the same tab keeps the shop rows but never the accounts', () => {
  let calls = 0;
  const db = createStore({}, () => calls++);
  const order = db.all('Orders').rows[0];
  assert.equal(
    db.update('Orders', order, { Order_Status: 'Shipped' }).rule,
    undefined,
  );
  assert.equal(calls, 1);
  const saved = JSON.parse(JSON.stringify(db.dump()));
  assert.equal('Users' in saved, false);
  assert.equal(
    createStore(saved).all('Orders').rows[0].Order_Status,
    'Shipped',
  );
  const users = createStore({ Users: [] }).all('Users').rows;
  assert.deepEqual(users, createStore().all('Users').rows);
});
