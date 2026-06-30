<?php
/**
 * Asset loading.
 *
 * @package AmbasPremiumCommerceV3
 */

namespace AmbasPremiumCommerceV3;

defined( 'ABSPATH' ) || exit;

final class Assets {
	private static ?Assets $instance = null;

	public static function instance(): Assets {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue' ) );
		add_action( 'enqueue_block_editor_assets', array( $this, 'editor_assets' ) );
	}

	public function enqueue(): void {
		wp_enqueue_style( 'apc-v3-theme', APC_V3_URI . 'assets/css/theme.min.css', array(), APC_V3_VERSION );
		wp_add_inline_style( 'apc-v3-theme', $this->dynamic_css() );

		wp_enqueue_script( 'apc-v3-theme', APC_V3_URI . 'assets/js/theme.min.js', array(), APC_V3_VERSION, true );
		wp_localize_script(
			'apc-v3-theme',
			'apcV3',
			array(
				'ajaxUrl'     => admin_url( 'admin-ajax.php' ),
				'nonce'       => wp_create_nonce( 'apc_v3_ajax' ),
				'cartUrl'     => function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' ),
				'i18n'        => array(
					'loading' => __( 'Searching…', 'ambas-premium-commerce-v3' ),
					'empty'   => __( 'No products found.', 'ambas-premium-commerce-v3' ),
				),
			)
		);
	}

	public function editor_assets(): void {
		wp_enqueue_style( 'apc-v3-editor', APC_V3_URI . 'assets/css/theme.min.css', array(), APC_V3_VERSION );
	}

	private function dynamic_css(): string {
		$primary   = sanitize_hex_color( get_theme_mod( 'apc_v3_primary_color', '#167a34' ) ) ?: '#167a34';
		$secondary = sanitize_hex_color( get_theme_mod( 'apc_v3_secondary_color', '#132a2f' ) ) ?: '#132a2f';
		$accent    = sanitize_hex_color( get_theme_mod( 'apc_v3_accent_color', '#ffd15c' ) ) ?: '#ffd15c';
		$radius    = absint( get_theme_mod( 'apc_v3_radius', 18 ) );
		$button_radius = absint( get_theme_mod( 'apc_v3_button_radius', 14 ) );
		$font_size = absint( get_theme_mod( 'apc_v3_font_size', 16 ) );
		$font_family = sanitize_text_field( get_theme_mod( 'apc_v3_font_family', 'Inter, system-ui, sans-serif' ) );
		$container = absint( get_theme_mod( 'apc_v3_container_width', 1320 ) );

		return ':root{--apc-font:' . esc_html( $font_family ) . ';--apc-base-font:' . esc_html( (string) $font_size ) . 'px;--apc-button-radius:' . esc_html( (string) $button_radius ) . 'px;--apc-primary:' . esc_html( $primary ) . ';--apc-secondary:' . esc_html( $secondary ) . ';--apc-accent:' . esc_html( $accent ) . ';--apc-radius:' . esc_html( (string) $radius ) . 'px;--apc-container:' . esc_html( (string) $container ) . 'px;}';
	}
}
