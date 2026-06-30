<?php
/**
 * Template Name: Maintenance Mode
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<section class="apc-container apc-empty-state apc-maintenance">
	<div><span>🛠️</span><h1><?php esc_html_e( 'We are improving the store', 'ambas-premium-commerce-v3' ); ?></h1><p><?php esc_html_e( 'The website is under scheduled maintenance. Please check back shortly.', 'ambas-premium-commerce-v3' ); ?></p><a class="button" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Refresh Store', 'ambas-premium-commerce-v3' ); ?></a></div>
</section>
<?php get_footer(); ?>
