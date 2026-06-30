<?php
/**
 * Customizer controls.
 *
 * @package AmbasPremiumCommerceV3
 */

namespace AmbasPremiumCommerceV3;

use WP_Customize_Manager;

defined( 'ABSPATH' ) || exit;

final class Customizer {
	private static ?Customizer $instance = null;

	public static function instance(): Customizer {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		add_action( 'customize_register', array( $this, 'register' ) );
	}

	public function register( WP_Customize_Manager $wp_customize ): void {
		$wp_customize->add_panel(
			'apc_v3_panel',
			array(
				'title'       => __( 'Ambas Premium Settings', 'ambas-premium-commerce-v3' ),
				'description' => __( 'Live design controls for the WooCommerce storefront.', 'ambas-premium-commerce-v3' ),
				'priority'    => 30,
			)
		);

		$this->section_branding( $wp_customize );
		$this->section_design( $wp_customize );
		$this->section_shop( $wp_customize );
	}

	private function section_branding( WP_Customize_Manager $wp_customize ): void {
		$wp_customize->add_section( 'apc_v3_branding', array( 'title' => __( 'Branding & Header', 'ambas-premium-commerce-v3' ), 'panel' => 'apc_v3_panel' ) );
		$this->text( $wp_customize, 'brand_name', 'Ambas', __( 'Brand Name', 'ambas-premium-commerce-v3' ), 'apc_v3_branding' );
		$this->text( $wp_customize, 'brand_subtitle', 'Foods', __( 'Brand Subtitle', 'ambas-premium-commerce-v3' ), 'apc_v3_branding' );
		$this->text( $wp_customize, 'postcode_label', 'Nelson, BB9', __( 'Location Label', 'ambas-premium-commerce-v3' ), 'apc_v3_branding' );
		$this->text( $wp_customize, 'phone', '01282 950459', __( 'Contact Phone', 'ambas-premium-commerce-v3' ), 'apc_v3_branding' );
	}

	private function section_design( WP_Customize_Manager $wp_customize ): void {
		$wp_customize->add_section( 'apc_v3_design', array( 'title' => __( 'Design System', 'ambas-premium-commerce-v3' ), 'panel' => 'apc_v3_panel' ) );
		$this->color( $wp_customize, 'primary_color', '#167a34', __( 'Primary Colour', 'ambas-premium-commerce-v3' ), 'apc_v3_design' );
		$this->color( $wp_customize, 'secondary_color', '#132a2f', __( 'Secondary Colour', 'ambas-premium-commerce-v3' ), 'apc_v3_design' );
		$this->color( $wp_customize, 'accent_color', '#ffd15c', __( 'Accent Colour', 'ambas-premium-commerce-v3' ), 'apc_v3_design' );
		$this->number( $wp_customize, 'container_width', 1320, __( 'Container Width', 'ambas-premium-commerce-v3' ), 'apc_v3_design', 960, 1800 );
		$this->number( $wp_customize, 'radius', 18, __( 'Border Radius', 'ambas-premium-commerce-v3' ), 'apc_v3_design', 0, 36 );
		$this->number( $wp_customize, 'font_size', 16, __( 'Base Font Size', 'ambas-premium-commerce-v3' ), 'apc_v3_design', 13, 22 );
		$this->number( $wp_customize, 'button_radius', 14, __( 'Button Radius', 'ambas-premium-commerce-v3' ), 'apc_v3_design', 0, 40 );
		$this->text( $wp_customize, 'font_family', 'Inter, system-ui, sans-serif', __( 'Font Family', 'ambas-premium-commerce-v3' ), 'apc_v3_design' );

		$wp_customize->add_setting( 'apc_v3_dark_mode', array( 'default' => 'no', 'sanitize_callback' => array( $this, 'sanitize_yes_no' ), 'transport' => 'refresh' ) );
		$wp_customize->add_control( 'apc_v3_dark_mode', array( 'type' => 'select', 'section' => 'apc_v3_design', 'label' => __( 'Dark Mode', 'ambas-premium-commerce-v3' ), 'choices' => array( 'no' => __( 'Disabled', 'ambas-premium-commerce-v3' ), 'yes' => __( 'Enabled', 'ambas-premium-commerce-v3' ) ) ) );
	}

	private function section_shop( WP_Customize_Manager $wp_customize ): void {
		$wp_customize->add_section( 'apc_v3_shop', array( 'title' => __( 'Shop & Conversion', 'ambas-premium-commerce-v3' ), 'panel' => 'apc_v3_panel' ) );
		$this->text( $wp_customize, 'free_delivery_text', 'Free delivery over £30', __( 'Free Delivery Text', 'ambas-premium-commerce-v3' ), 'apc_v3_shop' );
		$this->text( $wp_customize, 'hero_title', 'Farm Fresh, Straight to Your Door', __( 'Homepage Hero Title', 'ambas-premium-commerce-v3' ), 'apc_v3_shop' );
		$this->text( $wp_customize, 'hero_subtitle', '21,000+ groceries, spices & halal meat — delivered across Nelson today.', __( 'Homepage Hero Subtitle', 'ambas-premium-commerce-v3' ), 'apc_v3_shop' );
		$this->text( $wp_customize, 'newsletter_title', 'Get £5 off your first order', __( 'Newsletter Title', 'ambas-premium-commerce-v3' ), 'apc_v3_shop' );
		$this->number( $wp_customize, 'products_per_page', 12, __( 'Products Per Page', 'ambas-premium-commerce-v3' ), 'apc_v3_shop', 4, 60 );
		$this->text( $wp_customize, 'announcement_text', 'Premium grocery delivery — fresh food, halal meat and Asian groceries.', __( 'Announcement Text', 'ambas-premium-commerce-v3' ), 'apc_v3_shop' );
	}

	private function text( WP_Customize_Manager $wp_customize, string $id, string $default, string $label, string $section ): void {
		$wp_customize->add_setting( 'apc_v3_' . $id, array( 'default' => $default, 'sanitize_callback' => 'sanitize_text_field', 'transport' => 'refresh' ) );
		$wp_customize->add_control( 'apc_v3_' . $id, array( 'section' => $section, 'label' => $label, 'type' => 'text' ) );
	}

	private function number( WP_Customize_Manager $wp_customize, string $id, int $default, string $label, string $section, int $min, int $max ): void {
		$wp_customize->add_setting( 'apc_v3_' . $id, array( 'default' => $default, 'sanitize_callback' => 'absint', 'transport' => 'refresh' ) );
		$wp_customize->add_control( 'apc_v3_' . $id, array( 'section' => $section, 'label' => $label, 'type' => 'number', 'input_attrs' => array( 'min' => $min, 'max' => $max ) ) );
	}

	private function color( WP_Customize_Manager $wp_customize, string $id, string $default, string $label, string $section ): void {
		$wp_customize->add_setting( 'apc_v3_' . $id, array( 'default' => $default, 'sanitize_callback' => 'sanitize_hex_color', 'transport' => 'refresh' ) );
		$wp_customize->add_control( new \WP_Customize_Color_Control( $wp_customize, 'apc_v3_' . $id, array( 'section' => $section, 'label' => $label ) ) );
	}

	public function sanitize_yes_no( string $value ): string {
		return in_array( $value, array( 'yes', 'no' ), true ) ? $value : 'no';
	}
}
