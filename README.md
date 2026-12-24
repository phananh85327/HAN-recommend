# HAN-recommend

A React front end for the recommendation API of HAN-improve (`recommend_api.py`). It shows the
product recommendations of HAN and metapath2vec on manual meta-path sets, of HAN+LMSPS and
metapath2vec+LMSPS on sets that LMSPS chose, and of GAT, side by side: for a customer, or as the
neighbours of a product.

The data is the rebuilt Amazon co-purchasing metadata (SNAP), split seed 1: 48,883 products and
53,569 customers. The app holds no data of its own; everything comes from the API.

The interface is in Vietnamese, with the terms of the thesis report and numbers written the
Vietnamese way (48.883, 0,666). The API's own error messages are English; the app says the ones a
viewer can cause (a wrong customer ID or ASIN) in Vietnamese and passes the others on.

## What you need

- **Node.js 20.19+ or 22.12+** (a current 22 or 24 LTS release is fine). Check with `node -v`.
- **The HAN-improve API, running.** In the HAN-improve folder, start `recommend_api.bat` (port
  8000). It needs the trained results in `output\AMAZON\v3`, the rebuilt `data\AMAZON` and the
  filtered CSVs; HAN-improve's README, section "Recommendation API", has the steps.

## Run it

```bat
npm install
npm run dev
```

Then open http://localhost:5173. `npm install` is needed once (and after the dependencies change).
The header says "9 mô hình đang phục vụ" (9 models served) when the API answers; if it does not, a
red banner says how to start it.

For the report's version without GAT, run this instead:

```bat
npm run dev_lite
```

The app then leaves GAT out of its lists, texts and model choices, and the header says 8 models. Both
commands use the same running API, so there is no need to restart it. When both run at once, the
second one takes the next free port (5174). `npm run dev` can only show GAT when the API serves it.

During development the app's requests to `/api` are forwarded to the API, so the browser talks to
one address. If the API runs on another port, copy `.env.example` to `.env.local` and set
`HAN_API_URL`, e.g. `HAN_API_URL=http://127.0.0.1:8001`.

## The pages

| Page (menu label) | What it shows |
|---|---|
| Start (`/`, Trang chủ) | The landing page: what the app does and serves, a way in for a customer ID or a product search, five featured products with their covers, and six customers, all chosen so the lists are easy to judge |
| Customers (`/users`, Người dùng) | Look up a customer ID or user index, or draw a random sample by number of reviewed products |
| Customer (`/users/<customer id>`) | What the customer reviewed, then each model's list side by side |
| Products (`/products`, Sản phẩm) | Search by title or ASIN (every word must appear), the first 50 matches |
| Product (`/products/<ASIN>`) | The product with all its Amazon category paths, then each model's most similar products |
| Models (`/models`, Mô hình) | The served results, with sampled test Hit@10 and NDCG@10 (against 99 negatives) and validation BPR |

On the customer and product pages:
- **Models** (Mô hình): the 6-path sets plus GAT (the default), the 4-path sets plus GAT, every
  served model, or a choice of your own. With `npm run dev_lite`, all of these come without GAT.
- **List length** (Độ dài danh sách): top 5, 10 or 20.
- **Include products they already reviewed** (Gồm cả các sản phẩm người dùng đã nhận xét, customer
  page): by default every product the customer reviewed is left out, held-out test products
  included, so the lists show what each model would recommend next. Ticked, the customer's own
  products are marked "đã nhận xét" (reviewed): a model that knows the customer ranks several of
  them near the top.
- **"có trong N danh sách"** (in N lists) marks a product that N of the lists on the page contain.
- **Each product** shows its group, ASIN, Amazon's average rating, how many customers in the data
  reviewed it ("reviewed" always means a positive review, 4 stars or more: the data keeps no
  others), and its Amazon category path: in lists the first path, shortened to its last three
  levels (`… › Computers & Internet › Programming › C & C++`, the full path on hover). The product
  page adds its sales rank (lower sells better) and every category path in full, the first 10 and
  then a "Hiện cả N chuỗi danh mục" (show all N) button. All of it comes from the 2006 data.
  Rating, reviewers and sales rank need the API of HAN-improve commit `49d41e7` or later, and the
  categories a later one with the category files; with an older API they are left out.

The covers on the landing page come from [Open Library](https://openlibrary.org) (the books, by
cover id; a book's ASIN in this data is usually its ISBN-10) and the
[Cover Art Archive](https://coverartarchive.org) (the album). Amazon's own pages cannot be used: its
terms forbid scraping, and its Product Advertising API needs an Associates account. The page needs
internet for them unless `npm run covers` has saved them; without either, each product shows a tile
in its group's colour.

The settings are part of the address, so a view can be bookmarked or shared, e.g.
`/users/A3FF936V6MPPDI?size=4&k=20`.

How the lists are ranked: a customer's by the dot product of the customer's and the product's
vectors, the score the models were trained on; similar products by cosine similarity. HAN and
metapath2vec are served on the same path sets (M5 and M6, and the LMSPS set a1 with 4 and with 6
paths), so their columns can be compared set by set.

## Build and test

| Command | What it does |
|---|---|
| `npm run dev` | Development server on http://localhost:5173, reloading on every change |
| `npm run dev_lite` | The same without GAT, the report's version without GAT |
| `npm test` | Unit tests (Vitest and Testing Library, against a mocked API) |
| `npm run build` | A static site in `dist/` (`npm run build -- --mode lite` for the version without GAT) |
| `npm run preview` | Serves `dist/` on http://localhost:4173, with the same forwarding to the API |
| `npm run shots -- <folder>` | Saves the report's four screenshots (Hình 4.4-4.7: the landing page, a customer, a product, the models) in `<folder>` (`scripts/shots.mjs`; the API and the app must be running, with `npm run dev_lite` for the version without GAT) |
| `npm run covers` | Saves the landing page's covers in `public/covers/`, so it shows them without internet |

To serve `dist/` from anywhere else, build it with the API's address in `VITE_API_BASE` (in
`.env.local`); the API accepts calls from any origin.

## Layout

```
src/
  api.js            the API client: one function per endpoint, error messages
  models.js         grouping and labels for the served models
  config.js         the demo customers and products (with their covers), list lengths
  selection.js      the model choice and list length, kept in the address
  served.jsx        health and the model list, loaded once for every page (dev_lite leaves GAT out here)
  hooks.js          useAsync: load data when its inputs change
  components/       layout, product card, side-by-side lists, controls
  pages/            one file per page
  test/             test setup and the mocked API
```
