<?php
/**
 * Footer.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
?>
</main>
<?php get_template_part( 'template-parts/footer/site-footer' ); ?>
<nav class="apc-bottom-nav" aria-label="<?php esc_attr_e( 'Mobile navigation', 'ambas-premium-commerce-v3' ); ?>">
	<a href="<?php echo esc_url( home_url( '/' ) ); ?>"><span><?php echo esc_html( apc_v3_icon( 'home' ) ); ?></span><?php esc_html_e( 'Home', 'ambas-premium-commerce-v3' ); ?></a>
	<a href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ) ); ?>"><span><?php echo esc_html( apc_v3_icon( 'categories' ) ); ?></span><?php esc_html_e( 'Categories', 'ambas-premium-commerce-v3' ); ?></a>
	<a href="#apc-search-input" data-apc-bottom-search><span><?php echo esc_html( apc_v3_icon( 'search' ) ); ?></span><?php esc_html_e( 'Search', 'ambas-premium-commerce-v3' ); ?></a>
	<a href="<?php echo esc_url( home_url( '/wishlist/' ) ); ?>"><span><?php echo esc_html( apc_v3_icon( 'wishlist' ) ); ?></span><?php esc_html_e( 'Wishlist', 'ambas-premium-commerce-v3' ); ?></a>
	<a href="<?php echo esc_url( apc_v3_account_url() ); ?>"><span><?php echo esc_html( apc_v3_icon( 'account' ) ); ?></span><?php esc_html_e( 'Account', 'ambas-premium-commerce-v3' ); ?></a>
</nav>
<aside id="apc-quick-view" class="apc-drawer apc-quick-view" aria-label="<?php esc_attr_e( 'Quick view', 'ambas-premium-commerce-v3' ); ?>"><button type="button" class="apc-drawer__close" data-apc-drawer-close aria-label="<?php esc_attr_e( 'Close', 'ambas-premium-commerce-v3' ); ?>">×</button><div data-apc-quick-view-content></div></aside>
<button type="button" class="apc-backtop" data-apc-backtop aria-label="<?php esc_attr_e( 'Back to top', 'ambas-premium-commerce-v3' ); ?>">↑</button>
<?php wp_footer(); ?>
</body>
</html>
