# PlatePulse engineering references

Reviewed on 30 December 2026. This is a reference inventory for development, separate from the [owner research](RESEARCH.md). We implemented the calculations, workflows, brand and procedural 3D scenes in this repository. We did not incorporate code, pretrained agents, prompts, art or third-party models from the suggested hospitality projects.

## Source files inspected

- [OpenKitchen recipe math](https://github.com/clawnify/OpenKitchen/blob/main/src/server/domain/food-cost.ts) uses yield quantities and a cycle check for nested recipes. PlatePulse keeps a single ingredient list per portion. Convert yield losses to the purchased quantity consumed before setting the recipe.
- [Open Pantry unit costing](https://github.com/Open-Pantry-Tech/food-cost-calculator/blob/main/src/foodCost.js) illustrates pack, yield and tax-exclusive inputs. PlatePulse checks that the invoice unit matches the stock unit and calculates received quantities and unit prices from pack size.
- [The ERPNext adapter](https://github.com/efeone/petpooja_integration/blob/develop/petpooja_integration/api/api.py) uses a properties object with order and item fields. PlatePulse reads a restricted subset from a local file. Its parser never authenticates to Petpooja or ERPNext. Test with a redacted merchant export before operational use.

## Repository and licence screen

I checked public repository metadata and the root licence endpoint for each identifier below. The table reports the retrieved text or GitHub identifier. “Unconfirmed” means no applicable licence was confirmed through this check. “Unavailable” means the repository lookup did not succeed at that identifier. These checks do not establish rights to bundled data, product names, dependencies or commercial redistribution. Check the exact version and files before any future reuse.

| Repository | Root licence signal |
| --- | --- |
| [clawnify/OpenKitchen](https://github.com/clawnify/OpenKitchen) | [MIT](https://github.com/clawnify/OpenKitchen/blob/main/LICENSE) |
| [ahmedali5530/restaurant-pos](https://github.com/ahmedali5530/restaurant-pos) | [POSR Source Available License 1.0](https://github.com/ahmedali5530/restaurant-pos/blob/master/LICENSE) |
| [ury-erp/ury](https://github.com/ury-erp/ury) | [AGPL-3.0](https://github.com/ury-erp/ury/blob/version-2/LICENSE) |
| [FreeOpenSourcePOS/FloCafe](https://github.com/FreeOpenSourcePOS/FloCafe) | [MIT](https://github.com/FreeOpenSourcePOS/FloCafe/blob/main/LICENSE) |
| [ishandutta2007/Awesome-Restaurant-Inventory-Management](https://github.com/ishandutta2007/Awesome-Restaurant-Inventory-Management) | [MIT](https://github.com/ishandutta2007/Awesome-Restaurant-Inventory-Management/blob/main/LICENSE) |
| [Open-Pantry-Tech/food-cost-calculator](https://github.com/Open-Pantry-Tech/food-cost-calculator) | [MIT](https://github.com/Open-Pantry-Tech/food-cost-calculator/blob/main/LICENSE) |
| [smm-ahsan/food-cost-calc](https://github.com/smm-ahsan/food-cost-calc) | [MIT](https://github.com/smm-ahsan/food-cost-calc/blob/main/LICENSE) |
| [Sreenivas-Sadhu-Prabhakara/recipe-costing-plate-pricing](https://github.com/Sreenivas-Sadhu-Prabhakara/recipe-costing-plate-pricing) | [MIT](https://github.com/Sreenivas-Sadhu-Prabhakara/recipe-costing-plate-pricing/blob/main/LICENSE) |
| [sajji007/zahi-food-coster](https://github.com/sajji007/zahi-food-coster) | Unconfirmed |
| [manaskahoot/platecost](https://github.com/manaskahoot/platecost) | [MIT heading, see full text](https://github.com/manaskahoot/platecost/blob/main/LICENSE) |
| [PointZer0AI/plateprofitai](https://github.com/PointZer0AI/plateprofitai) | Unconfirmed |
| [bnrmanish777-netizen/MenuMargin](https://github.com/bnrmanish777-netizen/MenuMargin) | Unconfirmed |
| [Elad255/recipe-cost-frontend](https://github.com/Elad255/recipe-cost-frontend) | Unconfirmed |
| [Raktim94/orderrestro](https://github.com/Raktim94/orderrestro) | [AGPL-3.0](https://github.com/Raktim94/orderrestro/blob/master/LICENSE) |
| [motocarevietnam/restaurant-fnb](https://github.com/motocarevietnam/restaurant-fnb) | [AGPL-3.0](https://github.com/motocarevietnam/restaurant-fnb/blob/master/LICENSE) |
| [HashirFarooq0023/Resturant-POS](https://github.com/HashirFarooq0023/Resturant-POS) | Unavailable |
| [Posnic/POS](https://github.com/Posnic/POS) | [AGPL-3.0](https://github.com/Posnic/POS/blob/develop/LICENSE) |
| [asif7774/Kitchen-POS](https://github.com/asif7774/Kitchen-POS) | [MIT](https://github.com/asif7774/Kitchen-POS/blob/master/LICENSE) |
| [Burak085085/Restaurant-POS](https://github.com/Burak085085/Restaurant-POS) | Unconfirmed |
| [Abody-Aho/restaurant-pos](https://github.com/Abody-Aho/restaurant-pos) | [MIT](https://github.com/Abody-Aho/restaurant-pos/blob/main/LICENSE) |
| [sumitFlutter/flutter_billing_app](https://github.com/sumitFlutter/flutter_billing_app) | Unconfirmed |
| [suman1406/waste_manage](https://github.com/suman1406/waste_manage) | [MIT](https://github.com/suman1406/waste_manage/blob/main/LICENSE) |
| [rudra1806/petpooja-revenue-intelligence](https://github.com/rudra1806/petpooja-revenue-intelligence) | Unconfirmed |
| [efeone/petpooja_integration](https://github.com/efeone/petpooja_integration) | [MIT](https://github.com/efeone/petpooja_integration/blob/develop/license.txt) |
| [api-evangelist/petpooja](https://github.com/api-evangelist/petpooja) | Unconfirmed |
| [erfan-mirasadi/MENU-3D](https://github.com/erfan-mirasadi/MENU-3D) | Unconfirmed |
| [Eslamraafat1/New-Restaurant](https://github.com/Eslamraafat1/New-Restaurant) | [MIT](https://github.com/Eslamraafat1/New-Restaurant/blob/master/LICENSE) |
| [nikitazapekin/Restaurant-monitoring-React-and-Three.js-app](https://github.com/nikitazapekin/Restaurant-monitoring-React-and-Three.js-app) | [Model attribution, CC BY 4.0. Application code unconfirmed](https://github.com/nikitazapekin/Restaurant-monitoring-React-and-Three.js-app/blob/main/license.txt) |
| [AsadRiaz045/restaurant-customer-support-ai-agent](https://github.com/AsadRiaz045/restaurant-customer-support-ai-agent) | Unconfirmed |
| [shashanksrajak/chatbot-agent-food-ordering](https://github.com/shashanksrajak/chatbot-agent-food-ordering) | [MIT](https://github.com/shashanksrajak/chatbot-agent-food-ordering/blob/main/LICENSE) |
| [avinash7055/Restaurant-Management-AI-Agent](https://github.com/avinash7055/Restaurant-Management-AI-Agent) | Unconfirmed |
| [SyedSarimAbbas/Ai-Restaurant-Chatbot](https://github.com/SyedSarimAbbas/Ai-Restaurant-Chatbot) | Unconfirmed |
| [arturayupov/PlateAI](https://github.com/arturayupov/PlateAI) | [MIT](https://github.com/arturayupov/PlateAI/blob/main/LICENSE) |
| [Abhisheknakka/AI-Restaurent-Chat-bot](https://github.com/Abhisheknakka/AI-Restaurent-Chat-bot) | Unconfirmed |
| [tastyigniter/TastyIgniter](https://github.com/tastyigniter/TastyIgniter) | [MIT](https://github.com/tastyigniter/TastyIgniter/blob/4.x/LICENSE.md) |
| [odoo/odoo](https://github.com/odoo/odoo) | [LGPL v3 with notices for other components](https://github.com/odoo/odoo/blob/20.0/LICENSE) |
| [NexoPOS/NexoPOS](https://github.com/NexoPOS/NexoPOS) | Unavailable |
