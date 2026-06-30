<?php
/**
 * Template Name: Coming Soon
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<section class="apc-container apc-empty-state apc-coming-soon">
	<div><span>🚀</span><h1><?php esc_html_e( 'Coming Soon', 'ambas-premium-commerce-v3' ); ?></h1><p><?php esc_html_e( 'We are preparing a premium grocery experience. Leave your email to hear when we launch.', 'ambas-premium-commerce-v3' ); ?></p><form class="apc-inline-form"><input type="email" placeholder="<?php esc_attr_e( 'Email address', 'ambas-premium-commerce-v3' ); ?>"><button class="button" type="submit"><?php esc_html_e( 'Notify Me', 'ambas-premium-commerce-v3' ); ?></button></form></div>
</section>
<?php get_footer(); ?>
