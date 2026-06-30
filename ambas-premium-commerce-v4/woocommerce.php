<?php
/**
 * WooCommerce wrapper.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<div class="apc-container apc-content-wrap apc-wc-wrap">
	<?php woocommerce_content(); ?>
</div>
<?php get_footer(); ?>
