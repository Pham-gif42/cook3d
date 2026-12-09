# Cook3D — Interactive AI Cooking (Phases 1 + 2)

Cook3D turns a recipe into an illustrated, animated kitchen. You tap the scene to go to the next step, and the ingredients and quantities for each step appear beside it.

It follows the Life OS approach: one `index.html` file (HTML + CSS + JavaScript), an isometric SVG drawing library, GitHub Pages for hosting and, from Phase 2, Supabase for accounts and data. It is a **separate app**. It does not touch the Life OS repository or database.

---

## What works now, what is simulated, what is planned

| Status | Feature |
|---|---|
| ✅ **New** | **3D professional kitchen** (three.js / WebGL): stainless counters and sink, pro range with cast-iron grates and blue knobs, extraction hood, butcher-block board, chef's knife, steel pots with reflections, lighting and shadows, steam, bubbles and gas flames. Drag empty space to look around, pinch to zoom |
| ✅ **New** | **Hands-on cooking** (default): swipe across food to cut it, drag ingredients into pots and pans, tap the right knob to light the burner, draw circles to stir or whisk, drag a pot over the colander to drain. **▶ Show me** plays the action for you; **Watch** mode shows every step automatically. Switch any time |
| ✅ **Implemented** | Illustrated (2D) isometric kitchen, kept as a lighter option and as the automatic fallback on devices without 3D graphics (Settings → Kitchen view) |
| ✅ Implemented | **Reusable, data-driven cooking engine** with four libraries: 32 ingredients (with whole / sliced / chopped / diced / minced / wedges / shredded / cooked… states), 10 kinds of container plus tools, 23 cooking actions, and effects (steam, boiling and simmering bubbles, flames, pouring, stirring, sizzling, draining) |
| ✅ Implemented | State continuity: stock poured in step 2 is still in the pot in step 3, chopped food stays chopped, and going **back** rebuilds the correct scene. Replaying a step never duplicates ingredients |
| ✅ Implemented | Tap the scene to move forward. Tapping ingredients, checkboxes, timers or controls never moves you forward. The recipe never moves on by itself when an animation finishes |
| ✅ Implemented | Ingredient sidebar that changes with each step, with a picture, quantity, unit, preparation, a checkbox and a servings adjuster. You can also show all ingredients |
| ✅ Implemented | Previous / Replay / Next, pause, speed (0.5×–2×), jump to any step (progress bar or step list), resume unfinished recipes |
| ✅ Implemented | Cooking timers that run separately from the animations. They keep running if you reload the page, ring with a sound and vibration, and can be paused or dismissed |
| ✅ Implemented | Camera that zooms smoothly to the objects used in each step and dims everything else. You can turn the whole kitchen 360° by dragging, and zoom with a pinch or scroll |
| ✅ Implemented | Home, Recipe Hub (collections and sub-collections, tags, favourites, search, cooking notes, servings scaling), recipe detail page, Settings |
| ✅ Implemented | Recipe editor for manual entry and for reviewing imported recipes. Missing quantities and times are **highlighted, never invented** |
| ✅ Implemented | Unsupported actions (for example “bake”) show a **clearly labelled fallback** with the written instruction |
| ✅ Implemented | Local saving (browser storage) with a save-status indicator; original files kept on the device (IndexedDB); JSON backup, restore (newer record wins) and single-recipe export/import |
| ✅ Implemented | Metric / US units, Home Screen install (manifest + icons + offline shell), iPad landscape and portrait, iPhone and desktop layouts |
| ✅ Implemented | Two demo recipes: **Vietnamese chicken noodle soup** (8 steps, as specified) and **Tomato & egg stir-fry**. The second one shows that the same engine works with different equipment (pan, mixing bowl, plate) |
| 🟡 **Simulated** | *Recipe interpreter*: a **local rule-based parser** stands in for the AI. It reads pasted text and text-based PDFs, picks out ingredients, quantities, units, actions, containers, times, temperatures and heat, and flags anything it is unsure about. It runs on the device and sends nothing anywhere |
| ✅ **Implemented – Phase 2** | Supabase sign-in (email + password, or an emailed sign-in link), cloud database with per-user security (Row Level Security), private storage for original PDFs/photos/videos, autosave, sync between iPad / iPhone / computer, offline editing with automatic retry when you're back online, and a save-status pill (“Saving to cloud…”, “Saved & synced”, “Offline — will sync”). **Switches on once you connect your own Supabase project** (steps below). Until then the app works on the device as before |
| ⏳ Planned – Phase 3 | AI conversion of PDFs, photos and handwriting through a secure Edge Function. **A draft function is included but has not been deployed or tested** |
| ⏳ Planned – Phase 4 | Video conversion (transcripts, frames, order of actions) |
| ⏳ Planned – Phase 5 | More ingredients, equipment and animations, other viewing angles, voice guidance, substitutions, Vietnamese interface and multilingual instructions |

