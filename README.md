# Product Discovery

A product discovery app built for the Beespoke R1 Build Challenge — Track B (Web / Next.js). Fetches products from FakeStoreAPI, lets you like or dislike them, tracks the pages you've visited, and persists all of it locally.

**Live:** [deployed-link]

---

## Running it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## What's built

Three pages:

- **`/`** — product feed. Fetches all 20 products from FakeStoreAPI and displays them in a grid with image, category, title, and price. Each card links to the detail page.
- **`/products/[id]`** — product detail. Full product info, like/dislike buttons, and a "Visit Product" button that searches for the product on Google Shopping in a new tab. FakeStoreAPI doesn't have real product URLs so this was the next best option. Every visit here gets logged to browsing history.
- **`/history`** — browsing history. Lists every product page you've visited with a visit count and date. There's also a bar chart at the top that breaks visits down by category — I thought it was a nicer way to surface the data than just a list.

---

## Overall approach

I kept things as flat as possible. No context providers, no global store, no prop drilling — just three pages that each read what they need from localStorage on mount and write back on interaction. This works cleanly here because the two pieces of state I'm persisting (preferences and history) are independent of each other and don't need to be composed across the UI at the same time.

The one thing worth calling out is that the `prefs` object gets loaded separately in both the feed and the detail page. Since Next.js unmounts and remounts pages on route change, each page always reads the current value from localStorage on mount anyway — so they stay in sync without needing shared state. It's a tradeoff I was comfortable making at this scope.

---

## State management

Just `useState` and `useEffect`. I considered Context API to share preferences globally but the component tree is too shallow for it to be worth it — it would've added a provider wrapper and a custom hook for something that's already two lines of code in each page.

If this grew into something bigger — say a liked-products feed, or preference indicators visible across the whole UI — I'd reach for Zustand. No provider required, the store is easy to reason about independently of React, and the API is simple enough that it wouldn't feel like overkill.

---

## Data persistence

`localStorage`, with two keys:

- `"prefs"` — a flat object mapping product ID to `"liked"` or `"disliked"`. Easy to read, easy to update on a per-product basis, easy to clear.
- `"history"` — an array of `{ id, visits, visitedAt }`. The visit count increments on every detail page load; `visitedAt` is set on the first visit only.

I went with localStorage over alternatives because nothing here needs to leave the browser. Cookies add unnecessary overhead for data that's never sent to a server. IndexedDB is more appropriate when you're dealing with large datasets or complex queries — overkill for this. A backend would need auth to be meaningful. For this scope, localStorage is the right call. The obvious limitation is that it's per-browser and per-origin — clear your storage and it's gone. In a real app this would sync to a user account.

---

## Key decisions

**All pages are client components.** Every page reads from localStorage on mount, which requires the client. I could have done the initial product fetch server-side in a Server Component and kept only the interactive parts as client components, but since the preferences and history reads happen on every mount anyway, splitting it up felt like unnecessary complexity for no real gain.

**Framer Motion for animations.** Larger dependency than CSS keyframes, but the API is significantly cleaner for coordinating staggered entry animations across a grid of elements. The result feels more deliberate.

**Recharts for the history chart.** Already available through the shadcn component library I was using, so there was no extra cost. The chart on the history page is genuinely useful — it gives you a category-level summary of your browsing without having to read through the whole list.

---

## What I'd improve with more time

**Recommendation ordering.** The like/dislike data is stored but currently doesn't influence the feed at all. The natural next step is reordering the product grid so categories with more liked products surface first — a simple score derived from `prefs` mapped back to product categories.

**History chart aggregation.** Right now the chart shows one bar per history entry. If you visit two products in the same category they appear as separate bars, which makes the chart less meaningful than it should be. It should group and sum by category.

**Shared preference state.** Preferences set on the detail page don't reflect on the feed until you reload — because the feed reads from localStorage on mount, not reactively. A Zustand store would fix this cleanly.

**Progressive history loading.** The history page fetches each product individually in parallel on load. For a large history this is slow. Better to render what we already have (id, visit count, date) immediately and fill in the product details as they arrive, rather than blocking the whole page.

**Error recovery.** Currently just shows a message with a reload button. Should retry once automatically before surfacing the error — avoids the reload for transient network failures.
