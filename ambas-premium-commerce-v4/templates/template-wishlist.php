<?php
/**
 * Template Name: Ambas Wishlist
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<div class="apc-container apc-wishlist-page">
	<nav class="apc-breadcrumb"><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'ambas-premium-commerce-v3' ); ?></a> / <strong><?php esc_html_e( 'Wishlist', 'ambas-premium-commerce-v3' ); ?></strong></nav>
	<div class="apc-section-head"><h1><?php esc_html_e( 'Your Wishlist (4)', 'ambas-premium-commerce-v3' ); ?></h1><a href="<?php echo esc_url( apc_v3_cart_url() ); ?>"><?php esc_html_e( 'Move all to cart', 'ambas-premium-commerce-v3' ); ?></a></div>
	<div class="apc-grid apc-grid--products apc-wishlist-grid">
		<?php foreach ( array_slice( apc_v3_get_demo_products(), 1, 4 ) as $item ) : ?>
			<?php apc_v3_render_product_card( null, $item ); ?>
		<?php endforeach; ?>
	</div>
</div>
<?php get_footer(); ?>
