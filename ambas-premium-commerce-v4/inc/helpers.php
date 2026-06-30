<?php
/**
 * Helper functions for Ambas Premium Commerce V4 Reference Match.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;


if ( ! function_exists( 'apc_v3_required_category_tree' ) ) {
	function apc_v3_required_category_tree(): array {
		return array(
			'Daily Groceries' => array( 'Oil and Ghee Condiments', 'Pantry Essential', 'Storecupboard', 'Sweets and Snacks' ),
			'Chilled and Frozen' => array( 'Chilled', 'Dairy and Eggs', 'Frozen' ),
			'Rice and Lentils' => array( 'Flour', 'Lentils and Pulses' ),
			'Spice Bazaar' => array( 'Boxed Spices', 'Ground, Whole and Herbal', 'Organic and Gluten Free', 'Salt and Seasoning' ),
			'Butcher Shop' => array( 'Mutton', 'Lamb', 'Chicken', 'Beef' ),
			'Drinks' => array( 'Fizzy Drinks', 'Soft Drinks', 'Juices' ),
			'Fresh Corner' => array( 'Fresh Fruit', 'Fresh Vegetables' ),
			'Home Essentials' => array( 'Grooming and Skincare', 'Household' ),
			'Crockery' => array(),
		);
	}
}

if ( ! function_exists( 'apc_v3_get_term_by_name_or_slug' ) ) {
	function apc_v3_get_term_by_name_or_slug( string $name ) {
		if ( ! taxonomy_exists( 'product_cat' ) ) {
			return null;
		}
		$term = get_term_by( 'name', $name, 'product_cat' );
		if ( $term instanceof WP_Term ) {
			return $term;
		}
		$term = get_term_by( 'slug', sanitize_title( $name ), 'product_cat' );
		return $term instanceof WP_Term ? $term : null;
	}
}

if ( ! function_exists( 'apc_v3_current_category_children' ) ) {
	function apc_v3_current_category_children( $term ): array {
		if ( ! taxonomy_exists( 'product_cat' ) ) {
			return array();
		}
		if ( ! $term instanceof WP_Term ) {
			return apc_v3_get_product_categories( 12, 0 );
		}

		$children = get_terms(
			array(
				'taxonomy'   => 'product_cat',
				'hide_empty' => false,
				'parent'     => (int) $term->term_id,
				'orderby'    => 'menu_order',
				'order'      => 'ASC',
			)
		);
		if ( ! is_wp_error( $children ) && $children ) {
			return array_values( $children );
		}

		if ( $term->parent ) {
			$siblings = get_terms(
				array(
					'taxonomy'   => 'product_cat',
					'hide_empty' => false,
					'parent'     => (int) $term->parent,
					'orderby'    => 'menu_order',
					'order'      => 'ASC',
				)
			);
			return ! is_wp_error( $siblings ) ? array_values( $siblings ) : array();
		}

		return array();
	}
}

if ( ! function_exists( 'apc_v3_category_description_fallback' ) ) {
	function apc_v3_category_description_fallback( string $name ): string {
		$name_lc = strtolower( $name );
		if ( false !== strpos( $name_lc, 'spice' ) ) {
			return __( 'Ground, whole & boxed spices from your favourite brands', 'ambas-premium-commerce-v3' );
		}
		if ( false !== strpos( $name_lc, 'butcher' ) || false !== strpos( $name_lc, 'mutton' ) || false !== strpos( $name_lc, 'lamb' ) || false !== strpos( $name_lc, 'chicken' ) || false !== strpos( $name_lc, 'beef' ) ) {
			return __( 'Fresh halal meat prepared for your daily cooking', 'ambas-premium-commerce-v3' );
		}
		if ( false !== strpos( $name_lc, 'rice' ) || false !== strpos( $name_lc, 'lentil' ) || false !== strpos( $name_lc, 'flour' ) ) {
			return __( 'Rice, flour, lentils and pulses for everyday Asian cooking', 'ambas-premium-commerce-v3' );
		}
		if ( false !== strpos( $name_lc, 'chilled' ) || false !== strpos( $name_lc, 'frozen' ) ) {
			return __( 'Chilled, dairy and frozen family favourites', 'ambas-premium-commerce-v3' );
		}
		if ( false !== strpos( $name_lc, 'drink' ) || false !== strpos( $name_lc, 'juice' ) ) {
			return __( 'Fizzy drinks, soft drinks and juices for every occasion', 'ambas-premium-commerce-v3' );
		}
		if ( false !== strpos( $name_lc, 'fresh' ) ) {
			return __( 'Fresh fruit and vegetables selected for daily shopping', 'ambas-premium-commerce-v3' );
		}
		if ( false !== strpos( $name_lc, 'home' ) || false !== strpos( $name_lc, 'house' ) || false !== strpos( $name_lc, 'grooming' ) ) {
			return __( 'Grooming, skincare and household essentials', 'ambas-premium-commerce-v3' );
		}
		return __( 'Browse fresh groceries, household essentials and family favourites', 'ambas-premium-commerce-v3' );
	}
}

if ( ! function_exists( 'apc_v3_mockup_category_icon' ) ) {
	function apc_v3_mockup_category_icon( string $name ): string {
		$name = strtolower( $name );
		if ( false !== strpos( $name, 'spice' ) || false !== strpos( $name, 'masala' ) || false !== strpos( $name, 'seasoning' ) || false !== strpos( $name, 'herbal' ) ) {
			return '🌶️';
		}
		if ( false !== strpos( $name, 'meat' ) || false !== strpos( $name, 'butcher' ) || false !== strpos( $name, 'mutton' ) || false !== strpos( $name, 'lamb' ) || false !== strpos( $name, 'chicken' ) || false !== strpos( $name, 'beef' ) ) {
			return '🥩';
		}
		if ( false !== strpos( $name, 'rice' ) || false !== strpos( $name, 'lentil' ) || false !== strpos( $name, 'pulse' ) || false !== strpos( $name, 'flour' ) ) {
			return '🍚';
		}
		if ( false !== strpos( $name, 'frozen' ) || false !== strpos( $name, 'chilled' ) || false !== strpos( $name, 'dairy' ) || false !== strpos( $name, 'egg' ) ) {
			return '🧊';
		}
		if ( false !== strpos( $name, 'drink' ) || false !== strpos( $name, 'juice' ) || false !== strpos( $name, 'fizzy' ) || false !== strpos( $name, 'soft drink' ) ) {
			return '🥤';
		}
		if ( false !== strpos( $name, 'fresh' ) || false !== strpos( $name, 'fruit' ) || false !== strpos( $name, 'vegetable' ) ) {
			return '🍅';
		}
		if ( false !== strpos( $name, 'home' ) || false !== strpos( $name, 'house' ) || false !== strpos( $name, 'skin' ) || false !== strpos( $name, 'grooming' ) ) {
			return '🏡';
		}
		if ( false !== strpos( $name, 'crockery' ) ) {
			return '🍽️';
		}
		if ( false !== strpos( $name, 'sweet' ) || false !== strpos( $name, 'snack' ) ) {
			return '🍬';
		}
		if ( false !== strpos( $name, 'oil' ) || false !== strpos( $name, 'ghee' ) ) {
			return '🛢️';
		}
		return '🧂';
	}
}



if ( ! function_exists( 'apc_v3_find_exact_category_term' ) ) {
	function apc_v3_find_exact_category_term( string $name ) {
		if ( ! taxonomy_exists( 'product_cat' ) ) {
			return null;
		}

		$term = get_term_by( 'name', $name, 'product_cat' );
		if ( $term instanceof WP_Term ) {
			return $term;
		}

		$term = get_term_by( 'slug', sanitize_title( $name ), 'product_cat' );
		return $term instanceof WP_Term ? $term : null;
	}
}

if ( ! function_exists( 'apc_v3_get_category_context' ) ) {
	function apc_v3_get_category_context( $queried_term ): array {
		$context = array(
			'parent'   => null,
			'children' => array(),
			'title'    => '',
		);

		if ( ! taxonomy_exists( 'product_cat' ) || ! function_exists( 'apc_v3_required_category_tree' ) ) {
			return $context;
		}

		$tree = apc_v3_required_category_tree();

		if ( $queried_term instanceof WP_Term && 'product_cat' === $queried_term->taxonomy ) {
			$parent = $queried_term->parent ? get_term( (int) $queried_term->parent, 'product_cat' ) : $queried_term;
			if ( $parent instanceof WP_Term && ! is_wp_error( $parent ) ) {
				$context['parent'] = $parent;
				$context['title']  = $parent->name;
			}
		}

		if ( ! $context['parent'] ) {
			foreach ( array_keys( $tree ) as $parent_name ) {
				$parent = apc_v3_find_exact_category_term( $parent_name );
				if ( $parent instanceof WP_Term ) {
					$context['parent'] = $parent;
					$context['title']  = $parent->name;
					break;
				}
			}
		}

		if ( $context['parent'] instanceof WP_Term ) {
			$parent_name = $context['parent']->name;
			$children_names = $tree[ $parent_name ] ?? array();

			if ( ! $children_names ) {
				$context['children'] = array();
				return $context;
			}

			foreach ( $children_names as $child_name ) {
				$child = apc_v3_find_exact_category_term( $child_name );
				if ( $child instanceof WP_Term && (int) $child->parent === (int) $context['parent']->term_id ) {
					$context['children'][] = $child;
				}
			}

			if ( ! $context['children'] ) {
				$children = get_terms(
					array(
						'taxonomy'   => 'product_cat',
						'hide_empty' => false,
						'parent'     => (int) $context['parent']->term_id,
						'orderby'    => 'menu_order',
						'order'      => 'ASC',
					)
				);
				if ( ! is_wp_error( $children ) && $children ) {
					$context['children'] = array_values( $children );
				}
			}
		}

		return $context;
	}
}


if ( ! function_exists( 'apc_v3_clean_phone' ) ) {
	function apc_v3_clean_phone( string $phone ): string {
		return preg_replace( '/[^0-9+]/', '', $phone );
	}
}

if ( ! function_exists( 'apc_v3_get_option' ) ) {
	function apc_v3_get_option( string $key, $default = '' ) {
		return get_theme_mod( 'apc_v3_' . $key, $default );
	}
}

if ( ! function_exists( 'apc_v3_brand_logo' ) ) {
	function apc_v3_brand_logo(): void {
		?>
		<a class="apc-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>">
			<?php if ( has_custom_logo() ) : ?>
				<span class="apc-logo__image"><?php the_custom_logo(); ?></span>
			<?php else : ?>
				<span class="apc-logo__mark" aria-hidden="true">A</span>
				<span class="apc-logo__text"><strong><?php echo esc_html( apc_v3_get_option( 'brand_name', 'Ambas' ) ); ?></strong><em><?php echo esc_html( apc_v3_get_option( 'brand_subtitle', 'Foods' ) ); ?></em></span>
			<?php endif; ?>
		</a>
		<?php
	}
}

if ( ! function_exists( 'apc_v3_icon' ) ) {
	function apc_v3_icon( string $name ): string {
		$icons = array(
			'home'       => '🏠',
			'categories' => '🗂️',
			'search'     => '🔍',
			'wishlist'   => '♡',
			'account'    => '👤',
			'cart'       => '🛒',
			'location'   => '📍',
			'delivery'   => '🚚',
			'secure'     => '🔒',
			'halal'      => '☑️',
			'return'     => '↩️',
			'spice'      => '🌶️',
			'fresh'      => '🍅',
			'meat'       => '🥩',
			'frozen'     => '🧊',
			'rice'       => '🍚',
			'drink'      => '🥤',
			'homewares'  => '🏡',
			'grocery'    => '🧂',
			'box'        => '📦',
			'star'       => '★',
			'view'       => '👁',
			'compare'    => '⇄',
		);
		return $icons[ $name ] ?? '•';
	}
}

if ( ! function_exists( 'apc_v3_cart_count' ) ) {
	function apc_v3_cart_count(): int {
		if ( function_exists( 'WC' ) && WC()->cart ) {
			return (int) WC()->cart->get_cart_contents_count();
		}
		return 0;
	}
}

if ( ! function_exists( 'apc_v3_cart_url' ) ) {
	function apc_v3_cart_url(): string {
		return function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' );
	}
}

if ( ! function_exists( 'apc_v3_account_url' ) ) {
	function apc_v3_account_url(): string {
		return function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : home_url( '/my-account/' );
	}
}


if ( ! function_exists( 'apc_v3_product_placeholder' ) ) {
	function apc_v3_product_placeholder( string $icon = '' ): string {
		$icon = $icon ? $icon : apc_v3_icon( 'box' );
		return '<div class="apc-product-placeholder" aria-hidden="true"><span>' . esc_html( $icon ) . '</span></div>';
	}
}

if ( ! function_exists( 'apc_v3_get_demo_products' ) ) {
	function apc_v3_get_demo_products(): array {
		return array(
			array( 'brand' => 'Yaadgaar', 'name' => 'Sweet Buns — Soft & Fluffy, 930g', 'weight' => '930g', 'price' => '£1.79', 'old' => '', 'icon' => '🥐', 'rating' => '4.7', 'badge' => 'Best Seller', 'stock' => 'In stock — 42 left' ),
			array( 'brand' => 'Royal', 'name' => 'Elaichi Chai Unsweetened', 'weight' => '10 cups', 'price' => '£3.29', 'old' => '', 'icon' => '🍵', 'rating' => '4.3', 'badge' => '', 'stock' => 'In stock' ),
			array( 'brand' => 'East End', 'name' => 'Chopped Spinach 795g', 'weight' => '795g', 'price' => '£1.99', 'old' => '', 'icon' => '🥬', 'rating' => '4.6', 'badge' => '', 'stock' => 'Tomorrow' ),
			array( 'brand' => 'Glamorize', 'name' => 'Mahogany Hair Colour', 'weight' => '1 pack', 'price' => '£1.99', 'old' => '', 'icon' => '🧴', 'rating' => '4.2', 'badge' => '', 'stock' => 'Tomorrow' ),
			array( 'brand' => 'Shah Jee', 'name' => 'Phakki Mixed Herbs Spice Blend', 'weight' => '200g', 'price' => '£2.24', 'old' => '£2.49', 'icon' => '🌶️', 'rating' => '4.4', 'badge' => '-10%', 'stock' => 'In stock' ),
			array( 'brand' => 'Rajah', 'name' => 'Ground Black Pepper 400g', 'weight' => '400g', 'price' => '£3.19', 'old' => '', 'icon' => '🫙', 'rating' => '4.8', 'badge' => 'New', 'stock' => 'In stock' ),
			array( 'brand' => 'Regal', 'name' => 'Chilli Sauce — Hot & Spicy', 'weight' => '280g', 'price' => '£1.89', 'old' => '', 'icon' => '🥫', 'rating' => '4.1', 'badge' => '', 'stock' => 'In stock' ),
			array( 'brand' => 'Laziza', 'name' => 'Paya Masala — Twin Pack', 'weight' => '200g', 'price' => '£2.49', 'old' => '', 'icon' => '📦', 'rating' => '4.7', 'badge' => 'Out of stock', 'stock' => 'Out of stock' ),
		);
	}
}

if ( ! function_exists( 'apc_v3_get_demo_categories' ) ) {
	function apc_v3_get_demo_categories(): array {
		return array(
			array( 'name' => 'Daily Grocery', 'count' => '1,240', 'icon' => '🧂' ),
			array( 'name' => 'Chilled & Frozen', 'count' => '860', 'icon' => '🧊' ),
			array( 'name' => 'Rice & Lentils', 'count' => '410', 'icon' => '🍚' ),
			array( 'name' => 'Spice Bazaar', 'count' => '303', 'icon' => '🌶️' ),
			array( 'name' => 'Butcher Shop', 'count' => '80', 'icon' => '🥩' ),
			array( 'name' => 'Drinks', 'count' => '109', 'icon' => '🥤' ),
			array( 'name' => 'Fresh Corner', 'count' => '122', 'icon' => '🍅' ),
			array( 'name' => 'Home Essentials', 'count' => '235', 'icon' => '🏡' ),
		);
	}
}

if ( ! function_exists( 'apc_v3_get_product_categories' ) ) {
	function apc_v3_get_product_categories( int $limit = 12, int $parent = 0 ): array {
		if ( ! taxonomy_exists( 'product_cat' ) ) {
			return array();
		}
		$terms = get_terms(
			array(
				'taxonomy'   => 'product_cat',
				'hide_empty' => false,
				'number'     => $limit,
				'parent'     => $parent,
				'orderby'    => 'count',
				'order'      => 'DESC',
			)
		);
		if ( is_wp_error( $terms ) ) {
			return array();
		}
		return array_values(
			array_filter(
				$terms,
				static function ( $term ) {
					return $term instanceof WP_Term && 'uncategorized' !== $term->slug;
				}
			)
		);
	}
}


if ( ! function_exists( 'apc_v3_get_brand_terms' ) ) {
	function apc_v3_get_brand_terms( int $limit = 8 ): array {
		foreach ( array( 'product_brand', 'pa_brand', 'pwb-brand' ) as $taxonomy ) {
			if ( taxonomy_exists( $taxonomy ) ) {
				$terms = get_terms(
					array(
						'taxonomy'   => $taxonomy,
						'hide_empty' => true,
						'number'     => $limit,
						'orderby'    => 'count',
						'order'      => 'DESC',
					)
				);
				if ( ! is_wp_error( $terms ) && $terms ) {
					return array_values( $terms );
				}
			}
		}
		return array();
	}
}

if ( ! function_exists( 'apc_v3_get_brand_label_fallbacks' ) ) {
	function apc_v3_get_brand_label_fallbacks(): array {
		return array( 'Laziza', 'Heera', 'Shan', 'East End', 'Rajah', 'Regal', 'National', 'Royal' );
	}
}

if ( ! function_exists( 'apc_v3_render_brand_strip' ) ) {
	function apc_v3_render_brand_strip( array $terms, string $shop_url = '' ): void {
		$shop_url = $shop_url ?: ( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ) );
		echo '<div class="apc-brand-strip">';
		if ( $terms ) {
			foreach ( $terms as $term ) {
				$link = get_term_link( $term );
				if ( is_wp_error( $link ) ) {
					$link = $shop_url;
				}
				printf( '<a class="apc-brand-pill" href="%1$s">%2$s</a>', esc_url( $link ), esc_html( $term->name ) );
			}
		} else {
			foreach ( apc_v3_get_brand_label_fallbacks() as $brand ) {
				printf( '<a class="apc-brand-pill" href="%1$s">%2$s</a>', esc_url( $shop_url ), esc_html( $brand ) );
			}
		}
		echo '</div>';
	}
}

if ( ! function_exists( 'apc_v3_category_visual' ) ) {
	function apc_v3_category_visual( WP_Term $term, string $fallback = '🧂', string $size = 'woocommerce_thumbnail' ): string {
		$thumb_id = absint( get_term_meta( $term->term_id, 'thumbnail_id', true ) );
		if ( $thumb_id ) {
			return wp_get_attachment_image( $thumb_id, $size, false, array( 'loading' => 'lazy' ) );
		}
		return '<span aria-hidden="true">' . esc_html( $fallback ) . '</span>';
	}
}

if ( ! function_exists( 'apc_v3_product_measure' ) ) {
	function apc_v3_product_measure( WC_Product $product ): string {
		$attrs = array( 'pa_weight', 'pa_size', 'pa_pack-size', 'weight', 'size' );
		foreach ( $attrs as $attr ) {
			$value = $product->get_attribute( $attr );
			if ( $value ) {
				return wp_strip_all_tags( $value );
			}
		}
		$weight = $product->get_weight();
		if ( $weight ) {
			return wc_format_weight( (float) $weight );
		}
		return '';
	}
}

if ( ! function_exists( 'apc_v3_product_brand' ) ) {
	function apc_v3_product_brand( int $product_id, string $fallback = '' ): string {
		foreach ( array( 'product_brand', 'pa_brand', 'pwb-brand' ) as $taxonomy ) {
			if ( taxonomy_exists( $taxonomy ) ) {
				$terms = get_the_terms( $product_id, $taxonomy );
				if ( ! empty( $terms ) && ! is_wp_error( $terms ) ) {
					return $terms[0]->name;
				}
			}
		}
		$terms = get_the_terms( $product_id, 'product_cat' );
		return ( ! empty( $terms ) && ! is_wp_error( $terms ) ) ? $terms[0]->name : $fallback;
	}
}

if ( ! function_exists( 'apc_v3_render_product_card' ) ) {
	function apc_v3_render_product_card( $product = null, array $fallback = array() ): void {
		$is_wc_product = $product instanceof WC_Product;
		$fallback      = wp_parse_args(
			$fallback,
			array(
				'brand'  => '',
				'name'   => '',
				'weight' => '',
				'price'  => '',
				'old'    => '',
				'icon'   => '📦',
				'rating' => '',
				'badge'  => '',
				'stock'  => '',
			)
		);

		$product_id    = $is_wc_product ? $product->get_id() : 0;
		$title         = $is_wc_product ? $product->get_name() : $fallback['name'];
		$url           = $is_wc_product ? get_permalink( $product_id ) : '#';
		$price         = $is_wc_product ? $product->get_price_html() : esc_html( $fallback['price'] );
		$brand         = $is_wc_product ? apc_v3_product_brand( $product_id, $fallback['brand'] ) : $fallback['brand'];
		$measure       = $is_wc_product ? apc_v3_product_measure( $product ) : $fallback['weight'];
		$is_available  = ! $is_wc_product || $product->is_in_stock();
		$stock_text    = $is_wc_product ? ( $product->is_in_stock() ? __( 'In stock', 'ambas-premium-commerce-v3' ) : __( 'Out of stock', 'ambas-premium-commerce-v3' ) ) : $fallback['stock'];
		$badge         = $fallback['badge'];
		$cta_text      = __( '+ Add', 'ambas-premium-commerce-v3' );
		$rating_markup = '';

		if ( $is_wc_product && $product->get_average_rating() > 0 && function_exists( 'wc_get_rating_html' ) ) {
			$rating_markup = wc_get_rating_html( $product->get_average_rating(), $product->get_review_count() );
		} elseif ( $fallback['rating'] ) {
			$rating_markup = '<div class="apc-rating" aria-label="' . esc_attr( $fallback['rating'] ) . ' out of 5"><span>★★★★★</span> <em>' . esc_html( $fallback['rating'] ) . '</em></div>';
		}

		if ( $is_wc_product && $product->is_on_sale() ) {
			$regular_price = (float) $product->get_regular_price();
			$sale_price    = (float) $product->get_sale_price();
			if ( $regular_price > 0 && $sale_price > 0 && $sale_price < $regular_price ) {
				$discount = (int) round( ( ( $regular_price - $sale_price ) / $regular_price ) * 100 );
				$badge    = '-' . $discount . '%';
			} else {
				$badge = __( 'Sale', 'ambas-premium-commerce-v3' );
			}
		} elseif ( $is_wc_product && ! $product->is_in_stock() ) {
			$badge = __( 'Out of stock', 'ambas-premium-commerce-v3' );
		}

		if ( $is_wc_product ) {
			if ( $product->is_type( 'variable' ) ) {
				$cta_text = __( 'Choose options', 'ambas-premium-commerce-v3' );
			} elseif ( $product->is_type( 'grouped' ) ) {
				$cta_text = __( 'View bundle', 'ambas-premium-commerce-v3' );
			} elseif ( ! $product->is_in_stock() ) {
				$cta_text = __( 'Notify me', 'ambas-premium-commerce-v3' );
			}
		}

		$classes = 'apc-card apc-card--reference';
		?>
		<article <?php if ( $is_wc_product && function_exists( 'wc_product_class' ) ) { wc_product_class( $classes, $product ); } else { echo 'class="' . esc_attr( $classes ) . '"'; } ?> data-product-id="<?php echo esc_attr( (string) $product_id ); ?>">
			<div class="apc-card__media">
				<?php if ( $badge ) : ?>
					<span class="apc-badge <?php echo ( false !== stripos( $badge, 'out' ) ) ? 'is-muted' : ''; ?>"><?php echo esc_html( $badge ); ?></span>
				<?php endif; ?>
				<div class="apc-card__floating-actions">
					<button type="button" class="apc-icon-button apc-card__heart" data-apc-wishlist data-product-id="<?php echo esc_attr( (string) $product_id ); ?>" aria-label="<?php esc_attr_e( 'Add to wishlist', 'ambas-premium-commerce-v3' ); ?>">♡</button>
					<button type="button" class="apc-icon-button" data-apc-compare data-product-id="<?php echo esc_attr( (string) $product_id ); ?>" aria-label="<?php esc_attr_e( 'Compare product', 'ambas-premium-commerce-v3' ); ?>"><?php echo esc_html( apc_v3_icon( 'compare' ) ); ?></button>
					<button type="button" class="apc-icon-button" data-apc-quick-view data-product-id="<?php echo esc_attr( (string) $product_id ); ?>" aria-label="<?php esc_attr_e( 'Quick view', 'ambas-premium-commerce-v3' ); ?>"><?php echo esc_html( apc_v3_icon( 'view' ) ); ?></button>
				</div>
				<a class="apc-card__image-link" href="<?php echo esc_url( $url ); ?>" aria-label="<?php echo esc_attr( $title ); ?>">
					<?php
					if ( $is_wc_product && $product->get_image_id() ) {
						echo wp_kses_post( $product->get_image( 'woocommerce_thumbnail', array( 'loading' => 'lazy' ) ) );
					} else {
						echo wp_kses_post( apc_v3_product_placeholder( $fallback['icon'] ) );
					}
					?>
				</a>
			</div>
			<div class="apc-card__body">
				<?php if ( $brand ) : ?>
					<div class="apc-card__brand"><?php echo esc_html( $brand ); ?></div>
				<?php endif; ?>
				<h3 class="apc-card__title"><a href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( $title ); ?></a></h3>
				<?php if ( $measure ) : ?>
					<div class="apc-card__measure"><?php echo esc_html( $measure ); ?></div>
				<?php endif; ?>
				<?php if ( $rating_markup ) : ?>
					<?php echo wp_kses_post( $rating_markup ); ?>
				<?php endif; ?>
				<div class="apc-card__price"><?php echo wp_kses_post( $price ); ?> <?php if ( ! empty( $fallback['old'] ) ) : ?><del><?php echo esc_html( $fallback['old'] ); ?></del><?php endif; ?></div>
				<div class="apc-stock <?php echo ( false !== stripos( $stock_text, 'out' ) ) ? 'is-out' : ''; ?>"><span></span><?php echo esc_html( $stock_text ); ?></div>
				<div class="apc-card__actions apc-card__actions--enhanced">
					<?php if ( $is_wc_product && $product->is_type( 'simple' ) && $product->is_purchasable() && $is_available ) : ?>
						<div class="apc-card-qty" data-apc-qty><button type="button" data-apc-qty-minus aria-label="<?php esc_attr_e( 'Decrease quantity', 'ambas-premium-commerce-v3' ); ?>">−</button><input type="number" min="1" step="1" value="1" inputmode="numeric" aria-label="<?php esc_attr_e( 'Quantity', 'ambas-premium-commerce-v3' ); ?>"><button type="button" data-apc-qty-plus aria-label="<?php esc_attr_e( 'Increase quantity', 'ambas-premium-commerce-v3' ); ?>">+</button></div>
						<a href="<?php echo esc_url( $product->add_to_cart_url() ); ?>" data-quantity="1" class="button add_to_cart_button ajax_add_to_cart" data-product_id="<?php echo esc_attr( (string) $product_id ); ?>" data-product_sku="<?php echo esc_attr( $product->get_sku() ); ?>" rel="nofollow"><?php echo esc_html( $cta_text ); ?></a>
					<?php elseif ( $is_wc_product ) : ?>
						<a class="button" href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( $cta_text ); ?></a>
					<?php else : ?>
						<div class="apc-card-qty"><button type="button">−</button><input type="number" min="1" value="1"><button type="button">+</button></div><a class="button" href="#"><?php esc_html_e( '+ Add', 'ambas-premium-commerce-v3' ); ?></a>
					<?php endif; ?>
				</div>
			</div>
		</article>
		<?php
	}
}

if ( ! function_exists( 'apc_v3_get_products' ) ) {

	function apc_v3_get_products( array $args = array() ): array {
		if ( ! function_exists( 'wc_get_products' ) ) {
			return array();
		}
		$args = wp_parse_args(
			$args,
			array(
				'limit'  => 4,
				'status' => 'publish',
			)
		);
		return wc_get_products( $args );
	}
}

if ( ! function_exists( 'apc_v3_section_header' ) ) {
	function apc_v3_section_header( string $title, string $link = '', string $link_text = '' ): void {
		?>
		<div class="apc-section-head">
			<h2><?php echo esc_html( $title ); ?></h2>
			<?php if ( $link ) : ?>
				<a href="<?php echo esc_url( $link ); ?>"><?php echo esc_html( $link_text ? $link_text : __( 'See all →', 'ambas-premium-commerce-v3' ) ); ?></a>
			<?php endif; ?>
		</div>
		<?php
	}
}

if ( ! function_exists( 'apc_v3_render_category_carousel' ) ) {
	function apc_v3_render_category_carousel( array $terms, string $shop_url = '' ): void {
		$shop_url = $shop_url ?: ( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ) );
		?>
		<div class="apc-category-carousel" data-apc-carousel>
			<button type="button" class="apc-carousel-nav apc-carousel-prev" data-apc-carousel-prev aria-label="<?php esc_attr_e( 'Previous categories', 'ambas-premium-commerce-v3' ); ?>">‹</button>
			<div class="apc-category-track" data-apc-carousel-track>
				<?php if ( $terms ) : ?>
					<?php foreach ( $terms as $term ) : ?>
						<a class="apc-category-tile apc-category-tile--slider" href="<?php echo esc_url( get_term_link( $term ) ); ?>">
							<div class="apc-category-tile__image"><?php echo wp_kses_post( apc_v3_category_visual( $term ) ); ?></div>
							<strong><?php echo esc_html( $term->name ); ?></strong>
							<em><?php echo esc_html( number_format_i18n( (int) $term->count ) ); ?> <?php esc_html_e( 'items', 'ambas-premium-commerce-v3' ); ?></em>
						</a>
					<?php endforeach; ?>
				<?php else : ?>
					<?php foreach ( apc_v3_get_demo_categories() as $cat ) : ?>
						<a class="apc-category-tile apc-category-tile--slider" href="<?php echo esc_url( $shop_url ); ?>">
							<div class="apc-category-tile__image"><span aria-hidden="true"><?php echo esc_html( $cat['icon'] ); ?></span></div>
							<strong><?php echo esc_html( $cat['name'] ); ?></strong>
							<em><?php echo esc_html( $cat['count'] ); ?> <?php esc_html_e( 'items', 'ambas-premium-commerce-v3' ); ?></em>
						</a>
					<?php endforeach; ?>
				<?php endif; ?>
			</div>
			<button type="button" class="apc-carousel-nav apc-carousel-next" data-apc-carousel-next aria-label="<?php esc_attr_e( 'Next categories', 'ambas-premium-commerce-v3' ); ?>">›</button>
		</div>
		<?php
	}
}
