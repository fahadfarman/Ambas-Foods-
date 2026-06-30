<?php
/**
 * Ambas Premium Commerce V4 functions.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;

define( 'APC_V3_VERSION', '4.6.0' );
define( 'APC_V3_DIR', trailingslashit( get_template_directory() ) );
define( 'APC_V3_URI', trailingslashit( get_template_directory_uri() ) );

require_once APC_V3_DIR . 'inc/helpers.php';
require_once APC_V3_DIR . 'inc/class-theme.php';
require_once APC_V3_DIR . 'inc/class-assets.php';
require_once APC_V3_DIR . 'inc/class-customizer.php';
require_once APC_V3_DIR . 'inc/class-ajax.php';
require_once APC_V3_DIR . 'inc/class-woocommerce.php';
require_once APC_V3_DIR . 'inc/class-elementor.php';

\AmbasPremiumCommerceV3\Theme::instance();
\AmbasPremiumCommerceV3\Assets::instance();
\AmbasPremiumCommerceV3\Customizer::instance();
\AmbasPremiumCommerceV3\Ajax::instance();
\AmbasPremiumCommerceV3\WooCommerce::instance();
\AmbasPremiumCommerceV3\Elementor::instance();
