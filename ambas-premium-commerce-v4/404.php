<?php
/**
 * 404 template.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<div class="apc-container"><div class="apc-empty-state"><span>🛒</span><h1><?php esc_html_e( 'Page not found', 'ambas-premium-commerce-v3' ); ?></h1><p><?php esc_html_e( 'The page you are looking for may have moved. Browse categories or search products.', 'ambas-premium-commerce-v3' ); ?></p><a class="button" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Back to Home', 'ambas-premium-commerce-v3' ); ?></a></div></div>
<?php get_footer(); ?>
