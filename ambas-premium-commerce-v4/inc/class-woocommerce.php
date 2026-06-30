<?php
/**
 * WooCommerce integration.
 *
 * @package AmbasPremiumCommerceV3
 */

namespace AmbasPremiumCommerceV3;

defined( 'ABSPATH' ) || exit;

final class WooCommerce {
	private static ?WooCommerce $instance = null;

	public static function instance(): WooCommerce {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		add_action( 'after_setup_theme', array( $this, 'hooks' ), 20 );
		add_filter( 'woocommerce_add_to_cart_fragments', array( $this, 'cart_fragments' ) );
		add_filter( 'loop_shop_per_page', array( $this, 'products_per_page' ) );
		add_filter( 'woocommerce_product_add_to_cart_text', array( $this, 'add_to_cart_text' ), 10, 2 );
		add_filter( 'woocommerce_product_single_add_to_cart_text', array( $this, 'single_add_to_cart_text' ) );
	}

	public function hooks(): void {
		if ( ! class_exists( 'WooCommerce' ) ) {
			return;
		}
		remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
		remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
		remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );
		remove_action( 'woocommerce_before_shop_loop_item_title', 'woocommerce_show_product_loop_sale_flash', 10 );
	}

	public function cart_fragments( array $fragments ): array {
		ob_start();
		?>
		<span class="apc-cart-count"><?php echo esc_html( (string) apc_v3_cart_count() ); ?></span>
		<?php
		$fragments['span.apc-cart-count'] = ob_get_clean();
		return $fragments;
	}

	public function products_per_page(): int {
		return absint( get_theme_mod( 'apc_v3_products_per_page', 12 ) ) ?: 12;
	}

	public function add_to_cart_text( string $text, $product ): string {
		if ( $product instanceof \WC_Product && ! $product->is_in_stock() ) {
			return __( 'Notify me', 'ambas-premium-commerce-v3' );
		}
		return __( '+ Add', 'ambas-premium-commerce-v3' );
	}

	public function single_add_to_cart_text(): string {
		return __( 'Add to Cart', 'ambas-premium-commerce-v3' );
	}
}
