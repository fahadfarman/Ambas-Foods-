<?php
/**
 * Elementor compatibility layer.
 *
 * @package AmbasPremiumCommerceV3
 */

namespace AmbasPremiumCommerceV3;

defined( 'ABSPATH' ) || exit;

final class Elementor {
	private static ?Elementor $instance = null;

	public static function instance(): Elementor {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		add_action( 'elementor/elements/categories_registered', array( $this, 'category' ) );
		add_action( 'elementor/theme/register_locations', array( $this, 'locations' ) );
		add_action( 'elementor/widgets/register', array( $this, 'register_widgets' ) );
	}

	public function category( $elements_manager ): void {
		if ( method_exists( $elements_manager, 'add_category' ) ) {
			$elements_manager->add_category( 'ambas-commerce', array( 'title' => __( 'Ambas Commerce', 'ambas-premium-commerce-v3' ), 'icon' => 'fa fa-shopping-cart' ) );
		}
	}

	public function locations( $elementor_theme_manager ): void {
		if ( method_exists( $elementor_theme_manager, 'register_all_core_location' ) ) {
			$elementor_theme_manager->register_all_core_location();
		}
	}

	public function register_widgets( $widgets_manager ): void {
		if ( ! class_exists( '\Elementor\Widget_Base' ) ) {
			return;
		}
		require_once APC_V3_DIR . 'inc/elementor-widgets.php';
		$widgets = array(
			'\AmbasPremiumCommerceV3\Widgets\Apc_Hero_Widget',
			'\AmbasPremiumCommerceV3\Widgets\Apc_Product_Grid_Widget',
			'\AmbasPremiumCommerceV3\Widgets\Apc_Category_Grid_Widget',
			'\AmbasPremiumCommerceV3\Widgets\Apc_Banner_Widget',
			'\AmbasPremiumCommerceV3\Widgets\Apc_Newsletter_Widget',
			'\AmbasPremiumCommerceV3\Widgets\Apc_FAQ_Widget',
		);
		foreach ( $widgets as $widget ) {
			if ( class_exists( $widget ) ) {
				$widgets_manager->register( new $widget() );
			}
		}
	}
}
