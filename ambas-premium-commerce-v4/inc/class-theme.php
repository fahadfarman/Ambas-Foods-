<?php
/**
 * Theme bootstrap.
 *
 * @package AmbasPremiumCommerceV3
 */

namespace AmbasPremiumCommerceV3;

defined( 'ABSPATH' ) || exit;

final class Theme {
	private static ?Theme $instance = null;

	public static function instance(): Theme {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		add_action( 'after_setup_theme', array( $this, 'setup' ) );
		add_action( 'widgets_init', array( $this, 'widgets' ) );
		add_filter( 'body_class', array( $this, 'body_classes' ) );
		add_filter( 'template_include', array( $this, 'force_woocommerce_archives' ), 9999 );
		add_filter( 'upload_mimes', array( $this, 'safe_mimes' ) );
		add_action( 'after_switch_theme', array( $this, 'create_starter_pages' ) );
		add_action( 'init', array( $this, 'maybe_seed_demo_category_products' ), 25 );
	}

	public function setup(): void {
		load_theme_textdomain( 'ambas-premium-commerce-v3', APC_V3_DIR . 'languages' );

		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'wp-block-styles' );
		add_theme_support( 'align-wide' );
		add_theme_support( 'automatic-feed-links' );
		add_theme_support( 'custom-logo', array( 'height' => 96, 'width' => 240, 'flex-height' => true, 'flex-width' => true ) );
		add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
		add_theme_support( 'editor-styles' );
		add_editor_style( 'assets/css/theme.css' );

		add_theme_support(
			'woocommerce',
			array(
				'thumbnail_image_width' => 420,
				'single_image_width'    => 760,
				'product_grid'          => array(
					'default_rows'    => 4,
					'min_rows'        => 1,
					'max_rows'        => 8,
					'default_columns' => 4,
					'min_columns'     => 2,
					'max_columns'     => 5,
				),
			)
		);
		add_theme_support( 'wc-product-gallery-zoom' );
		add_theme_support( 'wc-product-gallery-lightbox' );
		add_theme_support( 'wc-product-gallery-slider' );

