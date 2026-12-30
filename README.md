<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/platepulse-light.svg">
  <img src="docs/brand/platepulse.svg" alt="PlatePulse" width="205">
</picture>

# PlatePulse · AI Restaurant Profit Doctor

[Open the workspace](https://jaymin2969.github.io/ladlio/) · [Read the research](RESEARCH.md) · [Get the logo files](docs/brand)

What did we keep after a busy shift? Which dishes made money? How much rice should we buy tomorrow? PlatePulse connects the figures behind those decisions in a free, single-browser workspace.

## Owner tools

Open the dish check in English, Gujarati or Hindi. For a quick test, change one amount and open **See the calculation**. The sample uses a price of ₹300 less a seller discount of ₹30. Commission at 25% of ₹270 is ₹67.50. At an illustrative 18% on the commission, the tax input adds ₹12.15. Subtract ₹100 of ingredients and ₹15 packaging to get ₹75.35 contribution. This excludes labour, rent and other overhead. Set your own actual amounts and tax treatment. The direct comparison assumes no platform, payment or packaging costs and the same food and discount.

- **Daily close** checks counted cash against opening cash, cash sales, debt collections, cash spent and withdrawals. It compares UPI collections with UPI sales, and total tender sales with an independent bill figure. Enter delivery separately from other tenders. Check timing differences before investigating a gap. Blank amounts remain unchecked. The explicit zero-fill button is only for confirmed zeroes. Saved closes are controls and never post sales twice. Operating estimates come from the separate sales and cost records.
- **Bills due** shows scheduled cash in and out including overdue entries and the next seven calendar dates. Record new customer credit as a future receipt if you expect a repayment. Update the available balance manually after settlement. Bills do not create accounting expenses.
- **History** shows missing days, saved price scenarios, prior close figures, changes and cancellation reasons. It is a local record, editable by anyone with access to storage. Voids retain a staff alias and reason. The backup includes earlier versions.
- **More** opens backup, restore and the English operations tools. **Weekly review** compares the last seven days of recorded sales, channel contribution, prices and stock. The five-check score needs data for every check plus seven sales days. It is an internal checklist. Payroll add-ons only affect prime cost. The slow-month test holds variable cost share constant.
- **3D studio** displays a schematic table for each open ticket, a layered illustrative bowl with current recipe figures, and a chef with supported local questions. Drag to rotate. No scene claims to depict a specific restaurant or recipe. On a device without WebGL 2 use the text and ticket controls. Speech uses installed local voices only.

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

## Data and limits

The public name is PlatePulse. The original Ladlio URL and browser storage key remain in place for continuity. An unrelated [restaurant feedback product](https://khecharisoft.com/platepulse-home.html) uses the same name. Obtain appropriate name clearance before a commercial launch.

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

In a second terminal, use `node tests/browser.js` for service workflows and `node tests/inspect.js` for screenshots and automated accessibility checks. Run `node tests/owner.js` for mobile owner tools, the 3D view, translated forms, accessibility, standalone file and offline restart. All accept a public base URL as an optional first argument. They use new isolated browser contexts with synthetic inputs. Screenshots go to `test-results` unless `OUT` is set.

Open [the site](https://jaymin2969.github.io/ladlio/) online once and allow the service worker to install for offline reopening. The downloadable `docs/index.html` is also a complete standalone copy with embedded styles, scripts, fonts and artwork. Browser storage for a local file can vary. Transfer records with JSON and keep a separate backup. The optional service worker runs only when served over localhost or HTTPS.

Source lives in `src` and `public`. The build writes the self-contained GitHub Pages site to `docs`, including local fonts, icons, the CSV parser, [third-party notices](docs/NOTICES.txt), and the light and dark SVG and PNG identity files. Publish the generated folder with the source on the main branch.
