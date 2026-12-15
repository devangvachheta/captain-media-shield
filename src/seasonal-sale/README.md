# Seasonal Sale System (`seasonal-sale`)

All seasonal/upcoming promotional UI and scheduling for this plugin lives in two isolated folders:
- **PHP (backend, WP notices, submenu badge, schedule config)**: `includes/admin/seasonal-sale/`
  - `campaigns.php` — Single source of truth for scheduled sale dates, coupon codes, and copy.
  - `class-capms-seasonal-sale.php` — WP admin notice, dismissal AJAX, menu badge, and JS payload.
- **React (in-app dashboard promos)**: `src/seasonal-sale/`
  - `sale_utils.js` — Reads `capms_data.active_sale` and handles dismissal persistence.
  - `sale_promo.jsx` — Exports `SaleDashboardBanner`, `SaleCreateCard`, `SaleUpgradeStrip`.
  - `sale_promo.scss` — Light/dark mode styles for all themes (`green-monday`, `new-year`).

## Next-Version Release Checklist (Cleanup Expired Sales)
Before tagging or shipping a new plugin version:
1. Open `includes/admin/seasonal-sale/campaigns.php` and check `end_date` on each entry.
2. Delete any campaign whose `end_date` has already passed so dead promotional code never lingers in the plugin.
3. If no upcoming campaigns remain:
   - Delete `includes/admin/seasonal-sale/` and `src/seasonal-sale/`
   - Search the codebase for `[SEASONAL SALE]` and remove the integration lines in:
     - `includes/class-capms-plugin-load.php`
     - `includes/admin/class-capms-menu.php`
     - `src/components/upgrade_pro_card/upgrade_pro_card.jsx`
     - `src/services/dashboard/dashboardContent.jsx`
     - `src/page/create_page/create_page.jsx`
     - `src/page/upgrade/upgrade.jsx`
   - Run `npm run build`.

## How to Add a Future Sale
1. Add a new campaign entry in `includes/admin/seasonal-sale/campaigns.php` (set `start_date`, `end_date`, `coupon_code`, `theme`).
2. To QA locally before `start_date`, append `?capms_preview_sale=<sale-id>` to any WP Admin URL (or temporarily set `TEST_FORCE_SALE_ID` in `class-capms-seasonal-sale.php` and reset to `''` before release).

## Porting to the Other 6 Captain Plugins
1. Copy `includes/admin/seasonal-sale/` and `src/seasonal-sale/` into the target plugin.
2. In `class-capms-seasonal-sale.php`, rename `Capms_Seasonal_Sale` and update `get_plugin_config()` (`prefix`, `plugin_slug`, `plugin_name`, `pro_url`, `white_label_option`, `pro_class`, `pro_filter`, `version`) and the WP AJAX action name if desired.
3. In `src/seasonal-sale/sale_utils.js`, update `capms_data` in `getGlobalData()` and the localStorage prefix/AJAX action name.
4. Wire the `[SEASONAL SALE]` hooks in the target plugin's loader, menu, sidebar card, dashboard, create page, and upgrade page, then run `npm run build`.