		register_nav_menus(
			array(
				'primary'    => __( 'Primary Menu', 'ambas-premium-commerce-v3' ),
				'categories' => __( 'Green Category Menu', 'ambas-premium-commerce-v3' ),
				'footer'     => __( 'Footer Menu', 'ambas-premium-commerce-v3' ),
			)
		);
	}

	public function widgets(): void {
		$sidebars = array(
			'shop-sidebar'   => __( 'Shop Sidebar Filters', 'ambas-premium-commerce-v3' ),
			'footer-one'     => __( 'Footer Column 1', 'ambas-premium-commerce-v3' ),
			'footer-two'     => __( 'Footer Column 2', 'ambas-premium-commerce-v3' ),
			'footer-three'   => __( 'Footer Column 3', 'ambas-premium-commerce-v3' ),
			'footer-four'    => __( 'Footer Column 4', 'ambas-premium-commerce-v3' ),
			'product-after'  => __( 'After Product Summary', 'ambas-premium-commerce-v3' ),
		);

		foreach ( $sidebars as $id => $name ) {
			register_sidebar(
				array(
					'name'          => $name,
					'id'            => $id,
					'before_widget' => '<section id="%1$s" class="widget %2$s">',
					'after_widget'  => '</section>',
					'before_title'  => '<h2 class="widget-title">',
					'after_title'   => '</h2>',
				)
			);
		}
	}


	public function force_woocommerce_archives( string $template ): string {
		if ( is_admin() ) {
			return $template;
		}

		if (
			function_exists( 'is_shop' )
			&& ( is_shop() || is_product_category() || is_product_tag() || is_post_type_archive( 'product' ) )
		) {
			$theme_template = APC_V3_DIR . 'woocommerce/archive-product.php';
			if ( file_exists( $theme_template ) ) {
				return $theme_template;
			}
		}

		return $template;
	}


	public function body_classes( array $classes ): array {
		$classes[] = 'apc-v3';
		if ( function_exists( 'is_woocommerce' ) && is_woocommerce() ) {
			$classes[] = 'apc-woocommerce';
		}
		if ( 'yes' === get_theme_mod( 'apc_v3_dark_mode', 'no' ) ) {
			$classes[] = 'apc-dark-mode';
		}
		return $classes;
	}


	public function create_starter_pages(): void {
		$pages = array(
			'home'        => array( 'title' => __( 'Home', 'ambas-premium-commerce-v3' ), 'template' => '' ),
			'wishlist'    => array( 'title' => __( 'Wishlist', 'ambas-premium-commerce-v3' ), 'template' => 'templates/template-wishlist.php' ),
			'compare'     => array( 'title' => __( 'Compare', 'ambas-premium-commerce-v3' ), 'template' => 'templates/template-compare.php' ),
			'track-order' => array( 'title' => __( 'Track Order', 'ambas-premium-commerce-v3' ), 'template' => 'templates/template-order-tracking.php' ),
		);

		foreach ( $pages as $slug => $page ) {
			$existing = get_page_by_path( $slug );
			if ( $existing instanceof \WP_Post ) {
				continue;
			}
			$page_id = wp_insert_post(
				array(
					'post_title'   => sanitize_text_field( $page['title'] ),
					'post_name'    => sanitize_title( $slug ),
					'post_status'  => 'publish',
					'post_type'    => 'page',
					'post_content' => '',
				),
				true
			);
			if ( ! is_wp_error( $page_id ) && $page['template'] ) {
				update_post_meta( $page_id, '_wp_page_template', sanitize_text_field( $page['template'] ) );
			}
		}

		$front = get_page_by_path( 'home' );
		if ( $front instanceof \WP_Post && ! get_option( 'page_on_front' ) ) {
			update_option( 'show_on_front', 'page' );
			update_option( 'page_on_front', (int) $front->ID );
		}

		$this->seed_demo_category_products();
	}


	public function maybe_seed_demo_category_products(): void {
		if ( is_admin() || current_user_can( 'manage_options' ) ) {
			$this->seed_demo_category_products();
		}
	}

	private function seed_demo_category_products(): void {
		if ( ! class_exists( 'WooCommerce' ) || ! taxonomy_exists( 'product_cat' ) || ! post_type_exists( 'product' ) || ! function_exists( 'apc_v3_required_category_tree' ) ) {
			return;
		}

		if ( '4.4.0' === get_option( 'apc_v3_demo_category_products_seeded_version', '' ) ) {
			return;
		}

		$root_descriptions = array(
			'Daily Groceries'    => 'Everyday oils, ghee, condiments, pantry essentials, store cupboard lines, sweets and snacks.',
			'Chilled and Frozen' => 'Chilled foods, dairy, eggs and frozen family favourites.',
			'Rice and Lentils'   => 'Flour, rice, lentils and pulses for daily Asian cooking.',
			'Spice Bazaar'       => 'Ground, whole, boxed, organic and seasoning products from your favourite brands.',
			'Butcher Shop'       => 'Fresh halal mutton, lamb, chicken and beef.',
			'Drinks'             => 'Fizzy drinks, soft drinks and juices for every occasion.',
			'Fresh Corner'       => 'Fresh fruit and vegetables selected for daily shopping.',
			'Home Essentials'    => 'Grooming, skincare and household essentials.',
			'Crockery'           => 'Crockery and kitchen essentials for the home.',
		);

		$brands = array( 'Shah Jee', 'Rajah', 'Regal', 'East End', 'National', 'Laziza', 'Heera', 'Royal', 'Shan' );
		if ( taxonomy_exists( 'pa_brand' ) ) {
			foreach ( $brands as $brand ) {
				if ( ! term_exists( $brand, 'pa_brand' ) ) {
					wp_insert_term( $brand, 'pa_brand' );
				}
			}
		}

		$products_by_subcategory = array(
			'Oil and Ghee Condiments' => array( 'KTC Pure Butter Ghee 1kg', 'East End Mustard Oil 500ml', 'Heera Cooking Oil 1L', 'Laziza Mixed Pickle 330g' ),
			'Pantry Essential' => array( 'Heera Sugar 1kg', 'National Iodised Salt 750g', 'East End Corn Flour 500g', 'Royal Baking Powder 100g' ),
			'Storecupboard' => array( 'Regal Chick Peas Tin 400g', 'East End Chopped Tomatoes 400g', 'Heera Coconut Milk 400ml', 'Laziza Vermicelli 150g' ),
			'Sweets and Snacks' => array( 'Soan Papdi 250g', 'Gulab Jamun Mix 200g', 'Spicy Bombay Mix 300g', 'Sweet Buns Soft & Fluffy 930g' ),
			'Chilled' => array( 'Fresh Paneer 500g', 'Chicken Tikka Pieces 500g', 'Garlic Naan 4 Pack', 'Chilled Samosa Pack' ),
			'Dairy and Eggs' => array( 'Whole Milk Yogurt 470g', 'Salted Butter 250g', 'Free Range Eggs 12 Pack', 'Lassi Natural 1L' ),
			'Frozen' => array( 'Frozen Paratha Family Pack', 'Frozen Okra 700g', 'Frozen Mango Pulp 850g', 'Frozen Chicken Nuggets 1kg' ),
			'Flour' => array( 'Chapatti Atta 10kg', 'Self Raising Flour 1.5kg', 'Gram Flour Besan 1kg', 'Rice Flour 500g' ),
			'Lentils and Pulses' => array( 'Heera Urid Dall Washed 1kg', 'Chana Dal 1kg', 'Red Lentils 1kg', 'Jumbo Chickpeas 1kg' ),
			'Boxed Spices' => array( 'Shan Biryani Masala 50g', 'Laziza Kheer Mix 155g', 'National Karahi Masala 50g', 'Shan Chaat Masala 100g' ),
			'Ground, Whole and Herbal' => array( 'Rajah Ground Black Pepper 400g', 'Rajah Whole Black Peppercorns 100g', 'East End Cumin Seeds 100g', 'Shah Jee Phakki Mixed Herbs 200g' ),
			'Organic and Gluten Free' => array( 'East End Organic Turmeric Powder 100g', 'Organic Coriander Powder 100g', 'Gluten Free Gram Flour 1kg', 'Organic Cumin Powder 100g' ),
			'Salt and Seasoning' => array( 'National Salt & Seasoning Chaat Masala 100g', 'Regal Chilli Sauce Hot & Spicy 280g', 'Garlic & Ginger Paste 350g', 'Shan Garam Masala Powder 100g' ),
			'Mutton' => array( 'Halal Diced Mutton 1kg', 'Mutton Leg Pieces 1kg', 'Mutton Mince 1kg', 'Mutton Chops 1kg' ),
			'Lamb' => array( 'Lamb Tikka Cubes 1kg', 'Lamb Mince 1kg', 'Lamb Shoulder 1kg', 'Lamb Chops 1kg' ),
			'Chicken' => array( 'Halal Chicken Breast 1kg', 'Whole Chicken 1.5kg', 'Chicken Wings 1kg', 'Chicken Tikka Pieces 1kg' ),
			'Beef' => array( 'Beef Mince 1kg', 'Beef Cubes 1kg', 'Beef Steak 1kg', 'Beef Burgers 6 Pack' ),
			'Fizzy Drinks' => array( 'Pakola Cream Soda 250ml', 'Rubicon Mango Can 330ml', 'Pepsi 1.5L', '7Up Bottle 1.5L' ),
			'Soft Drinks' => array( 'Still Water 6 Pack', 'Mango Lassi 1L', 'Rose Milk Drink 250ml', 'Vimto Bottle 725ml' ),
			'Juices' => array( 'Mango Juice 1L', 'Guava Juice 1L', 'Orange Juice 1L', 'Apple Juice 1L' ),
			'Fresh Fruit' => array( 'Fresh Mangoes Box', 'Bananas 1kg', 'Apples 1kg', 'Fresh Dates 500g' ),
			'Fresh Vegetables' => array( 'Fresh Tomatoes 1kg', 'Green Chillies 100g', 'Fresh Coriander Bunch', 'Fresh Okra 500g' ),
			'Grooming and Skincare' => array( 'Mahogany Hair Colour', 'Herbal Soap 100g', 'Coconut Hair Oil 200ml', 'Face Cream 100ml' ),
			'Household' => array( 'Kitchen Roll 2 Pack', 'Dish Wash Liquid 500ml', 'Laundry Powder 2kg', 'Food Storage Bags 50 Pack' ),
			'Crockery' => array( 'Dinner Plate Set 6pc', 'Tea Cup Set 6pc', 'Serving Bowl Large', 'Stainless Spoon Set' ),
		);

		$prices = array( '0.79', '0.99', '1.49', '1.79', '1.89', '1.99', '2.19', '2.24', '2.29', '2.49', '2.99', '3.19', '3.49', '4.99', '5.99', '6.49', '7.99', '8.49', '8.99' );
		$tree   = apc_v3_required_category_tree();

		foreach ( $tree as $parent_name => $children ) {
			$parent_term = term_exists( $parent_name, 'product_cat' );
			if ( 0 === $parent_term || null === $parent_term ) {
				$parent_term = wp_insert_term(
					sanitize_text_field( $parent_name ),
					'product_cat',
					array( 'description' => sanitize_text_field( $root_descriptions[ $parent_name ] ?? '' ) )
				);
			}

			if ( is_wp_error( $parent_term ) ) {
				continue;
			}

			$parent_id = is_array( $parent_term ) ? absint( $parent_term['term_id'] ) : absint( $parent_term );
			if ( ! empty( $root_descriptions[ $parent_name ] ) ) {
				wp_update_term( $parent_id, 'product_cat', array( 'description' => sanitize_text_field( $root_descriptions[ $parent_name ] ) ) );
			}

			$subcategory_names = $children ? $children : array( $parent_name );

			foreach ( $subcategory_names as $child_name ) {
				$child_term = $child_name === $parent_name ? array( 'term_id' => $parent_id ) : term_exists( $child_name, 'product_cat' );
				if ( ( 0 === $child_term || null === $child_term ) && $child_name !== $parent_name ) {
					$child_term = wp_insert_term(
						sanitize_text_field( $child_name ),
						'product_cat',
						array(
							'parent'      => $parent_id,
							'description' => sanitize_text_field( $child_name . ' products in ' . $parent_name . '.' ),
						)
					);
				}

				if ( is_wp_error( $child_term ) ) {
					continue;
				}

				$child_id = is_array( $child_term ) ? absint( $child_term['term_id'] ) : absint( $child_term );
				$product_names = $products_by_subcategory[ $child_name ] ?? array( $child_name . ' Premium Pack', $child_name . ' Family Size', $child_name . ' Best Seller', $child_name . ' Value Pack' );

				foreach ( $product_names as $index => $product_name ) {
					$existing = get_page_by_title( $product_name, OBJECT, 'product' );
					if ( $existing instanceof \WP_Post ) {
						wp_set_object_terms( (int) $existing->ID, array( $parent_id, $child_id ), 'product_cat', true );
						continue;
					}

					$product = new \WC_Product_Simple();
					$product->set_name( sanitize_text_field( $product_name ) );
					$product->set_status( 'publish' );
					$product->set_catalog_visibility( 'visible' );
					$price = $prices[ ( $index + strlen( $product_name ) ) % count( $prices ) ];
					$product->set_regular_price( wc_format_decimal( $price ) );
					$product->set_price( wc_format_decimal( $price ) );
					$product->set_manage_stock( true );
					$product->set_stock_quantity( 18 + ( $index * 7 ) );
					$product->set_stock_status( 'instock' );
					$product->set_weight( wc_format_decimal( $index % 2 ? '0.5' : '1' ) );
					$product->set_short_description( sanitize_text_field( 'Fresh ' . $product_name . ' for ' . $parent_name . '.' ) );
					$product->set_description( sanitize_text_field( 'This product was added so the category page displays a complete premium mockup-style WooCommerce grid. Replace with real Ambas Foods catalogue data.' ) );
					$product_id = $product->save();

					if ( $product_id ) {
						wp_set_object_terms( (int) $product_id, array( $parent_id, $child_id ), 'product_cat', true );
						if ( taxonomy_exists( 'pa_brand' ) ) {
							wp_set_object_terms( (int) $product_id, $brands[ $index % count( $brands ) ], 'pa_brand', true );
						}
						if ( taxonomy_exists( 'product_tag' ) ) {
							wp_set_object_terms( (int) $product_id, array( 'in-stock', 'family-size' ), 'product_tag', true );
						}
					}
				}
			}
		}

		update_option( 'apc_v3_demo_category_products_seeded_version', '4.4.0', false );
	}

	public function safe_mimes( array $mimes ): array {
		$mimes['webp'] = 'image/webp';
		return $mimes;
	}
}
