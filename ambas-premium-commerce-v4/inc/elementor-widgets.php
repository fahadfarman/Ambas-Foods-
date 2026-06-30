<?php
/**
 * Elementor widgets for Ambas Premium Commerce.
 *
 * @package AmbasPremiumCommerceV3
 */

namespace AmbasPremiumCommerceV3\Widgets;

use Elementor\Controls_Manager;
use Elementor\Widget_Base;

defined( 'ABSPATH' ) || exit;

abstract class Apc_Base_Widget extends Widget_Base {
	public function get_categories(): array {
		return array( 'ambas-commerce' );
	}
}

class Apc_Hero_Widget extends Apc_Base_Widget {
	public function get_name(): string { return 'apc_hero'; }
	public function get_title(): string { return __( 'Ambas Premium Hero', 'ambas-premium-commerce-v3' ); }
	public function get_icon(): string { return 'eicon-banner'; }
	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => __( 'Content', 'ambas-premium-commerce-v3' ) ) );
		$this->add_control( 'kicker', array( 'label' => __( 'Kicker', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXT, 'default' => 'Fresh • Halal • Fast Delivery' ) );
		$this->add_control( 'title', array( 'label' => __( 'Title', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXT, 'default' => 'Farm Fresh, Straight to Your Door' ) );
		$this->add_control( 'text', array( 'label' => __( 'Text', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXTAREA, 'default' => '21,000+ groceries, spices & halal meat — delivered across Nelson today.' ) );
		$this->add_control( 'button_text', array( 'label' => __( 'Button Text', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXT, 'default' => 'Shop Now' ) );
		$this->add_control( 'button_url', array( 'label' => __( 'Button URL', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::URL, 'default' => array( 'url' => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ) ) ) );
		$this->end_controls_section();
	}
	protected function render(): void {
		$s   = $this->get_settings_for_display();
		$url = ! empty( $s['button_url']['url'] ) ? $s['button_url']['url'] : home_url( '/' );
		?>
		<section class="apc-v3-hero apc-elementor-hero"><div class="apc-v3-hero__content"><span class="apc-kicker"><?php echo esc_html( $s['kicker'] ); ?></span><h1><?php echo esc_html( $s['title'] ); ?></h1><p><?php echo esc_html( $s['text'] ); ?></p><a class="button" href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( $s['button_text'] ); ?> →</a></div><div class="apc-v3-hero__art" aria-hidden="true"><div class="apc-food-orbit"><span>🥬</span><span>🍅</span><span>🥩</span><span>🍚</span><span>🌶️</span></div></div></section>
		<?php
	}
}

class Apc_Product_Grid_Widget extends Apc_Base_Widget {
	public function get_name(): string { return 'apc_product_grid'; }
	public function get_title(): string { return __( 'Ambas Product Grid', 'ambas-premium-commerce-v3' ); }
	public function get_icon(): string { return 'eicon-products'; }
	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => __( 'Products', 'ambas-premium-commerce-v3' ) ) );
		$this->add_control( 'limit', array( 'label' => __( 'Limit', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::NUMBER, 'default' => 8, 'min' => 1, 'max' => 24 ) );
		$this->add_control( 'orderby', array( 'label' => __( 'Order By', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::SELECT, 'default' => 'date', 'options' => array( 'date' => __( 'Newest', 'ambas-premium-commerce-v3' ), 'popularity' => __( 'Popularity', 'ambas-premium-commerce-v3' ), 'rating' => __( 'Rating', 'ambas-premium-commerce-v3' ) ) ) );
		$this->end_controls_section();
	}
	protected function render(): void {
		$limit    = absint( $this->get_settings_for_display( 'limit' ) );
		$orderby  = sanitize_key( $this->get_settings_for_display( 'orderby' ) );
		$products = apc_v3_get_products( array( 'limit' => $limit, 'orderby' => $orderby ) );
		echo '<div class="apc-grid apc-grid--products apc-grid--products-v3">';
		if ( $products ) {
			foreach ( $products as $product ) { apc_v3_render_product_card( $product ); }
		} else {
			foreach ( array_slice( apc_v3_get_demo_products(), 0, $limit ) as $fallback ) { apc_v3_render_product_card( null, $fallback ); }
		}
		echo '</div>';
	}
}

class Apc_Category_Grid_Widget extends Apc_Base_Widget {
	public function get_name(): string { return 'apc_category_grid'; }
	public function get_title(): string { return __( 'Ambas Category Grid', 'ambas-premium-commerce-v3' ); }
	public function get_icon(): string { return 'eicon-gallery-grid'; }
	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => __( 'Categories', 'ambas-premium-commerce-v3' ) ) );
		$this->add_control( 'limit', array( 'label' => __( 'Limit', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::NUMBER, 'default' => 8, 'min' => 2, 'max' => 16 ) );
		$this->end_controls_section();
	}
	protected function render(): void {
		$limit = absint( $this->get_settings_for_display( 'limit' ) );
		$shop  = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
		echo '<div class="apc-grid apc-grid--categories apc-v3-category-grid">';
		$terms = taxonomy_exists( 'product_cat' ) ? get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => false, 'number' => $limit, 'parent' => 0 ) ) : array();
		if ( ! empty( $terms ) && ! is_wp_error( $terms ) ) {
			foreach ( $terms as $term ) { printf( '<a class="apc-category-tile" href="%s"><span>%s</span><strong>%s</strong><em>%s</em></a>', esc_url( get_term_link( $term ) ), esc_html( apc_v3_icon( 'grocery' ) ), esc_html( $term->name ), esc_html( number_format_i18n( $term->count ) ) ); }
		} else {
			foreach ( array_slice( apc_v3_get_demo_categories(), 0, $limit ) as $cat ) { printf( '<a class="apc-category-tile" href="%s"><span>%s</span><strong>%s</strong><em>%s</em></a>', esc_url( $shop ), esc_html( $cat['icon'] ), esc_html( $cat['name'] ), esc_html( $cat['count'] ) ); }
		}
		echo '</div>';
	}
}

