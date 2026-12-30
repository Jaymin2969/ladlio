<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/ladlio-light.svg">
  <img src="docs/brand/ladlio.svg" alt="Ladlio" width="205">
</picture>

# A restaurant profit doctor for independent operators

[Open the workspace](https://jaymin2969.github.io/ladlio/) · [Read the research](RESEARCH.md) · [Get the logo files](docs/brand)

What did we keep after a busy shift? Which dishes made money? How much rice should we buy tomorrow? Ladlio connects the figures behind those decisions in a free, single-browser workspace.

## Try a service

1. Explore Curry Leaf Kitchen, a fictional restaurant with 42 days of sample data. Open **Profit doctor** to investigate a short payment, ask about sales or change a price in the simulator. Refreshing clears demo edits.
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

## Data and limits

The static site needs no application server, subscription, external AI, login or developer laptop. It does not send restaurant records to a backend. One restaurant is stored in browser local storage. Anyone with access to the profile, or scripts on the same web origin, may be able to read it. Use aliases and avoid sensitive information. Use a dedicated web origin and access controls for sensitive deployments. Keep backups private. Clearing site storage or using private browsing can erase the data.

This version supports one operator at a time. It has no live multi-device sync, automatic POS, delivery or bank connection, card processing, payroll, tax filing or accounting certification. Verify estimates against primary records. The [research brief](RESEARCH.md) documents the operator reports, uncertainties and proposed field tests. The name has had a preliminary web check only.

## Build and test

Use Node 24, npm, Python 3 for the example static server and an installed Chrome for browser checks.

```sh
npm ci
npm test
npm run build
python3 -m http.server 48792 -b 127.0.0.1 -d docs
```

In a second terminal, use `node tests/browser.js` for service workflows and `node tests/inspect.js` for screenshots and automated accessibility checks. Both accept a public base URL as an optional first argument. They use new isolated browser contexts with synthetic inputs. Screenshots go to `test-results` unless `OUT` is set.

Source lives in `src` and `public`. The build writes the self-contained GitHub Pages site to `docs`, including local fonts, icons, the CSV parser, [third-party notices](docs/NOTICES.txt), and the light and dark SVG and PNG identity files. Publish the generated folder with the source on the main branch.
