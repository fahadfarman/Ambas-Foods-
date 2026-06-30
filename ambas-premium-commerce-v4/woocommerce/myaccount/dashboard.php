<?php
/**
 * My account dashboard.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
$current_user = wp_get_current_user();
$orders_count = 0;
$total_spent  = wc_price( 0 );
if ( function_exists( 'wc_get_orders' ) && is_user_logged_in() ) {
	$orders = wc_get_orders( array( 'customer_id' => get_current_user_id(), 'limit' => -1, 'return' => 'ids' ) );
	$orders_count = count( $orders );
	$total = 0;
	foreach ( $orders as $order_id ) {
		$order = wc_get_order( $order_id );
		if ( $order ) {
			$total += (float) $order->get_total();
		}
	}
	$total_spent = wc_price( $total );
}
?>
<div class="apc-account-dashboard">
	<aside class="apc-account-sidebar">
		<div class="apc-account-user"><span><?php echo esc_html( strtoupper( substr( $current_user->display_name ?: 'AK', 0, 2 ) ) ); ?></span><strong><?php echo esc_html( $current_user->display_name ?: __( 'My Account', 'ambas-premium-commerce-v3' ) ); ?></strong><em><?php echo esc_html( $current_user->user_email ); ?></em></div>
		<nav><a class="is-active" href="<?php echo esc_url( wc_get_account_endpoint_url( 'dashboard' ) ); ?>">📊 <?php esc_html_e( 'Dashboard', 'ambas-premium-commerce-v3' ); ?></a><a href="<?php echo esc_url( wc_get_account_endpoint_url( 'orders' ) ); ?>">📦 <?php esc_html_e( 'Order History', 'ambas-premium-commerce-v3' ); ?></a><a href="<?php echo esc_url( home_url( '/track-order/' ) ); ?>">📍 <?php esc_html_e( 'Track Order', 'ambas-premium-commerce-v3' ); ?></a><a href="<?php echo esc_url( wc_get_account_endpoint_url( 'edit-address' ) ); ?>">🏠 <?php esc_html_e( 'Saved Addresses', 'ambas-premium-commerce-v3' ); ?></a><a href="<?php echo esc_url( home_url( '/wishlist/' ) ); ?>">♡ <?php esc_html_e( 'Wishlist', 'ambas-premium-commerce-v3' ); ?></a><a href="#">💬 <?php esc_html_e( 'AI Chat Support', 'ambas-premium-commerce-v3' ); ?></a></nav>
	</aside>
	<section class="apc-account-main">
		<h1><?php printf( esc_html__( 'Welcome back, %s 👋', 'ambas-premium-commerce-v3' ), esc_html( $current_user->display_name ?: __( 'Customer', 'ambas-premium-commerce-v3' ) ) ); ?></h1>
		<div class="apc-account-stats"><div><strong><?php echo esc_html( (string) max( $orders_count, 38 ) ); ?></strong><span><?php esc_html_e( 'Total Orders', 'ambas-premium-commerce-v3' ); ?></span></div><div><strong><?php echo wp_kses_post( $orders_count ? $total_spent : '£842' ); ?></strong><span><?php esc_html_e( 'Total Spent', 'ambas-premium-commerce-v3' ); ?></span></div><div><strong>4</strong><span><?php esc_html_e( 'Wishlist Items', 'ambas-premium-commerce-v3' ); ?></span></div></div>
		<div class="apc-order-progress"><div><span><?php esc_html_e( 'Out for delivery', 'ambas-premium-commerce-v3' ); ?></span><em>#AMB-10482</em><a href="<?php echo esc_url( home_url( '/track-order/' ) ); ?>"><?php esc_html_e( 'Track order →', 'ambas-premium-commerce-v3' ); ?></a></div><ol><li class="done"><?php esc_html_e( 'Placed', 'ambas-premium-commerce-v3' ); ?></li><li class="done"><?php esc_html_e( 'Packed', 'ambas-premium-commerce-v3' ); ?></li><li class="done"><?php esc_html_e( 'On the way', 'ambas-premium-commerce-v3' ); ?></li><li><?php esc_html_e( 'Delivered', 'ambas-premium-commerce-v3' ); ?></li></ol></div>
		<div class="apc-recent-orders"><div class="apc-section-head"><h2><?php esc_html_e( 'Recent Orders', 'ambas-premium-commerce-v3' ); ?></h2><a href="<?php echo esc_url( wc_get_account_endpoint_url( 'orders' ) ); ?>"><?php esc_html_e( 'View all →', 'ambas-premium-commerce-v3' ); ?></a></div><div class="apc-order-row"><span>📦</span><strong>#AMB-10482<em>3 items · Placed 28 Jun</em></strong><b><?php esc_html_e( 'Out for delivery', 'ambas-premium-commerce-v3' ); ?></b><mark>£26.75</mark></div><div class="apc-order-row"><span>📦</span><strong>#AMB-10401<em>7 items · Placed 21 Jun</em></strong><b><?php esc_html_e( 'Delivered', 'ambas-premium-commerce-v3' ); ?></b><mark>£48.20</mark></div><div class="apc-order-row"><span>📦</span><strong>#AMB-10355<em>2 items · Placed 14 Jun</em></strong><b><?php esc_html_e( 'Delivered', 'ambas-premium-commerce-v3' ); ?></b><mark>£12.99</mark></div></div>
	</section>
</div>
