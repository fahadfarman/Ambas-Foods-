<?php
/**
 * Site header.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
$shop_url     = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
$location     = apc_v3_get_option( 'postcode_label', 'Nelson, BB9' );
$delivery_msg = apc_v3_get_option( 'free_delivery_text', 'Free delivery over £30' );
$phone        = apc_v3_get_option( 'phone', '01282 950459' );
$announcement = apc_v3_get_option( 'announcement_text', 'Premium grocery delivery — fresh food, halal meat and Asian groceries.' );
?>
<header class="apc-site-header apc-site-header--v3" data-apc-header>
	<div class="apc-topbar">
		<div class="apc-container apc-topbar__inner">
			<div>⚡ <strong><?php echo esc_html( $announcement ); ?></strong> — <?php echo esc_html( $delivery_msg ); ?></div>
			<div class="apc-topbar__links"><a href="<?php echo esc_url( home_url( '/track-order/' ) ); ?>"><?php esc_html_e( 'Track Order', 'ambas-premium-commerce-v3' ); ?></a><a href="tel:<?php echo esc_attr( apc_v3_clean_phone( $phone ) ); ?>"><?php echo esc_html( $phone ); ?></a></div>
		</div>
	</div>
	<div class="apc-header-main apc-container">
		<button type="button" class="apc-menu-toggle" data-apc-drawer-open="#apc-mobile-menu" aria-label="<?php esc_attr_e( 'Open menu', 'ambas-premium-commerce-v3' ); ?>">☰</button>
		<?php apc_v3_brand_logo(); ?>
		<form class="apc-search apc-search--premium" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>" data-apc-search>
			<label class="screen-reader-text" for="apc-search-input"><?php esc_html_e( 'Search products', 'ambas-premium-commerce-v3' ); ?></label>
			<span aria-hidden="true">🔍</span>
			<input id="apc-search-input" type="search" name="s" autocomplete="off" placeholder="<?php esc_attr_e( 'Search 21,000+ groceries, spices, halal meat…', 'ambas-premium-commerce-v3' ); ?>" value="<?php echo esc_attr( get_search_query() ); ?>">
			<input type="hidden" name="post_type" value="product">
			<button type="button" class="apc-search__clear" data-apc-search-clear aria-label="<?php esc_attr_e( 'Clear search', 'ambas-premium-commerce-v3' ); ?>">×</button>
			<div class="apc-search-panel" data-apc-search-panel aria-live="polite">
				<div class="apc-search-panel__left" data-apc-search-results>
					<h3><?php esc_html_e( 'Popular Products', 'ambas-premium-commerce-v3' ); ?></h3>
					<?php foreach ( array_slice( apc_v3_get_demo_products(), 0, 4 ) as $item ) : ?>
						<a class="apc-search-row" href="<?php echo esc_url( $shop_url ); ?>"><span class="apc-search-row__img"><?php echo esc_html( $item['icon'] ); ?></span><span class="apc-search-row__text"><strong><?php echo esc_html( $item['name'] ); ?></strong><em><?php echo esc_html( $item['brand'] ); ?></em></span><span class="apc-search-row__price"><?php echo esc_html( $item['price'] ); ?></span></a>
					<?php endforeach; ?>
					<a class="apc-search-all" href="<?php echo esc_url( $shop_url ); ?>"><?php esc_html_e( 'See all results →', 'ambas-premium-commerce-v3' ); ?></a>
				</div>
				<div class="apc-search-panel__right">
					<h3><?php esc_html_e( 'Recent Searches', 'ambas-premium-commerce-v3' ); ?></h3>
					<a href="<?php echo esc_url( $shop_url ); ?>?s=halal+mutton&post_type=product">🕘 <?php esc_html_e( 'Halal mutton', 'ambas-premium-commerce-v3' ); ?></a>
					<a href="<?php echo esc_url( $shop_url ); ?>?s=basmati+rice&post_type=product">🕘 <?php esc_html_e( 'Basmati rice', 'ambas-premium-commerce-v3' ); ?></a>
					<h3><?php esc_html_e( 'Popular Searches', 'ambas-premium-commerce-v3' ); ?></h3>
					<div class="apc-chip-list"><a href="<?php echo esc_url( $shop_url ); ?>?s=halal+chicken&post_type=product">🔥 <?php esc_html_e( 'Halal chicken', 'ambas-premium-commerce-v3' ); ?></a><a href="<?php echo esc_url( $shop_url ); ?>?s=ghee&post_type=product">🔥 <?php esc_html_e( 'Ghee', 'ambas-premium-commerce-v3' ); ?></a><a href="<?php echo esc_url( $shop_url ); ?>?s=garam+masala&post_type=product">🔥 <?php esc_html_e( 'Garam masala', 'ambas-premium-commerce-v3' ); ?></a></div>
				</div>
			</div>
		</form>
		<nav class="apc-header-actions" aria-label="<?php esc_attr_e( 'Header actions', 'ambas-premium-commerce-v3' ); ?>">
			<a class="apc-location" href="#"><span><?php echo esc_html( apc_v3_icon( 'location' ) ); ?></span><b><?php echo esc_html( $location ); ?></b></a>
			<a href="<?php echo esc_url( home_url( '/wishlist/' ) ); ?>"><span><?php echo esc_html( apc_v3_icon( 'wishlist' ) ); ?></span><b><?php esc_html_e( 'Wishlist', 'ambas-premium-commerce-v3' ); ?></b></a>
			<a href="<?php echo esc_url( apc_v3_account_url() ); ?>"><span><?php echo esc_html( apc_v3_icon( 'account' ) ); ?></span><b><?php esc_html_e( 'Account', 'ambas-premium-commerce-v3' ); ?></b></a>
			<a class="apc-cart-link" href="<?php echo esc_url( apc_v3_cart_url() ); ?>" data-apc-drawer-open="#apc-mini-cart"><span><?php echo esc_html( apc_v3_icon( 'cart' ) ); ?></span><b><?php esc_html_e( 'Cart', 'ambas-premium-commerce-v3' ); ?></b><span class="apc-cart-count"><?php echo esc_html( (string) apc_v3_cart_count() ); ?></span></a>
		</nav>
		<button type="button" class="apc-mobile-search-toggle" data-apc-mobile-search><?php echo esc_html( apc_v3_icon( 'search' ) ); ?></button>
	</div>
	<nav class="apc-category-nav apc-category-nav--mega" aria-label="<?php esc_attr_e( 'Product categories', 'ambas-premium-commerce-v3' ); ?>">
		<div class="apc-container">
			<a class="apc-all-cats" href="<?php echo esc_url( $shop_url ); ?>">☰ <?php esc_html_e( 'All Categories', 'ambas-premium-commerce-v3' ); ?></a>
			<?php
			if ( has_nav_menu( 'categories' ) ) {
				wp_nav_menu( array( 'theme_location' => 'categories', 'container' => false, 'menu_class' => 'apc-cat-menu', 'depth' => 1, 'fallback_cb' => false ) );
			} else {
				$nav_terms = function_exists( 'apc_v3_get_product_categories' ) ? apc_v3_get_product_categories( 8 ) : array();
				echo '<ul class="apc-cat-menu">';
				if ( $nav_terms ) {
					foreach ( $nav_terms as $term ) {
						printf( '<li><a href="%s">%s</a></li>', esc_url( get_term_link( $term ) ), esc_html( $term->name ) );
					}
				} else {
					foreach ( array_slice( apc_v3_get_demo_categories(), 0, 8 ) as $cat ) {
						printf( '<li><a href="%s">%s %s</a></li>', esc_url( $shop_url ), esc_html( $cat['icon'] ), esc_html( $cat['name'] ) );
					}
				}
				echo '</ul>';
			}
			?>
			<span class="apc-free-delivery">🏃 <?php echo esc_html( $delivery_msg ); ?></span>
		</div>
	</nav>
</header>
<div class="apc-drawer-backdrop" data-apc-drawer-close></div>
<aside id="apc-mini-cart" class="apc-drawer apc-mini-cart" aria-label="<?php esc_attr_e( 'Mini cart', 'ambas-premium-commerce-v3' ); ?>">
	<button type="button" class="apc-drawer__close" data-apc-drawer-close aria-label="<?php esc_attr_e( 'Close', 'ambas-premium-commerce-v3' ); ?>">×</button>
	<h2><?php esc_html_e( 'Your Cart', 'ambas-premium-commerce-v3' ); ?></h2>
	<?php if ( function_exists( 'woocommerce_mini_cart' ) ) : ?>
		<?php woocommerce_mini_cart(); ?>
	<?php else : ?>
		<p><?php esc_html_e( 'Install WooCommerce to enable the cart.', 'ambas-premium-commerce-v3' ); ?></p>
	<?php endif; ?>
</aside>
<aside id="apc-mobile-menu" class="apc-menu-drawer" aria-label="<?php esc_attr_e( 'Mobile menu', 'ambas-premium-commerce-v3' ); ?>">
	<button type="button" class="apc-drawer__close" data-apc-drawer-close aria-label="<?php esc_attr_e( 'Close', 'ambas-premium-commerce-v3' ); ?>">×</button>
	<?php apc_v3_brand_logo(); ?>
	<a class="button" href="<?php echo esc_url( $shop_url ); ?>"><?php esc_html_e( 'Shop Groceries', 'ambas-premium-commerce-v3' ); ?></a>
	<?php wp_nav_menu( array( 'theme_location' => 'primary', 'container' => false, 'fallback_cb' => false ) ); ?>
	<div class="apc-mobile-cats">
		<?php $mobile_terms = function_exists( 'apc_v3_get_product_categories' ) ? apc_v3_get_product_categories( 10 ) : array(); ?>
		<?php if ( $mobile_terms ) : ?>
			<?php foreach ( $mobile_terms as $term ) : ?>
				<a href="<?php echo esc_url( get_term_link( $term ) ); ?>"><span><?php echo wp_kses_post( apc_v3_category_visual( $term ) ); ?></span><?php echo esc_html( $term->name ); ?></a>
			<?php endforeach; ?>
		<?php else : ?>
			<?php foreach ( apc_v3_get_demo_categories() as $cat ) : ?>
				<a href="<?php echo esc_url( $shop_url ); ?>"><span><?php echo esc_html( $cat['icon'] ); ?></span><?php echo esc_html( $cat['name'] ); ?></a>
			<?php endforeach; ?>
		<?php endif; ?>
	</div>
</aside>
