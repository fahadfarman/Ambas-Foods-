# Developer Documentation

## Architecture

The theme keeps the V3 namespace for backwards compatibility, while V4 improves templates and front-end systems.

Important files:

- `inc/helpers.php` — product cards, category carousel, product/category helpers.
- `template-parts/header/site-header.php` — premium header, Ajax search, category nav, drawers.
- `front-page.php` / `home.php` — reference-matched homepage.
- `woocommerce/archive-product.php` — shop/category layout and filters.
- `woocommerce/single-product.php` — product page layout.
- `assets/css/theme.css` — full theme CSS plus V4 overrides.
- `assets/js/theme.js` — search, drawers, quick view, carousel, quantity selector and WooCommerce AJAX feedback.

## Security

AJAX endpoints use nonces. Output is escaped or sanitized using WordPress/WooCommerce escaping helpers. No direct SQL is used.

## WooCommerce

Simple product cards use WooCommerce `ajax_add_to_cart` classes and data attributes. Variable/grouped products link to the product page for correct selection.

## Product data required for best visual match

Add category images, product images, brand taxonomy/attributes, weight or size attributes, prices, sale prices, stock and reviews.
