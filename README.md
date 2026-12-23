# MY Store

An online shop and its back office, both running on one 19-table database.

![The MY Store shop front](screenshot.jpg)

## What it does

**Shop**
- Filter, sort and search products, and save the ones you like
- Fill a bag and check out as a sample customer
- Track an order, or cancel it and see the stock go back

**Back office**
- Add, edit and delete categories, brands, products, addresses, customers, stores, inventory and orders
- Ship and deliver orders. The customer sees each step
- Compare stock levels with their reorder thresholds
- See the SQL behind each click, and a map of the 19 tables and 21 foreign keys

This is a sample shop. No payment is taken. Rows stay in the browser tab and reset when it closes.

## Run it

It needs no install, only a local web server:

```bash
npm start
```

Then open http://localhost:8000. Run the tests with `npm test` (Node 22 or newer).

## How it works

The original project, made in 2024, is a back office in PHP and MySQL. This version rebuilds it in plain JavaScript so it opens anywhere. The shop front, the Orders screen and the stock chart were added here.

| File | What it holds |
| --- | --- |
| `store.js` | The 19 tables, their keys and the rules between them |
| `app.js` | Back office screens |
| `shop.js` | Shop front, bag, checkout and orders |
| `art.js` | Product pictures and colors |
| `style.css`, `shop.css` | Styles |

## Credits

- Product photos from Unsplash, under the [Unsplash License](https://unsplash.com/license), with backgrounds removed: [phone](https://unsplash.com/photos/fNqZZi5M73Y) by Daniel Romero, [shoe](https://unsplash.com/photos/J2-wAQDckus) by Luis Felipe Lins, [mixer](https://unsplash.com/photos/BdiWV88jQFg) by Khajonkiet Noobut, [book](https://unsplash.com/photos/pQuJEIhw7Vk) by Ethan Rougon, [LEGO set](https://unsplash.com/photos/HPDFV6ejrgg) by Giampiero Fanni
- [Poppins](fonts/Poppins-LICENSE.txt) under the SIL Open Font License
- Brand names and logos belong to their owners
