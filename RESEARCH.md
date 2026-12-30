# PlatePulse · Research behind the restaurant workspace

Desk review, December 2026. This is secondary research across six continents, not interviews conducted by PlatePulse. The starting customer is an owner-operator who closes one restaurant after service. Examples and workflow choices are design hypotheses.

## Where an owner loses the thread

The manager who orders ingredients, the person closing the till and the person checking a delivery payment often have different numbers. Start with one recorded sale. Keep its recipe cost, discounts, staff time, waste, purchase receipts and payment checks traceable. A busy shift alone says little about what remained.

### [US · National Restaurant Association, October 2025](https://restaurant.org/research-and-media/research/restaurant-economic-insights/analysis-commentary/elevated-labor-costs-had-a-significant-impact-on-restaurant-profitability-in-2024/)

Foodservice payroll is a significant share of sales, with different distributions among profitable and loss-making operators.

**Design decision** — Show actual staff cost beside sales. Separate scheduled hours from worked shifts. Do not impose one labour target.

### [Canada · Restaurants Canada, October 2026](https://www.restaurantscanada.org/67-of-restaurant-operators-report-declining-profitability-despite-stronger-than-expected-sales/)

In its quarterly survey, 67% of respondents reported a year-on-year profitability decline, even with resilient sales.

**Design decision** — Display separate sales and estimated operating profit trends and a cost bridge.

### [Brazil · Abrasel, 2025](https://sp.abrasel.com.br/noticias/noticias/micro-e-pequenas-empresas-enfrentam-maiores-dificuldades-no-setor-de-alimentacao-fora-do-lar/)

The association reports debt pressure and limited ability to raise prices for small businesses.

**Design decision** — Calculate the contribution of each dish and test a price change before editing the menu. Keep purchases distinct from usage.

### [UK · The Morning Advertiser, October 2025](https://www.morningadvertiser.co.uk/Article/2025/10/13/top-pub-chefs-share-secrets-to-food-profit-success/)

Pub chefs describe checking the cost sheet against actual supplier prices and reviewing dish popularity.

**Design decision** — Let receipts update recipe costs, retain old sale costs, and show sales volume next to contribution.

### [India · The News Minute, August 2026](https://www.thenewsminute.com/karnataka/when-discounts-cost-dearly-why-bengaluru-restaurants-are-upset-with-swiggy-zomato)

Bengaluru operators describe commissions, ad costs and disputed promotions as separate pressures.

**Design decision** — Capture restaurant-funded discounts separately from fees. Compare the expected and received payment before calling a discrepancy a loss.

### [Singapore · CNA Insider, September 2026](https://www.channelnewsasia.com/cna-insider/insider/two-dollar-nasi-lemak-rent-10000-yishun-hawker-family-6411106)

A family selling low-priced nasi lemak struggled to know if sales covered rent and other costs.

**Design decision** — Separate contribution per dish from whole-restaurant results. Prompt for omitted costs.

### [Australia · ABC News, June 2026](https://www.abc.net.au/news/2026-06-02/cost-of-running-a-restaurant-or-cafe-is-on-the-rise/106734446)

Owners describe simultaneous changes in power, freight, food and wages.

**Design decision** — Log utilities and other overhead separately from ingredient receipts and shifts.

### [South Africa · Zoutnet, January 2023](https://www.zoutnet.co.za/articles/newsflash/57239/2023-01-20/restaurant-and-pub-owners-feel-devastating-effects-of-load-shedding)

Owners interviewed about outages faced additional generator expenses to keep trading.

**Design decision** — Allow a named operating expense even if it falls outside standard cost categories. This is historical context, not a current prevalence estimate.

### [International · World Resources Institute, February 2019](https://www.wri.org/insights/how-restaurants-can-cut-food-waste-valentines-day-and-every-day)

A study across 114 restaurants in 12 countries described measurement and lower waste as useful interventions.

**Design decision** — Record ingredient quantity and reason, deduct wasted stock once and use demand history to plan batches. No promised savings.

### [UK · The Caterer, 2023](https://www.thecaterer.com/news/one-no-show-costs-89-pounds-barclays)

Barclaycard polling and the Muse restaurant example highlight lost covers and last-minute cancellations.

**Design decision** — Track reservations, guest counts and no-shows without assuming a booking became revenue.

### [Reddit · Small restaurant operator, 2025](https://www.reddit.com/r/restaurantowners/comments/1ihp0nn)

A self-described 51-seat operator described a gap between the cost of inventory tools and the need for clearer answers.

**Design decision** — Make all features available without an account or subscription. Keep data portable.

### [Reddit · Slow weekday discussion, 2025](https://www.reddit.com/r/restaurantowners/comments/1l8xs3w)

An operator considered closing on a quiet day. Responses describe the trade-off between labour, sales and scheduling.

**Design decision** — Forecast demand from logged days and show the basis. Do not suggest closing based on one weak day.

### [Reddit · Owner recipe spreadsheet, 2025](https://www.reddit.com/r/restaurantowners/comments/1k7dh60/food_cost_software/)

An owner described looking up ingredient prices across several levels of a spreadsheet. PlatePulse starts with single-level portion recipes and explicit ingredient units. Nested preparations and yield conversion need field testing.

## Alternatives a restaurant can already use

[MarginEdge](https://www.marginedge.com/food-cost) covers food costs and reporting. [Petpooja](https://www.petpooja.com/poss/restaurant-inventory-management-software) covers recipes, suppliers and stock across outlets. Those pages describe capabilities, not independent results. The practical reason to try PlatePulse is a small, local workspace without a migration or paid account. It cannot replace full POS, accounting, or multi-outlet systems.

## Field questions before expanding

1. Sit with an owner during close. Can they find yesterday’s highest cost without entering the same purchase twice? Measure time to reconcile and count missing entries.
2. Pick a dish with volatile inputs. Compare the recipe and portion yield with an actual production batch. Test whether packaging and seller-funded offers are counted once.
3. Compare one full delivery settlement to an exported order list. Mark taxes, reversals and timing differences with the seller before treating a gap as an error.
4. Compare the suggested prep count with sales on held-out days. Track shortages alongside waste to avoid optimizing one at the expense of the other.
5. Ask a manager to reopen an exported backup on a second browser before trusting daily records to it.

## Limits

These sources use different definitions, currencies, years and sample frames. They should not be pooled into one percentage. Operator posts are self-reports. No owner was contacted, no restaurant ledger was provided, and no savings or predictive accuracy have been verified in production. Next validate regional import formats, shift rules, tax treatment, permissions, backup practices and multi-user needs with consenting restaurants.
