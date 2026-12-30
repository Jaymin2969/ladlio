<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/kesarbell-light.svg">
  <img src="docs/brand/kesarbell.svg" alt="KesarBell" width="205">
</picture>

# KesarBell · AI Restaurant Profit Doctor

[Open the workspace](https://jaymin2969.github.io/ladlio/) · [Read the research](RESEARCH.md) · [Get the logo files](docs/brand)

What did we keep after a busy shift? Which dishes made money? How much rice should we buy tomorrow? KesarBell connects the figures behind those decisions in a free, single-browser workspace.

## Owner tools

Open the dish check in English, Gujarati or Hindi. For a quick test, change one amount and open **See the calculation**. The sample uses a price of ₹300 less a seller discount of ₹30. Commission at 25% of ₹270 is ₹67.50. At an illustrative 18% on the commission, the tax input adds ₹12.15. Subtract ₹100 of ingredients and ₹15 packaging to get ₹75.35 contribution. This excludes labour, rent and other overhead. Set your own actual amounts and tax treatment. The direct comparison assumes no platform, payment or packaging costs and the same food and discount.

- **Daily close** checks counted cash against opening cash, cash sales, debt collections, cash spent and withdrawals. It compares UPI collections with UPI sales, and total tender sales with an independent bill figure. Enter delivery separately from other tenders. Check timing differences before investigating a gap. Blank amounts remain unchecked. The explicit zero-fill button is only for confirmed zeroes. Saved closes are controls and never post sales twice. Operating estimates come from the separate sales and cost records.
- **Bills due** shows scheduled cash in and out including overdue entries and the next seven calendar dates. Record new customer credit as a future receipt if you expect a repayment. Update the available balance manually after settlement. Bills do not create accounting expenses.
- **History** shows missing days, saved price scenarios, prior close figures, changes and cancellation reasons. It is a local record, editable by anyone with access to storage. Voids retain a staff alias and reason. The backup includes earlier versions.
- **More** opens backup, restore and the English operations tools. **Weekly review** compares the last seven days of recorded sales, channel contribution, prices and stock. The five-check score needs data for every check plus seven sales days. It is an internal checklist. Payroll add-ons only affect prime cost. The slow-month test holds variable cost share constant.
- **3D studio** displays a schematic table for each open ticket, a layered illustrative bowl with current recipe figures, and a chef with supported local questions. Drag to rotate. No scene claims to depict a specific restaurant or recipe. On a device without WebGL 2 use the text and ticket controls. The chef supports installed local voices and an optional neural voice.

## [Ask the 3D chef](https://jaymin2969.github.io/ladlio/#chef)

Tap the chef hat, check the restaurant name and choose English, हिन्दी or ગુજરાતી. **Sample data** means you are looking at the fictional kitchen. To use your own figures, open your saved restaurant or start one and enter records or restore your backup in this browser. There is no cross-device account.

- Ask “What is the revenue of today?” to see recorded net sales after discounts, with a breakdown by dish. Follow up with “And seven days?” for daily amounts including today. A hatched row means no entry. A recorded zero is shown as zero. If there are no item sales in the entire period, the chef can use labelled daily closes instead. It never adds both sources together.
- Ask “Which dish sold most today?”, then “उसका मार्जिन कितना है?” or “એનું માર્જિન કેટલું છે?” The chef remembers the selected item, date range and relevant channel within the open chat. Use **Clear chat** to start over. Leaving clears the conversation.
- Questions can cover sales, estimated profit, shift costs, waste, bookings, stock, tomorrow’s prep, receipts, channel fees, cash, UPI, bills and saved dish checks. Try “આજે રોકડમાં કેટલો તફાવત છે?” or “आज कितनी बिक्री हुई?” Use **Check the numbers** to inspect the inputs. Missing dates and cost records affect estimates.
- Language matching, date parsing, supported follow-ups and arithmetic run locally. Names work best as entered. The chef is a read-only restaurant assistant with a limited set of calculations. It can misunderstand speech or a filter. Check the dates, dish and channel before relying on a figure. Ask one question at a time. The default period for financial questions is the selected period or the last seven days. Weeks start on Monday. ISO date ranges can span up to 90 days. Payout checks use reconciled sales only. Daily closes provide a separate sales fallback when there are no item sales for that period.
- Tap the microphone for one question. The chef prefers available on-device recognition. [Browser speech recognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) may require internet access and may send audio to the browser provider. KesarBell asks before using that fallback. Type to keep the question local. KesarBell saves no audio or chat transcript.
- For a short conversation, select your preferred voice, choose **Hands-free**, then confirm **Start talking**. After a reply, the chef waits half a second and listens for the next question. Some browsers require another tap. **My turn** interrupts a spoken answer. Say “repeat”, “फिर से बताओ” or “ફરી કહો” to hear it again. Say “stop”, “रुक जाओ” or “બસ” when listening, or tap **End chat** any time. Hands-free mode stops on silence, an error, a tab change, a language change, five questions or two minutes. **Clear chat** also erases the visible conversation.
- Speech recognition waits briefly for final corrections. If the browser returns only a draft, check the words before tapping Send. Short spoken summaries use the same figures as the detailed reply. Incomplete costs can make estimated profit misleading.
- On a phone, use the expand button to enlarge the chef. Drag the portrait or use **Rotate chef** to turn it. The [3D chef](assets/) briefly looks toward a tap or pointer while idle, faces you when listening, and moves her lips and hands while speaking. Gaze uses screen coordinates and never needs a camera. Reduced motion keeps the pose still until you rotate it. Without WebGL 2 a still portrait replaces the live model.
- **Charvi** and **Satvik** use a local lip-sync model timed to the generated audio. It estimates mouth shapes, with accuracy varying by sound and language. Device voices use approximate text timing and any available word events. If only the lip model is unavailable, speech can continue with approximate animation.
- Spoken questions trigger a spoken reply if a suitable local device voice is available. Use **Listen** for typed replies. Choose **Satvik** or **Charvi** for the optional [Mithi Tiny voice pack](docs/voice/) of about 14 MB shared between the two voices, or **Text only** to silence automatic replies. The optional pack requires HTTPS or localhost and a compatible browser. It can be cached after first use. Names and numerals may sound imperfect. The standalone HTML includes the text assistant and device speech controls.

## [Table service](https://jaymin2969.github.io/ladlio/#tables)

Open **More → Table service** or **Start table service** from the chef’s welcome screen. Staff manage menu items and tickets in English. Guest controls and voice commands support English, हिन्दी and ગુજરાતી.

1. **Check the menu.** Use **Manage menu** to set each dish’s price, public description, linked ingredients and availability. Hidden dishes stay out of the shared menu. Check ingredient names and notes before sharing. Recipe records may omit ingredients and cross-contact information. Staff must confirm allergies and special requests.
2. **Pick a table.** For a supervised handoff, choose **Use this tablet** and set a temporary staff PIN. Return via **Staff** after the guest confirms. This guard works only in this tab, including after reload. Anyone able to open a new tab or change site storage can bypass it. Keep control of the staff device. For unsupervised guests, use their own phones.
3. **Take a voice order.** Tap the mic for one turn or enable **Hands-free** for up to five turns. Try “Two paneer tikka and one masala chai”, “Remove one paneer tikka”, “What’s in the chai?”, “Review order”, then “Confirm order”. The numbered menu also understands “two of item 2”. Review and confirmation are separate. Changing the order cancels the prior review. Text and touch work without speech support. Spoken guest replies depend on installed local voices. Browser microphone services may process speech remotely.
4. **Use a guest phone.** Choose **Make a table QR** from the hosted site. The URL fragment carries a compressed copy of the public menu, table number and a one-order identifier. It excludes the sales ledger, costs, recipes’ quantities and employee records. Treat the link as shareable. Anyone who receives it can read the public menu even after revocation. Links for large menus may need to be copied instead of scanned.
5. **Receive the order.** On the same staff browser, select **Scan order photo** and photograph the QR on the guest’s screen, or paste the guest code. Verify the guest, table, items and subtotal before **Send to kitchen**. The staff device checks current menu data and rejects used, revoked, changed or expired invitations. Links last six hours. A guest’s phone cannot automatically send to or check the status of the kitchen. Demo invitations disappear when the demo reloads.
6. **Settle once.** Open **Kitchen tickets**, mark the order ready or served, and record payment after collecting it. Open tickets are excluded from revenue. There is no online payment, account login or cloud synchronization. A QR and staff review bridge the two devices.

Guest orders allow up to 20 distinct dishes and 12 portions per dish. The tablet and phone use the same queue. A phone handoff requires a modern browser supporting compression streams. QR generation uses [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) and local photo decoding uses [jsQR](https://github.com/cozmo/jsQR). Both are bundled in the site.

## Try a service

1. Explore Curry Leaf Kitchen, a fictional restaurant with 42 days of sample data. Choose **More → Operations → Profit doctor** to investigate a short payment, ask about sales or change a price in the simulator. Refreshing clears demo edits.
2. Select **Start my restaurant**, enter a name and choose one of 13 currencies. The sample uses Indian rupees. Switching the currency label never converts prior amounts.
3. Enter opening quantities, costs and reorder minimums in **Inventory**. Record incoming deliveries under **Purchases**. Use one consistent unit per ingredient. Use **Menu costing** to define the portion recipe and packaging cost or enter a flat cost.
4. Add a reservation and plan shifts. In **Kitchen tickets**, open a table or takeaway order, select dishes, mark the ticket ready, then record payment after collecting it. Voiding an order restores a linked reservation. Log any discarded food separately. The kitchen queue is local to the device.
5. Alternatively use **Sales** to log grouped portions or import a CSV. Avoid counting settled tickets again. The importer provides a sample and checks dates, dish names and unique line references. Review before saving. Files must be under 6 MB with up to 1,500 CSV rows per import.
6. Log waste and allocated overhead, mark staff shifts as worked, and compare delivery receipts against expected payments. Pick **Today** in **Day close**. Check open tickets, then export the daily report or print to PDF. This review does not lock the ledger.
7. Download a JSON backup from **Settings** after service. To move devices, restore the backup on the new device. A restore replaces the saved restaurant after confirmation.

## What the numbers mean

- Net sales are gross sales less seller-funded discounts. Enter amounts excluding taxes and tips.
- Dish contribution deducts ingredient cost, packaging and channel fees from net sales. Estimated operating profit also deducts recorded waste, worked labour and overhead. Apportion recurring costs across days if daily results matter.
- A ticket freezes its price and recipe when opened. On settlement, inventory and sales update once, dated on the payment day. Entered and imported sales use costs at entry, even when backdated. Changing the dish in a prior sale applies the current recipe. Historical sales retain their snapshots when suppliers change prices.
- Stock equals opening quantity plus receipts less sold recipe quantities and waste. Receiving inventory changes the latest unit cost without expensing the purchase again. Count actual inventory before ordering. Current stock and open tickets are independent of the historical report filter.
- Expected payout is gross less seller discounts and fees. Compare it with the received amount on each recorded sale. Blank receipts stay unchecked. A gap needs review against the statement, including timing, taxes and refunds.
- Profit doctor matches English questions to supported calculations using weighted word similarity. Its cost checks use explicit rules. A local nearest-neighbour model forecasts portions per dish using seven similar days from the last 90, weighting weekday and recency. It needs seven distinct sales dates. Unrecorded dates are excluded from forecasting and treated as zero activity in reports. Review events, bookings and closures before ordering. No forecast accuracy or savings are guaranteed.

## Imports and counting

**Purchases → Invoice CSV** includes a sample. Use a unique line reference, supplier, receipt date, ingredient name and stock unit. Billed and received quantities refer to packs. A pack contains the specified number of stock units. Unit price rounds to two decimals. Select a larger stock unit if this loses precision. Only positive quantities are supported. Short deliveries flag a possible credit. Review the credit with the supplier before marking it resolved. Count inventory from opening through all posted movements. A check records the difference without silently adjusting the ledger.

**Sales → Import CSV** also accepts a completed Petpooja-style JSON invoice or array of such invoices. [Example](examples/invoice.json) uses a menu dish in the sample workspace. Provide orderID, created_on, order_type, discount_total, and OrderItem entries with name, quantity, price and optional total. Prices and totals must be before tax and seller discounts. Staff must review each order, discounts, fees and receipts before using the result. Tokens and customer fields are not required. Do not include them. The parser allocates the order discount across lines, ignores additional charges and starts fees at zero. No live POS connection is implied. [Reference review](REFERENCES.md).

## KesarBell identity

The mark combines three saffron petals with a restaurant service bell. Use the [charcoal wordmark](docs/brand/kesarbell.svg) on light backgrounds and the [ivory wordmark](docs/brand/kesarbell-light.svg) on dark ones. The [brand directory](docs/brand) includes matching transparent PNGs, standalone symbols, an app icon and the link preview. Run `npm run build` to regenerate them.

## Data and limits

KesarBell keeps the original site address, local data keys and QR format. Existing restaurants, language settings, backups and table sessions continue to work. The brand has not been formally cleared for commercial trademark use.

The static site needs no application server, subscription, external AI, login or developer laptop. It does not send restaurant records to a backend. One restaurant is stored in browser local storage. Anyone with access to the profile, or scripts on the same web origin, may be able to read it. Use aliases and avoid sensitive information. Use a dedicated web origin and access controls for sensitive deployments. Keep backups private. Clearing site storage or using private browsing can erase the data.

This version supports one operator at a time. It has no live multi-device sync, automatic POS, delivery or bank connection, card processing, payroll, tax filing or accounting certification. Verify estimates against primary records. The [research brief](RESEARCH.md) documents the operator reports, uncertainties and proposed field tests. The core owner screens have translated labels. The advanced operations tools and assistant use English. The translations still need native-speaker review.

## Build and test

Use Node 24, npm, Python 3 for the example static server and an installed Chrome for browser checks.

```sh
npm ci
npm test
npm run build
python3 -m http.server 48792 -b 127.0.0.1 -d docs
```

Run `node tests/table-browser.js` to check owner revenue, a simulated hands-free order, two isolated browser sessions and the full menu and order QR round trip. In a second terminal, use `node tests/browser.js` for service workflows and `node tests/inspect.js` for screenshots and automated accessibility checks. Run `node tests/owner.js` for mobile owner tools, the 3D view, translated forms, accessibility, standalone file and offline restart. Run `node tests/chef-browser.js` for trilingual queries, simulated microphone events, hands-free interruption and cancellation, real streaming synthesis, audio scheduling, offline replay and a no-WebGL device. All accept a public base URL as an optional first argument. They use new isolated browser contexts with synthetic inputs. Screenshots go to `test-results` unless `OUT` is set.

Open [the site](https://jaymin2969.github.io/ladlio/) online once and allow the service worker to install for offline reopening. The basic page embeds the styles, scripts, fonts and menu stills. Serve the adjacent `motion/` directory for all animations. To build a self-contained file with every movie, run `KESARBELL_PORTABLE=../KesarBell.html npm run build`. Browser storage for a local file can vary. Transfer records with JSON and keep a separate backup. The optional service worker runs only when served over localhost or HTTPS.

Application source lives in `src` and `public`. The optional worker and its versioned assets are served directly from `docs/voice`. The build writes the self-contained GitHub Pages site to `docs`, including local fonts, icons, the CSV parser, [third-party notices](docs/NOTICES.txt), and the light and dark SVG and PNG identity files. Publish the generated folder with the source on the main branch.

### Illustrated menu

Choose **Explore sample menu** on the Dish check page or open `#menu` directly. This preview uses sample data and never sends a ticket. Swipe across the dishes or use the arrow buttons, tap Ingredients, or add a dish to the order. Choose **Watch the chef** to play the selected dish’s story, scroll through it or use the arrow keys. Paneer butter masala has four chapters. Each of the other six sample dishes has a preparation and serving chapter. The final checkmark returns to the dish. The owner can use **Preview cooking story** in Dish check.

Type or say “Show me masala chai”, “मसाला चाय दिखाओ” or “મસાલા ચા બતાવો” in the waiter. A preview stops hands-free listening and leaves the cart unchanged. For dishes without a matching film the waiter gives the restaurant’s dish information instead. A failed download leaves the steps available with a Retry button. Reduced motion starts the animations paused.

QR and tablet menus use [original miniature-chef films](tools/brigade/) for seven dishes. Other available dishes use a covered platter without guessing the recipe. The dish name, availability, price and ingredient answers always come from the public menu data. The gallery excludes sold-out dishes. The owner's preview follows the selected dish. Movies are silent, use no camera and need no generation service. The standard site loads clips on demand and retains stills when offline. The sample paneer film is embedded.

Run `mkdir -p test-results`, then `OUT=test-results node tests/motion-browser.js http://127.0.0.1:49763/` to verify decoded motion, chapter playback, pause and reduced motion in mobile Chrome and WebKit. Use the same command with `tests/story-browser.js` for owner previews, guest language changes, preview commands and recovery after a failed download.

Run `node tests/showcase-browser.js http://127.0.0.1:49763/` against the built site with OUT set to a writable screenshot directory. The test uses Chrome and Playwright WebKit.

## Cooking stories from your own photos

1. Open **Dish check → Manage dishes & photos → Add dish**. You can also edit a dish in Menu costing. Use a saved restaurant for lasting changes. The sample workspace resets on refresh.
2. Enter the name and price. Link inventory ingredients with quantities, or add comma-separated public ingredient names. Only inventory quantities contribute to ingredient costs.
3. Choose a centred photo up to 20 MB. The browser converts it to a smaller JPEG, so the original file and its metadata stay off the website. JPEG, PNG and WebP work in modern browsers. HEIC requires browser support.
4. Review the miniature chef. Automatic uses the dish name and ingredient keywords to choose stir, brush, pour or finish. For unfamiliar recipes choose the action yourself. Save the dish. An uploaded photo takes priority over any matching sample illustration.
5. In Dish check select the saved dish to preview it. In Table service use guest mode on the restaurant tablet for the best photo quality. Guests can watch, pause, step through the story and add the dish to their order.

This feature combines the real photo with pre-rendered miniature chef movements. It does not reconstruct unseen ingredients or actual kitchen footage. Ingredient names come from the restaurant. Always verify allergy questions with staff.

Photos count toward browser storage. Backup files contain saved photos. Use only images you are allowed to share. Hidden dishes stay out of the public menu. The photo link carries compressed copies in its URL fragment and may be too long for some messaging apps. QR codes and links have size limits. The sharing screen reports thumbnail coverage and whether the QR omits photos. Share the link or use the tablet when a QR lacks images. Anyone with a copied link may retain its contents.

Run `OUT=test-results node tests/photo-browser.js http://127.0.0.1:49765/` with a local server serving docs, Chrome and Playwright WebKit. The test uses an isolated browser profile, a crop of the project's sample food image and a temporary restaurant. It does not send an order.

## Cooking motion and optional video generation

The normal preview works on the device without an account. Ingredient names influence the pieces in the pan and the garnish. The liquid level, ripples, bubbles and browning are animated locally. The illustrated pan and tea glass use sample cookware. They can show colours or contents that differ from the recipe. Check ingredient questions with staff.

For a model-generated alternative, edit a photo dish and expand **AI cooking video**.

1. Name the dish, enter its ingredients, choose the action and download the notebook. It includes five JPEG keyframes, the name and ingredient names, with no pricing or inventory quantities. Save the dish before leaving. Keep the notebook private.
2. Review the [LTX-Video 0.9.5 model terms](https://huggingface.co/Lightricks/LTX-Video-0.9.5). Open the notebook in a CUDA environment with PyTorch and at least 30 GB of free disk. In Colab choose a GPU runtime. A hosted notebook shares the embedded data with the provider. [Free Colab capacity varies](https://research.google.com/colaboratory/faq.html). No service is contacted when you download the notebook.
3. Run the cells in order. The experimental workflow uses five image conditions over 65 frames at 16 fps. Generation may exceed free runtime memory. Check the MP4 for invented ingredients, utensils, hands and changes to the food. The notebook can also run in a compatible local Jupyter environment. GitHub Pages does not run the model.
4. Return to the same dish and choose a browser-playable MP4 (2–8 seconds, up to 16 MB). Review the clip before choosing **Use on this device**. Use a silent file. This approval applies immediately, separately from saving the menu form. The clip replaces preparation only. The original photo and tray animation finish the story.
5. Clips are stored in IndexedDB in the same browser profile, outside backups and table links. Use **Remove approved clip** before changing a recipe to release its storage. Editing the photo, name, ingredients or motion changes the lookup key. A new phone uses the local animation. Browser storage limits or clearing site data can erase clips.

Test with `OUT=test-results node tests/reel-browser.js http://127.0.0.1:49765/`. It verifies keyframe export, Python parsing, local video controls, approval, playback and removal using an existing sample MP4. It does not run model inference.