class Apc_Banner_Widget extends Apc_Base_Widget {
	public function get_name(): string { return 'apc_banner'; }
	public function get_title(): string { return __( 'Ambas Banner', 'ambas-premium-commerce-v3' ); }
	public function get_icon(): string { return 'eicon-call-to-action'; }
	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => __( 'Banner', 'ambas-premium-commerce-v3' ) ) );
		$this->add_control( 'icon', array( 'label' => __( 'Icon', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXT, 'default' => '🥬' ) );
		$this->add_control( 'title', array( 'label' => __( 'Title', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXT, 'default' => 'Fresh Veg Weekend' ) );
		$this->add_control( 'text', array( 'label' => __( 'Text', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXT, 'default' => 'Up to 30% off selected fresh produce' ) );
		$this->add_control( 'url', array( 'label' => __( 'URL', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::URL, 'default' => array( 'url' => home_url( '/' ) ) ) );
		$this->end_controls_section();
	}
	protected function render(): void {
		$s = $this->get_settings_for_display();
		$url = ! empty( $s['url']['url'] ) ? $s['url']['url'] : home_url( '/' );
		printf( '<a class="apc-v3-banner apc-v3-banner--fresh" href="%s"><span>%s</span><div><b>%s</b><em>%s</em></div></a>', esc_url( $url ), esc_html( $s['icon'] ), esc_html( $s['title'] ), esc_html( $s['text'] ) );
	}
}

class Apc_Newsletter_Widget extends Apc_Base_Widget {
	public function get_name(): string { return 'apc_newsletter'; }
	public function get_title(): string { return __( 'Ambas Newsletter', 'ambas-premium-commerce-v3' ); }
	public function get_icon(): string { return 'eicon-mail'; }
	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => __( 'Newsletter', 'ambas-premium-commerce-v3' ) ) );
		$this->add_control( 'title', array( 'label' => __( 'Title', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXT, 'default' => 'Get £5 off your first order' ) );
		$this->add_control( 'text', array( 'label' => __( 'Text', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXT, 'default' => 'Sign up for weekly deals and new arrivals.' ) );
		$this->end_controls_section();
	}
	protected function render(): void {
		$s = $this->get_settings_for_display();
		?>
		<section class="apc-newsletter apc-newsletter--v3"><div><span><?php esc_html_e( 'Weekly offers', 'ambas-premium-commerce-v3' ); ?></span><h2><?php echo esc_html( $s['title'] ); ?></h2><p><?php echo esc_html( $s['text'] ); ?></p></div><form><input type="email" placeholder="<?php esc_attr_e( 'Your email address', 'ambas-premium-commerce-v3' ); ?>"><button class="button" type="submit"><?php esc_html_e( 'Subscribe', 'ambas-premium-commerce-v3' ); ?></button></form></section>
		<?php
	}
}

class Apc_FAQ_Widget extends Apc_Base_Widget {
	public function get_name(): string { return 'apc_faq'; }
	public function get_title(): string { return __( 'Ambas FAQ', 'ambas-premium-commerce-v3' ); }
	public function get_icon(): string { return 'eicon-help-o'; }
	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => __( 'FAQ', 'ambas-premium-commerce-v3' ) ) );
		$this->add_control( 'question', array( 'label' => __( 'Question', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXT, 'default' => 'Do you offer same day delivery?' ) );
		$this->add_control( 'answer', array( 'label' => __( 'Answer', 'ambas-premium-commerce-v3' ), 'type' => Controls_Manager::TEXTAREA, 'default' => 'Yes, local delivery can be configured inside WooCommerce shipping zones.' ) );
		$this->end_controls_section();
	}
	protected function render(): void {
		$s = $this->get_settings_for_display();
		printf( '<details class="apc-faq"><summary>%s</summary><p>%s</p></details>', esc_html( $s['question'] ), esc_html( $s['answer'] ) );
	}
}
