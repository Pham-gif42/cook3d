# Cook3D — Interactive AI Cooking (Phase 1 prototype)

Cook3D turns a recipe into an illustrated, animated kitchen. You tap the scene to go to the next step, and the ingredients and quantities for each step appear beside it.

It follows the Life OS approach: one `index.html` file (HTML + CSS + JavaScript), an isometric SVG drawing library, GitHub Pages for hosting and, from Phase 2, Supabase for accounts and data. It is a **separate app**. It does not touch the Life OS repository or database.

---

## What works now, what is simulated, what is planned

| Status | Feature |
|---|---|
| ✅ **Implemented** | Interactive isometric SVG kitchen (counter, stove with burners, cutting board, pots, pan, bowls, colander, plate, tools) |
| ✅ Implemented | **Reusable, data-driven cooking engine** with four libraries: 32 ingredients (with whole / sliced / chopped / diced / minced / wedges / shredded / cooked… states), 10 kinds of container plus tools, 23 cooking actions, and effects (steam, boiling and simmering bubbles, flames, pouring, stirring, sizzling, draining) |
| ✅ Implemented | State continuity: stock poured in step 2 is still in the pot in step 3, chopped food stays chopped, and going **back** rebuilds the correct scene. Replaying a step never duplicates ingredients |
| ✅ Implemented | Tap the scene to move forward. Tapping ingredients, checkboxes, timers or controls never moves you forward. The recipe never moves on by itself when an animation finishes |
| ✅ Implemented | Ingredient sidebar that changes with each step, with a picture, quantity, unit, preparation, a checkbox and a servings adjuster. You can also show all ingredients |
| ✅ Implemented | Previous / Replay / Next, pause, speed (0.5×–2×), jump to any step (progress bar or step list), resume unfinished recipes |
| ✅ Implemented | Cooking timers that run separately from the animations. They keep running if you reload the page, ring with a sound and vibration, and can be paused or dismissed |
| ✅ Implemented | Camera that zooms smoothly to the objects used in each step and dims everything else |
| ✅ Implemented | Home, Recipe Hub (collections and sub-collections, tags, favourites, search, cooking notes, servings scaling), recipe detail page, Settings |
| ✅ Implemented | Recipe editor for manual entry and for reviewing imported recipes. Missing quantities and times are **highlighted, never invented** |
| ✅ Implemented | Unsupported actions (for example “bake”) show a **clearly labelled fallback** with the written instruction |
| ✅ Implemented | Local saving (browser storage) with a save-status indicator; original files kept on the device (IndexedDB); JSON backup, restore (newer record wins) and single-recipe export/import |
| ✅ Implemented | Metric / US units, Home Screen install (manifest + icons + offline shell), iPad landscape and portrait, iPhone and desktop layouts |
| ✅ Implemented | Two demo recipes: **Vietnamese chicken noodle soup** (8 steps, as specified) and **Tomato & egg stir-fry**. The second one shows that the same engine works with different equipment (pan, mixing bowl, plate) |
| 🟡 **Simulated** | *Recipe interpreter*: a **local rule-based parser** stands in for the AI. It reads pasted text and text-based PDFs, picks out ingredients, quantities, units, actions, containers, times, temperatures and heat, and flags anything it is unsure about. It runs on the device and sends nothing anywhere |
| 🟡 Simulated | *Account*: local mode only (no sign-in yet) |
| ⏳ **Planned – Phase 2** | Supabase sign-in, cloud database, private file storage, sync between devices. **The SQL is included and ready**; connecting the app is the Phase 2 work |
| ⏳ Planned – Phase 3 | AI conversion of PDFs, photos and handwriting through a secure Edge Function. **A draft function is included but has not been deployed or tested** |
| ⏳ Planned – Phase 4 | Video conversion (transcripts, frames, order of actions) |
| ⏳ Planned – Phase 5 | More ingredients, equipment and animations, other viewing angles, voice guidance, substitutions, Vietnamese interface and multilingual instructions |

> The demo recipes use **illustrative example quantities and times**, and the app says so.

---

## Files in this ZIP

```
index.html                         ← the whole app (HTML + CSS + JS in one file)
manifest.webmanifest               ← Home Screen app settings
sw.js                              ← offline support for the app shell (never stores recipe data)
icons/                             ← app icons (iPad/iPhone/Android)
schema/recipe.schema.json          ← the standard recipe JSON format
examples/                          ← the two demo recipes as JSON + a sample text recipe to paste
supabase/schema.sql                ← Phase 2 database table + security rules
supabase/storage.sql               ← Phase 2 private file bucket + security rules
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

> Note: on an iPad, recipes saved in Safari and recipes saved in the Home Screen app are kept separately by iOS until cloud sync arrives in Phase 2. Pick one and stick with it, and use Export/Import backup to move recipes between them.

---

## How to use it

- **Home** → *Start cooking* opens your last unfinished recipe (or the noodle-soup demo).
- **Cooking screen**: watch the action, do it in your own kitchen, then **tap the kitchen** (or press **Next**). Use **‹** to go back and **↻** to replay. Tap the small step bars at the top to jump to a step. If a step has a cooking time, tap **Start … timer**.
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

## Phase 2: Supabase setup (when you're ready)

1. Create a **new** Supabase project (keep it separate from Life OS).
2. SQL Editor → run `supabase/schema.sql`, then `supabase/storage.sql`.
3. Authentication → enable Email sign-in. Add your GitHub Pages address under *URL Configuration*.
4. The app then needs its Supabase connection (project URL + **anon public** key — these two are safe to put in the frontend; RLS protects the data). This wiring, plus autosave and sync, is the Phase 2 build.
5. Never put the **service_role** key or any AI API key in `index.html`.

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

**Not yet tested:** real Safari on an iPad or iPhone (please try it on your devices), PDF text extraction (it loads a PDF reader from cdnjs the first time, so it needs internet), and anything in Phase 2–4. Supabase security (stopping users from seeing each other's recipes) is written into the SQL but can only be verified once the project exists.

**Known limits:** browser storage holds about 5–10 MB of recipes (original files are stored separately), the scene is an isometric illustration rather than free 3D rotation or a physics simulation, and only the listed actions are animated. Everything else shows the labelled fallback.

*Built from the Cook3D development specification. The Life OS “How the app was built” PDF and the Life OS source code were not available for this build, so the Life OS approach was followed as the specification describes it.*