> The demo recipes use **illustrative example quantities and times**, and the app says so.

---

## Files in this ZIP

```
index.html                         ← the whole app (HTML + CSS + JS in one file)
manifest-v2.webmanifest            ← Home Screen app settings
sw.js                              ← offline support for the app shell (never stores recipe data)
vendor/three.min.js                ← 3D library (three.js r160, MIT licence), served from your own site
icons/                             ← Cook3D logo app icons (iPad/iPhone/Android)
schema/recipe.schema.json          ← the standard recipe JSON format
examples/                          ← the two demo recipes as JSON + a sample text recipe to paste
supabase/schema.sql                ← Phase 2 database table + security rules (run once)
supabase/storage.sql               ← Phase 2 private file bucket + security rules (run once)
supabase/functions/interpret-recipe/index.ts   ← Phase 3 AI function (DRAFT, not deployed)
README.md
```

---

## Put it on GitHub Pages (same workflow as Life OS)

1. On GitHub, create a **new repository**, for example `cook3d`. It can be public or private, but GitHub Pages on a free account needs a public repo.
2. Open the repository → **Add file → Upload files**. Unzip this ZIP on your computer and drag **everything inside the folder** in (the `index.html` file must be at the top level, not inside a sub-folder). Click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute or two the app is live at `https://<your-username>.github.io/cook3d/`.
5. **On the iPad:** open that address in **Safari** → tap **Share** → **Add to Home Screen**. Cook3D then opens full-screen like an app.

### Updating later without losing recipes
Your recipes are **not** stored in `index.html`. They live in the browser's storage on each device now, and in Supabase from Phase 2. To update the app, upload the new `index.html` and commit. Your recipes stay where they are. It is still a good habit to tap **Settings → Export backup** before a big update.

> Note: on an iPad, Safari and the Home Screen app keep separate local copies. Once cloud sync is switched on and you sign in on both, they share the same recipes.

---

## How to use it

- **Home** → *Start cooking* opens your last unfinished recipe (or the noodle-soup demo).
- **Cooking screen**: watch the action, do it in your own kitchen, then **tap the kitchen** (or press **Next**). **Drag** across the kitchen to turn it around (walls, counter and decoration redraw from every angle), **pinch** or scroll to zoom, or use the ⟲ ⟳ buttons; the ⌖ button resets the view. Use **‹** to go back and **↻** to replay. Tap the small step bars at the top to jump to a step. If a step has a cooking time, tap **Start … timer**.
- **Import** → choose *Plain text* → *Try a sample recipe* → *Extract recipe*. Check the highlighted fields, then **Save & cook**. The imported recipe gets its own scenes from the same engine.
- **Recipe Hub**: create collections, use **⋯** to rename a collection, add a sub-collection or delete it (deleting a collection never deletes its recipes), search, add tags and favourites.
- Keyboard (desktop): → or Space = next, ← = previous, R = replay, P = pause, Esc = exit.

---

## How the engine works (for future development)

```
PDF / image / text / video → interpreter → your review → recipe JSON → SVG cooking engine → interactive kitchen
```

- **The recipe is just data** (`schema/recipe.schema.json`). Each step has an `action`, `ingredients`, a `target` container and optional `state_changes`, for example `{"operation":"add","target":"pot_01","ingredient_id":"stock"}`. Operations: `add, transform, transform_all, move, drain, heat, remove, set_hot`.
- If a step has no `state_changes`, the engine **works them out** from the action, ingredients and target. That is how imported recipes animate without anyone designing their scenes.
- A step can hold a short **sequence** of actions (for example pour the stock, then add the aromatics).
- For every step the engine replays the state changes from step 1 to rebuild the kitchen exactly. That is why going back and replaying are always correct.
- Each **action** reads the state changes, so the same `pour`, `chop`, `drain` or `stir` code works for any ingredient and any container.
- Inside `index.html`, `Cook3D.registerAsset()` and `Cook3D.registerAction()` let you add new ingredients and actions without redesigning the app.
- Recipe text is always shown as plain text and is **never executed**.

