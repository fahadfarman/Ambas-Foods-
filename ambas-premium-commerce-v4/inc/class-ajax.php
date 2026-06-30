<?php
/**
 * Secure AJAX endpoints.
 *
 * @package AmbasPremiumCommerceV3
 */

namespace AmbasPremiumCommerceV3;

defined( 'ABSPATH' ) || exit;

final class Ajax {
	private static ?Ajax $instance = null;

	public static function instance(): Ajax {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		add_action( 'wp_ajax_apc_v3_search', array( $this, 'search' ) );
		add_action( 'wp_ajax_nopriv_apc_v3_search', array( $this, 'search' ) );
		add_action( 'wp_ajax_apc_v3_quick_view', array( $this, 'quick_view' ) );
		add_action( 'wp_ajax_nopriv_apc_v3_quick_view', array( $this, 'quick_view' ) );
	}

	public function search(): void {
		check_ajax_referer( 'apc_v3_ajax', 'nonce' );

		$term = isset( $_GET['term'] ) ? sanitize_text_field( wp_unslash( $_GET['term'] ) ) : '';
		if ( strlen( $term ) < 2 ) {
			wp_send_json_success( array( 'html' => $this->empty_state( __( 'Start typing to search products.', 'ambas-premium-commerce-v3' ) ) ) );
		}

		$products = function_exists( 'wc_get_products' ) ? wc_get_products(
			array(
				's'      => $term,
				'limit'  => 6,
				'status' => 'publish',
			)
		) : array();

		ob_start();
		if ( $products ) {
			foreach ( $products as $product ) {
				if ( ! $product instanceof \WC_Product ) {
					continue;
				}
				?>
				<a class="apc-search-row" href="<?php echo esc_url( get_permalink( $product->get_id() ) ); ?>">
					<span class="apc-search-row__img"><?php echo wp_kses_post( $product->get_image( 'woocommerce_thumbnail' ) ); ?></span>
					<span class="apc-search-row__text"><strong><?php echo esc_html( $product->get_name() ); ?></strong><em><?php echo esc_html( wp_strip_all_tags( wc_get_product_category_list( $product->get_id(), ', ' ) ) ); ?></em></span>
					<span class="apc-search-row__price"><?php echo wp_kses_post( $product->get_price_html() ); ?></span>
				</a>
				<?php
			}
			$shop_url = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
			printf( '<a class="apc-search-all" href="%s?s=%s&post_type=product">%s</a>', esc_url( $shop_url ), rawurlencode( $term ), esc_html( sprintf( __( 'See all results for “%s” →', 'ambas-premium-commerce-v3' ), $term ) ) );
		} else {
			echo wp_kses_post( $this->empty_state( sprintf( __( 'No results for “%s”.', 'ambas-premium-commerce-v3' ), $term ) ) );
		}

		wp_send_json_success( array( 'html' => ob_get_clean() ) );
	}


	public function quick_view(): void {
		check_ajax_referer( 'apc_v3_ajax', 'nonce' );
		$product_id = isset( $_GET['product_id'] ) ? absint( $_GET['product_id'] ) : 0;
		$product    = function_exists( 'wc_get_product' ) ? wc_get_product( $product_id ) : false;
		if ( ! $product instanceof \WC_Product || 'publish' !== get_post_status( $product_id ) ) {
			wp_send_json_error( array( 'html' => '<p>' . esc_html__( 'Product not available.', 'ambas-premium-commerce-v3' ) . '</p>' ) );
		}
		ob_start();
		?>
		<div class="apc-qv">
			<div class="apc-qv__image"><?php echo wp_kses_post( $product->get_image( 'woocommerce_single' ) ); ?></div>
			<div class="apc-qv__content"><p class="apc-card__brand"><?php echo wp_kses_post( wc_get_product_category_list( $product_id, ', ' ) ); ?></p><h2><?php echo esc_html( $product->get_name() ); ?></h2><div class="apc-product-price"><?php echo wp_kses_post( $product->get_price_html() ); ?></div><p><?php echo esc_html( wp_trim_words( wp_strip_all_tags( $product->get_short_description() ), 24 ) ); ?></p><a class="button" href="<?php echo esc_url( get_permalink( $product_id ) ); ?>"><?php esc_html_e( 'View Product', 'ambas-premium-commerce-v3' ); ?></a></div>
		</div>
		<?php
		wp_send_json_success( array( 'html' => ob_get_clean() ) );
	}

	private function empty_state( string $message ): string {
		return '<div class="apc-search-empty"><span>🔍</span><strong>' . esc_html( $message ) . '</strong><p>' . esc_html__( 'Try Spice Bazaar, Basmati rice, Royal chai or Halal chicken.', 'ambas-premium-commerce-v3' ) . '</p></div>';
	}
}
