# Product Discovery

A product discovery app built for the Beespoke R1 Build Challenge, Track B (Web / Next.js). Fetches products from FakeStoreAPI, lets you like or dislike them, tracks the pages you've visited, and persists all of it locally.

**Live:** [beespoke-prod-deployed.vercel.app](https://beespoke-prod-deployed.vercel.app)

---

##Video Demo
You can find a video demo [here](https://drive.google.com/file/d/1_xxqd6BA1NaYFQSC-xchFXgt1b8myv2f/view?usp=drivesdk)

## Running it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## What's built

Three pages:

- **`/`** : product feed. Fetches all 20 products from FakeStoreAPI and displays them in a responsive grid. You can search by name, filter by category or liked status, and sort. There's a "Liked First" mode that reorders the feed based on your preferences. Like/dislike buttons are on every card and update instantly.
- **`/products/[id]`** : product detail. Full product info with rating, description, like/dislike, and a "Visit Product" button that opens the FakeStore product endpoint in a new tab. FakeStore doesn't have real storefronts so this is the closest available link. Every visit gets logged to browsing history.
- **`/history`** : browsing history. Lists every product detail page you've visited with visit counts and first-seen date. A bar chart at the top aggregates visits by category, so two electronics visits combine into one bar. It actually reflects where your attention went rather than just being a list in chart form.

---

## Overall approach

I kept things as flat as possible. No context providers, no global store. Just three pages that each read what they need from localStorage on mount and write back on interaction. This works cleanly here because the two pieces of persisted state (preferences and history) are independent of each other and don't need to be composed across the UI at the same time.

Worth noting: `prefs` is loaded separately in both the feed and the detail page. Since Next.js unmounts and remounts pages on route change, each page always reads the current value from localStorage on mount, so they stay in sync without needing shared state. It's a tradeoff I was comfortable making at this scope.

---

## State management

Just `useState` and `useEffect`. I considered Context API to share preferences globally but the component tree is too shallow for it to be worth it. It would've added a provider wrapper and a custom hook for something that's already two lines of code per page.

If this grew into say a liked-products feed, or preference indicators visible across the whole UI, I'd reach for Zustand. The store is easy to reason about independently of React and the API is simple enough that it wouldn't feel like overkill.

---

## Data persistence

`localStorage`, with two keys:

- `"prefs"` : a flat object mapping product ID to `"liked"` or `"disliked"`. Easy to read, easy to update per product, easy to clear.
- `"history"` : an array of `{ id, visits, visitedAt }`. Visit count increments on every detail page load and `visitedAt` is set on the first visit only.

I went with localStorage over alternatives because nothing here needs to leave the browser. Cookies add overhead for data that's never sent to a server. IndexedDB is more appropriate for large datasets or complex queries, which is overkill here. A backend would need auth to be meaningful. The obvious limitation is that it's per-browser and per-origin, so in a real app this would sync to a user account.

---

## Key decisions

**All pages are client components.** Every page reads from localStorage on mount, which requires the client. I could have done the initial product fetch server-side and kept only the interactive parts as client components, but since the preference and history reads happen on every mount anyway, splitting it felt like complexity for no real gain.

**Search, filter, and sort on the feed.** The filter includes a "Liked" view and the sort has a "Liked First" mode. It's a lightweight implementation of the recommendation logic suggested in the brief, using the preference data that's already being stored.

**Framer Motion for animations.** Larger dependency than CSS keyframes but the API is cleaner for coordinating staggered grid animations. The result feels more intentional.

**Recharts for the history chart.** Already pulled in through the shadcn component library so there was no extra cost. The chart aggregates visits by category using a reduce, so it reflects actual browsing patterns rather than just mirroring the list below it.

---

## What I'd improve with more time

**Shared preference state.** Preferences set on the detail page don't reflect on the feed until the next mount. A Zustand store would make this reactive without a reload.

**Progressive history loading.** The history page fetches each product individually in parallel on load. Better to render the list immediately with what's already stored (id, visit count, date) and fill in the product details as they arrive.

**Error recovery.** Currently shows a message and a reload button. Should retry once automatically before surfacing the error, to avoid the manual reload for transient failures.
