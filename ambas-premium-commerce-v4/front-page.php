<?php
/**
 * Enhanced premium grocery homepage aligned to the supplied mockups.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
$shop_url   = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
$products   = apc_v3_get_products( array( 'limit' => 8, 'orderby' => 'popularity' ) );
$new_items  = apc_v3_get_products( array( 'limit' => 4, 'orderby' => 'date' ) );
$deals      = apc_v3_get_products( array( 'limit' => 4, 'on_sale' => true ) );
$featured   = apc_v3_get_products( array( 'limit' => 4, 'featured' => true ) );
$demo       = apc_v3_get_demo_products();
$cat_terms  = apc_v3_get_product_categories( 14 );
$brand_terms = apc_v3_get_brand_terms( 8 );
$deal_items = $deals ? $deals : array_slice( $demo, 4, 3 );
$best_items = $products ? $products : $demo;
$feature_items = $featured ? $featured : array_slice( $demo, 0, 4 );
?>
<div class="apc-container apc-home apc-home--v4 apc-home--v41">
	<section class="apc-v4-hero-shell apc-v4-hero-shell--focus" aria-label="<?php esc_attr_e( 'Homepage promotions', 'ambas-premium-commerce-v3' ); ?>">
		<div class="apc-v4-hero apc-v4-hero--wide">
			<div class="apc-v4-hero__content">
				<span class="apc-kicker"><?php esc_html_e( 'Fresh • Halal • Fast Delivery', 'ambas-premium-commerce-v3' ); ?></span>
				<h1><?php echo esc_html( apc_v3_get_option( 'hero_title', 'Farm Fresh, Straight to Your Door' ) ); ?></h1>
				<p><?php echo esc_html( apc_v3_get_option( 'hero_subtitle', '21,000+ groceries, spices & halal meat — delivered across Nelson today.' ) ); ?></p>
				<div class="apc-v4-hero__actions">
					<a class="button" href="<?php echo esc_url( $shop_url ); ?>"><?php esc_html_e( 'Shop Now', 'ambas-premium-commerce-v3' ); ?> →</a>
					<a class="button secondary" href="<?php echo esc_url( add_query_arg( 'onsale', 'yes', $shop_url ) ); ?>"><?php esc_html_e( 'View Deals', 'ambas-premium-commerce-v3' ); ?></a>
				</div>
				<div class="apc-v4-pill-row"><span>🚚 <?php esc_html_e( 'Same day local delivery', 'ambas-premium-commerce-v3' ); ?></span><span>🔒 <?php esc_html_e( 'Secure checkout', 'ambas-premium-commerce-v3' ); ?></span><span>☑️ <?php esc_html_e( 'Halal certified', 'ambas-premium-commerce-v3' ); ?></span></div>
			</div>
			<div class="apc-v4-hero__visual" aria-hidden="true"><span>🥬</span><span>🍅</span><span>🥕</span></div>
		</div>

		<aside class="apc-v4-flash-card apc-v4-flash-card--prominent">
			<div class="apc-v4-flash-card__head"><span>⚡</span><div><h2><?php esc_html_e( "Today's Deals", 'ambas-premium-commerce-v3' ); ?></h2><p><?php esc_html_e( 'Ends tonight', 'ambas-premium-commerce-v3' ); ?></p></div></div>
			<div class="apc-countdown"><b>06</b><b>42</b><b>18</b></div>
			<?php foreach ( $deal_items as $deal ) : ?>
				<?php if ( $deal instanceof WC_Product ) : ?>
					<a class="apc-mini-deal" href="<?php echo esc_url( get_permalink( $deal->get_id() ) ); ?>"><span><?php echo wp_kses_post( $deal->get_image( 'thumbnail' ) ); ?></span><strong><?php echo esc_html( $deal->get_name() ); ?></strong><em><?php echo wp_kses_post( $deal->get_price_html() ); ?></em></a>
				<?php else : ?>
					<a class="apc-mini-deal" href="<?php echo esc_url( $shop_url ); ?>"><span><?php echo esc_html( $deal['icon'] ); ?></span><strong><?php echo esc_html( $deal['name'] ); ?></strong><em><?php echo esc_html( $deal['price'] ); ?></em></a>
				<?php endif; ?>
			<?php endforeach; ?>
			<a class="apc-deals-box__button" href="<?php echo esc_url( add_query_arg( 'onsale', 'yes', $shop_url ) ); ?>"><?php esc_html_e( 'View all deals', 'ambas-premium-commerce-v3' ); ?></a>
		</aside>
	</section>

	<section class="apc-v4-home-banner-grid" aria-label="<?php esc_attr_e( 'Promotional banners', 'ambas-premium-commerce-v3' ); ?>">
		<a href="<?php echo esc_url( $shop_url ); ?>" class="apc-home-banner apc-home-banner--rose"><span>🥩</span><div><strong><?php esc_html_e( 'Halal Meat', 'ambas-premium-commerce-v3' ); ?></strong><em><?php esc_html_e( 'Mutton, lamb, chicken, beef', 'ambas-premium-commerce-v3' ); ?></em><small><?php esc_html_e( 'Shop →', 'ambas-premium-commerce-v3' ); ?></small></div></a>
		<a href="<?php echo esc_url( $shop_url ); ?>" class="apc-home-banner apc-home-banner--gold"><span>🍅</span><div><strong><?php esc_html_e( 'Fresh Fruit', 'ambas-premium-commerce-v3' ); ?></strong><em><?php esc_html_e( 'Hand-picked daily', 'ambas-premium-commerce-v3' ); ?></em><small><?php esc_html_e( 'Shop →', 'ambas-premium-commerce-v3' ); ?></small></div></a>
		<a href="<?php echo esc_url( $shop_url ); ?>" class="apc-home-banner apc-home-banner--mint"><span>🥬</span><div><strong><?php esc_html_e( 'Fresh Vegetables', 'ambas-premium-commerce-v3' ); ?></strong><em><?php esc_html_e( 'Sourced fresh, every day', 'ambas-premium-commerce-v3' ); ?></em><small><?php esc_html_e( 'Shop →', 'ambas-premium-commerce-v3' ); ?></small></div></a>
		<a href="<?php echo esc_url( $shop_url ); ?>" class="apc-home-banner apc-home-banner--sand"><span>🌶️</span><div><strong><?php esc_html_e( 'Spice Bazaar', 'ambas-premium-commerce-v3' ); ?></strong><em><?php esc_html_e( 'Ground, whole & boxed spices', 'ambas-premium-commerce-v3' ); ?></em><small><?php esc_html_e( 'Shop →', 'ambas-premium-commerce-v3' ); ?></small></div></a>
	</section>

	<section class="apc-section apc-section--v4 apc-best-sellers-block">
		<?php apc_v3_section_header( __( 'Best Sellers', 'ambas-premium-commerce-v3' ), $shop_url ); ?>
		<div class="apc-grid apc-grid--products apc-grid--products-v4">
			<?php foreach ( array_slice( $best_items, 0, 4 ) as $product ) : ?>
				<?php if ( $product instanceof WC_Product ) { apc_v3_render_product_card( $product ); } else { apc_v3_render_product_card( null, $product ); } ?>
			<?php endforeach; ?>
		</div>
	</section>

	<section class="apc-section apc-home-collection-panels">
		<div class="apc-section-head"><h2><?php esc_html_e( 'Featured Sections', 'ambas-premium-commerce-v3' ); ?></h2></div>
		<div class="apc-collection-grid">
			<a class="apc-collection-card apc-collection-card--fresh" href="<?php echo esc_url( $shop_url ); ?>"><span>🧺</span><div><strong><?php esc_html_e( 'Weekly Grocery Favourites', 'ambas-premium-commerce-v3' ); ?></strong><p><?php esc_html_e( 'Fast-moving daily essentials for family shopping.', 'ambas-premium-commerce-v3' ); ?></p></div></a>
			<a class="apc-collection-card apc-collection-card--dark" href="<?php echo esc_url( add_query_arg( 'onsale', 'yes', $shop_url ) ); ?>"><span>⚡</span><div><strong><?php esc_html_e( 'Special Offers & Price Drops', 'ambas-premium-commerce-v3' ); ?></strong><p><?php esc_html_e( 'Promotions, discounts and weekly featured deals.', 'ambas-premium-commerce-v3' ); ?></p></div></a>
			<a class="apc-collection-card apc-collection-card--warm" href="<?php echo esc_url( $shop_url ); ?>"><span>🏪</span><div><strong><?php esc_html_e( 'Shop by Department', 'ambas-premium-commerce-v3' ); ?></strong><p><?php esc_html_e( 'Discover spices, halal meat, drinks and fresh produce.', 'ambas-premium-commerce-v3' ); ?></p></div></a>
		</div>
	</section>

	<section class="apc-section apc-shop-categories-section apc-shop-categories-section--moved">
		<?php apc_v3_section_header( __( 'Shop by Category', 'ambas-premium-commerce-v3' ), $shop_url ); ?>
		<?php apc_v3_render_category_carousel( $cat_terms, $shop_url ); ?>
	</section>

	<section class="apc-section apc-section--v4">
		<?php apc_v3_section_header( __( 'Featured Products', 'ambas-premium-commerce-v3' ), $shop_url ); ?>
		<div class="apc-grid apc-grid--products apc-grid--products-v4">
			<?php foreach ( $feature_items as $product ) : ?>
				<?php if ( $product instanceof WC_Product ) { apc_v3_render_product_card( $product ); } else { apc_v3_render_product_card( null, $product ); } ?>
			<?php endforeach; ?>
		</div>
	</section>

	<section class="apc-section apc-featured-brands-section">
		<?php apc_v3_section_header( __( 'Featured Brands', 'ambas-premium-commerce-v3' ) ); ?>
		<?php apc_v3_render_brand_strip( $brand_terms, $shop_url ); ?>
	</section>

	<section class="apc-v4-service-strip" aria-label="<?php esc_attr_e( 'Why shop with us', 'ambas-premium-commerce-v3' ); ?>">
		<div><span>☑️</span><strong><?php esc_html_e( '100% Halal Certified', 'ambas-premium-commerce-v3' ); ?></strong></div>
		<div><span>🚚</span><strong><?php esc_html_e( 'Fast Local Delivery', 'ambas-premium-commerce-v3' ); ?></strong></div>
		<div><span>🛒</span><strong><?php esc_html_e( '21,000+ Products', 'ambas-premium-commerce-v3' ); ?></strong></div>
		<div><span>⭐</span><strong><?php esc_html_e( '4.8 Average Rating', 'ambas-premium-commerce-v3' ); ?></strong></div>
	</section>

	<section class="apc-section apc-section--v4">
		<?php apc_v3_section_header( __( 'Customer Reviews', 'ambas-premium-commerce-v3' ) ); ?>
		<div class="apc-review-grid apc-review-grid--v4"><blockquote>★★★★★<p>“Found everything for our weekly shop in minutes — the spices section alone is better stocked than any shop near me.”</p><cite>— Saima, Nelson</cite></blockquote><blockquote>★★★★★<p>“Halal meat is always fresh and the delivery slot was exactly on time. Easy to reorder too.”</p><cite>— Imran, Burnley</cite></blockquote><blockquote>★★★★☆<p>“Great range for Bangladeshi groceries, hard to find elsewhere online. Will be a regular.”</p><cite>— Farida, Colne</cite></blockquote></div>
	</section>

	<section class="apc-newsletter apc-newsletter--v4">
		<div><h2><?php echo esc_html( apc_v3_get_option( 'newsletter_title', 'Get £5 off your first order' ) ); ?></h2><p><?php esc_html_e( 'Sign up for weekly deals and new arrivals.', 'ambas-premium-commerce-v3' ); ?></p></div>
		<form method="post"><label class="screen-reader-text" for="apc-newsletter-email"><?php esc_html_e( 'Email address', 'ambas-premium-commerce-v3' ); ?></label><input id="apc-newsletter-email" type="email" placeholder="<?php esc_attr_e( 'Your email address', 'ambas-premium-commerce-v3' ); ?>"><button class="button" type="submit"><?php esc_html_e( 'Sign Up', 'ambas-premium-commerce-v3' ); ?></button></form>
	</section>
</div>
<?php get_footer(); ?>
