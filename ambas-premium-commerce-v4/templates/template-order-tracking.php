<?php
/**
 * Template Name: Ambas Order Tracking
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<div class="apc-tracking-page">
	<section class="apc-track-head"><a href="<?php echo esc_url( apc_v3_account_url() ); ?>">←</a><h1><?php esc_html_e( 'Track Order', 'ambas-premium-commerce-v3' ); ?></h1><button type="button">💬</button></section>
	<section class="apc-track-status"><p><?php esc_html_e( 'Order #AMB-10482 · Placed 28 Jun, 4:12pm', 'ambas-premium-commerce-v3' ); ?></p><h2>🚚 <?php esc_html_e( 'Out for delivery', 'ambas-premium-commerce-v3' ); ?></h2><p><?php esc_html_e( 'Arriving today by', 'ambas-premium-commerce-v3' ); ?> <strong>6:45 PM</strong> · Nelson, BB9</p></section>
	<div class="apc-track-map" aria-hidden="true"><span>🚙</span><span>🗺️</span><span>📍</span></div>
	<div class="apc-track-card"><div class="apc-driver"><span>MR</span><strong>Mohammed R.<em>⭐ 4.9 · 3 stops away</em></strong><a href="tel:01282950459">📞</a><a href="#">💬</a></div><ol class="apc-timeline"><li class="done"><strong><?php esc_html_e( 'Order placed', 'ambas-premium-commerce-v3' ); ?></strong><em>4:12 PM</em></li><li class="done"><strong><?php esc_html_e( 'Order packed', 'ambas-premium-commerce-v3' ); ?></strong><em>4:38 PM</em></li><li class="current"><strong><?php esc_html_e( 'Out for delivery', 'ambas-premium-commerce-v3' ); ?></strong><em>5:55 PM · 3 stops away</em></li><li><strong><?php esc_html_e( 'Delivered', 'ambas-premium-commerce-v3' ); ?></strong><em><?php esc_html_e( 'Estimated 6:45 PM', 'ambas-premium-commerce-v3' ); ?></em></li></ol><h3><?php esc_html_e( 'Order Items (3)', 'ambas-premium-commerce-v3' ); ?></h3><div class="apc-track-items"><p><span>1× Heera Urid Dall Washed 1kg</span><b>£3.49</b></p><p><span>2× Halal Diced Mutton 1kg</span><b>£16.98</b></p><p><span>1× Royal Elaichi Chai</span><b>£3.29</b></p></div><div class="apc-track-actions"><a class="button secondary" href="#"><?php esc_html_e( 'Need Help?', 'ambas-premium-commerce-v3' ); ?></a><a class="button danger" href="#"><?php esc_html_e( 'Cancel Order', 'ambas-premium-commerce-v3' ); ?></a></div></div>
</div>
<?php get_footer(); ?>
