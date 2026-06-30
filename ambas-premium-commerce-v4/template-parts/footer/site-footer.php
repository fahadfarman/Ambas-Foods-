<?php
/**
 * Site footer.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
?>
<footer class="apc-footer">
	<div class="apc-container apc-footer__grid">
		<section>
			<?php apc_v3_brand_logo(); ?>
			<p><?php esc_html_e( 'Your halal grocery store for Pakistani, Indian, Bangladeshi & Middle Eastern groceries — delivered fresh across the UK.', 'ambas-premium-commerce-v3' ); ?></p>
		</section>
		<section>
			<h2><?php esc_html_e( 'Shop', 'ambas-premium-commerce-v3' ); ?></h2>
			<?php wp_nav_menu( array( 'theme_location' => 'footer', 'container' => false, 'fallback_cb' => false ) ); ?>
			<?php if ( ! has_nav_menu( 'footer' ) ) : ?>
			<ul><li><a href="#"><?php esc_html_e( 'Daily Grocery', 'ambas-premium-commerce-v3' ); ?></a></li><li><a href="#"><?php esc_html_e( 'Butcher Shop', 'ambas-premium-commerce-v3' ); ?></a></li><li><a href="#"><?php esc_html_e( 'Spice Bazaar', 'ambas-premium-commerce-v3' ); ?></a></li></ul>
			<?php endif; ?>
		</section>
		<section><h2><?php esc_html_e( 'Help', 'ambas-premium-commerce-v3' ); ?></h2><ul><li><a href="<?php echo esc_url( home_url( '/track-order/' ) ); ?>"><?php esc_html_e( 'Track Order', 'ambas-premium-commerce-v3' ); ?></a></li><li><a href="#"><?php esc_html_e( 'Delivery Info', 'ambas-premium-commerce-v3' ); ?></a></li><li><a href="#"><?php esc_html_e( 'Returns', 'ambas-premium-commerce-v3' ); ?></a></li><li><a href="#"><?php esc_html_e( 'FAQs', 'ambas-premium-commerce-v3' ); ?></a></li></ul></section>
		<section><h2><?php esc_html_e( 'Contact', 'ambas-premium-commerce-v3' ); ?></h2><p><?php echo esc_html( apc_v3_get_option( 'phone', '01282 950459' ) ); ?><br><?php echo esc_html( get_option( 'admin_email' ) ); ?></p></section>
	</div>
	<div class="apc-container apc-footer__bottom">© <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?>. <?php esc_html_e( 'All rights reserved.', 'ambas-premium-commerce-v3' ); ?></div>
</footer>