---

## Switch on cloud sync (Phase 2)

About 10 minutes, done once. Everything happens in your browser.

1. **Create a project.** Go to supabase.com → **New project** → name it `cook3d` (keep it separate from Life OS) → choose a strong database password and a region near you (e.g. Singapore or Frankfurt) → **Create**.
2. **Create the table.** In the project, open **SQL Editor** → **New query** → paste everything from `supabase/schema.sql` → **Run**. Then do the same with `supabase/storage.sql`.
3. **Allow sign-in from your app.** **Authentication → URL Configuration**: set **Site URL** to your app address (e.g. `https://pham-gif42.github.io/cook3d/`) and add the same address under **Redirect URLs**. This makes confirmation emails and sign-in links come back to Cook3D.
4. **Copy two values.** **Project Settings → API** (called *Data API* / *API Keys* in newer dashboards): copy the **Project URL** and the **anon public** key (newer projects call it the **publishable** key, starting `sb_publishable_`).
   ⚠️ Never use the **service_role** or **secret** key. Cook3D refuses them.
5. **Connect.** Open Cook3D → **Settings → Account & cloud sync** → paste both values → **Connect** → **Create account** (or **Sign in**). If Supabase asks you to confirm your email, open the email on the same device, then sign in.
6. **On your other devices**, open Cook3D, paste the same two values, and sign in with the same account. Recipes appear within a few seconds.

How it behaves:
- Every change is saved on the device first, then sent to the cloud about a second later. With no internet, changes wait and are sent automatically when you reconnect.
- If the same recipe was changed on two devices, the **most recent change wins**.
- Original files you import are stored in your **private** bucket, and other devices download them when you open them.
- **Sign out** removes your recipes from that device (they stay in your account), so someone else can use the device safely. If you're offline with unsent changes, Cook3D warns you first.
- Optional: so you don't have to paste the keys on each device, a developer can add `<script>window.COOK3D_CONFIG={supabaseUrl:'…',supabaseAnonKey:'…'}</script>` near the top of `index.html`. The anon/publishable key is designed to be public; Row Level Security protects the data.

## Phase 3: AI conversion (draft included)

`supabase/functions/interpret-recipe/index.ts` checks who is signed in, only reads that person's own files, and sends a file to the AI **only when a conversion is requested**. It asks for the Cook3D JSON format, never invents missing values, and checks the result before the app uses it. The API key lives in Supabase secrets, not in the app. It is a **draft**: it still needs to be deployed, connected to the Import screen and tested.

---

## Testing done for this version

Tested in Chrome (automated) at desktop (1440×900), iPad landscape (1180×820), iPad portrait (820×1180) and iPhone (390×844) sizes:

- All navigation, tap-to-progress, Previous / Replay / Next, step jumping, and checking ingredients without moving forward. No script errors.
- The ingredient sidebar changes on every step, and the scene shows the right state when you go back.
- Timers start, keep running through a reload and stay separate from the animations.
- Importing the sample text recipe, reviewing it, saving it and cooking it (8 steps, generated scenes). The fallback for an unsupported “roast in the oven” step.
- Cooking notes and progress persist after reloading; both example recipes validate against the JSON schema.
- **Phase 2 sync, against a simulated Supabase backend:** connect, create an account and upload the device's recipes; a second “device” signing in receives favourites, notes and edits; deleting on one device removes it from the other; changes made offline are sent on reconnect; when the same recipe changes on two devices the newer version wins on both; sign-out clears the device copy.

**Not yet tested:** real Safari on an iPad or iPhone, PDF text extraction (it loads a PDF reader from cdnjs the first time, so it needs internet), and sync against a **real** Supabase project, because none existed for this build. The SQL security rules can only be checked once your project is created. After you connect, a quick check: sign in on two devices, favourite a recipe on one, and it should appear on the other within a minute.

**Known limits:** browser storage holds about 5–10 MB of recipes (original files are stored separately), the scene is an isometric illustration rather than free 3D rotation or a physics simulation, and only the listed actions are animated. Everything else shows the labelled fallback.

*Built from the Cook3D development specification. The Life OS “How the app was built” PDF and the Life OS source code were not available for this build, so the Life OS approach was followed as the specification describes it.*
