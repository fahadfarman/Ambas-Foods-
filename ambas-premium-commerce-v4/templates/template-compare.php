<?php
/**
 * Template Name: Ambas Compare
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<div class="apc-container apc-page-wrap"><div class="apc-empty-state"><span>⚖️</span><h1><?php esc_html_e( 'Compare products', 'ambas-premium-commerce-v3' ); ?></h1><p><?php esc_html_e( 'Add products to compare price, stock, delivery and reviews.', 'ambas-premium-commerce-v3' ); ?></p><a class="button" href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ) ); ?>"><?php esc_html_e( 'Browse Products', 'ambas-premium-commerce-v3' ); ?></a></div></div>
<?php get_footer(); ?>
