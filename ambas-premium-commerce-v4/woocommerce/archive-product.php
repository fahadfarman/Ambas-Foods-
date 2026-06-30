<?php
/**
 * Final WooCommerce product category/shop page.
 *
 * This is the default design for every product category page. It always renders:
 * 1. Category banner below breadcrumb.
 * 2. Left filter sidebar with subcategories, brands, price range, dietary and stock.
 * 3. Product grid, sorting, view switch and pagination.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;

get_header( 'shop' );

$term          = is_product_category() || is_product_tag() ? get_queried_object() : null;
$title         = woocommerce_page_title( false );
$description   = $term instanceof WP_Term ? term_description( $term ) : '';
$shop_url      = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
$context       = apc_v3_get_category_context( $term );
$active_parent = $context['parent'];
$subcats       = $context['children'];
$root_cats     = apc_v3_get_product_categories( 12, 0 );
$brands        = apc_v3_get_brand_terms( 7 );
$featured      = apc_v3_get_products( array( 'limit' => 3, 'featured' => true ) );
$tags          = taxonomy_exists( 'product_tag' ) ? get_terms( array( 'taxonomy' => 'product_tag', 'hide_empty' => true, 'number' => 12 ) ) : array();
$current_brand = isset( $_GET['apc_brand'] ) ? sanitize_text_field( wp_unslash( $_GET['apc_brand'] ) ) : '';
$delivery_msg  = apc_v3_get_option( 'free_delivery_text', 'Free delivery over £30' );

if ( is_wp_error( $tags ) ) {
	$tags = array();
}

if ( ! $subcats ) {
	$subcats = $root_cats;
}

$count_for_title = $term instanceof WP_Term ? (int) $term->count : 0;
$hero_title      = $term instanceof WP_Term ? $term->name : $title;
$hero_icon       = apc_v3_mockup_category_icon( $hero_title );
?>
<div class="apc-container apc-shop-page apc-shop-page--category-reference apc-shop-page--mockup-final apc-shop-page--v45 apc-shop-page--v46">
	<nav class="woocommerce-breadcrumb apc-breadcrumb apc-category-breadcrumb">
		<?php woocommerce_breadcrumb(); ?>
	</nav>

	<header class="apc-category-hero apc-category-hero--reference apc-category-hero--always">
		<div class="apc-category-hero__copy">
			<span class="apc-category-hero__count">
				<?php
				echo esc_html(
					$count_for_title
						? sprintf( _n( '%s item', '%s items', $count_for_title, 'ambas-premium-commerce-v3' ), number_format_i18n( $count_for_title ) )
						: __( 'Fresh range', 'ambas-premium-commerce-v3' )
				);
				?>
			</span>
			<h1><?php echo esc_html( $hero_title ); ?></h1>
			<p>
				<?php
				echo $description
					? esc_html( wp_trim_words( wp_strip_all_tags( $description ), 18 ) )
					: esc_html( apc_v3_category_description_fallback( $hero_title ) );
				?>
			</p>
		</div>
		<div class="apc-category-hero__art" aria-hidden="true">
			<?php echo $term instanceof WP_Term ? wp_kses_post( apc_v3_category_visual( $term, $hero_icon ) ) : esc_html( $hero_icon ); ?>
		</div>
	</header>

	<div class="apc-shop-layout apc-shop-layout--reference">
		<aside class="apc-filter-sidebar apc-filter-sidebar--reference apc-filter-sidebar--always" data-apc-filters>
			<button type="button" class="apc-filter-close" data-apc-filter-close aria-label="<?php esc_attr_e( 'Close filters', 'ambas-premium-commerce-v3' ); ?>">×</button>

			<section class="widget apc-filter-widget apc-filter-subcategories-reference">
				<h2 class="widget-title"><?php esc_html_e( 'Subcategories', 'ambas-premium-commerce-v3' ); ?></h2>
				<nav aria-label="<?php esc_attr_e( 'Product subcategories', 'ambas-premium-commerce-v3' ); ?>">
					<?php if ( $active_parent instanceof WP_Term ) : ?>
						<a class="<?php echo $term instanceof WP_Term && (int) $term->term_id === (int) $active_parent->term_id ? 'is-active' : ''; ?>" href="<?php echo esc_url( get_term_link( $active_parent ) ); ?>">
							<strong><?php echo esc_html( 'All ' . $active_parent->name ); ?></strong>
							<em><?php echo esc_html( number_format_i18n( (int) $active_parent->count ) ); ?></em>
						</a>
					<?php else : ?>
						<a class="<?php echo is_shop() ? 'is-active' : ''; ?>" href="<?php echo esc_url( $shop_url ); ?>">
							<strong><?php esc_html_e( 'All Products', 'ambas-premium-commerce-v3' ); ?></strong>
							<em><?php echo esc_html( number_format_i18n( (int) wp_count_posts( 'product' )->publish ) ); ?></em>
						</a>
					<?php endif; ?>

					<?php foreach ( $subcats as $cat ) : ?>
						<a class="<?php echo ( $term instanceof WP_Term && (int) $term->term_id === (int) $cat->term_id ) ? 'is-active' : ''; ?>" href="<?php echo esc_url( get_term_link( $cat ) ); ?>">
							<strong><?php echo esc_html( $cat->name ); ?></strong>
							<em><?php echo esc_html( number_format_i18n( (int) $cat->count ) ); ?></em>
						</a>
					<?php endforeach; ?>
				</nav>
			</section>

			<section class="widget apc-filter-widget apc-filter-checks-reference">
				<div class="apc-widget-title-row">
					<h2 class="widget-title"><?php esc_html_e( 'Brand', 'ambas-premium-commerce-v3' ); ?></h2>
					<a href="<?php echo esc_url( remove_query_arg( 'apc_brand' ) ); ?>"><?php esc_html_e( 'Clear', 'ambas-premium-commerce-v3' ); ?></a>
				</div>
				<?php if ( $brands ) : ?>
					<?php foreach ( $brands as $brand ) : ?>
						<label>
							<input type="checkbox" data-apc-filter-link="<?php echo esc_url( add_query_arg( 'apc_brand', $brand->slug ) ); ?>" <?php checked( $current_brand, $brand->slug ); ?>>
							<span><?php echo esc_html( $brand->name ); ?></span>
						</label>
					<?php endforeach; ?>
				<?php else : ?>
					<?php foreach ( apc_v3_get_brand_label_fallbacks() as $brand_name ) : ?>
						<label><input type="checkbox"> <span><?php echo esc_html( $brand_name ); ?></span></label>
					<?php endforeach; ?>
				<?php endif; ?>
			</section>

			<section class="widget apc-filter-widget apc-price-widget-reference">
				<h2 class="widget-title"><?php esc_html_e( 'Price Range', 'ambas-premium-commerce-v3' ); ?></h2>
				<form method="get" action="<?php echo esc_url( $term instanceof WP_Term ? get_term_link( $term ) : $shop_url ); ?>">
					<div class="apc-price-range-visual">
						<span>£0.50</span>
						<div><i></i></div>
						<span>£12.00</span>
					</div>
					<div class="apc-price-inputs">
						<label><span><?php esc_html_e( 'Min', 'ambas-premium-commerce-v3' ); ?></span><input type="number" name="min_price" min="0" step="1" value="<?php echo isset( $_GET['min_price'] ) ? esc_attr( absint( wp_unslash( $_GET['min_price'] ) ) ) : ''; ?>" placeholder="0"></label>
						<label><span><?php esc_html_e( 'Max', 'ambas-premium-commerce-v3' ); ?></span><input type="number" name="max_price" min="0" step="1" value="<?php echo isset( $_GET['max_price'] ) ? esc_attr( absint( wp_unslash( $_GET['max_price'] ) ) ) : ''; ?>" placeholder="50"></label>
					</div>
					<button type="submit" class="button"><?php esc_html_e( 'Apply', 'ambas-premium-commerce-v3' ); ?></button>
				</form>
			</section>

			<section class="widget apc-filter-widget apc-filter-checks-reference">
				<h2 class="widget-title"><?php esc_html_e( 'Dietary', 'ambas-premium-commerce-v3' ); ?></h2>
				<label><input type="checkbox" data-apc-filter-link="<?php echo esc_url( add_query_arg( 'product_tag', 'organic' ) ); ?>"> <span><?php esc_html_e( 'Organic', 'ambas-premium-commerce-v3' ); ?></span></label>
				<label><input type="checkbox" data-apc-filter-link="<?php echo esc_url( add_query_arg( 'product_tag', 'gluten-free' ) ); ?>"> <span><?php esc_html_e( 'Gluten Free', 'ambas-premium-commerce-v3' ); ?></span></label>
				<label><input type="checkbox" data-apc-filter-link="<?php echo esc_url( add_query_arg( 'product_tag', 'no-added-salt' ) ); ?>"> <span><?php esc_html_e( 'No Added Salt', 'ambas-premium-commerce-v3' ); ?></span></label>
			</section>

			<section class="widget apc-filter-widget apc-filter-checks-reference apc-availability-reference">
				<label><input type="checkbox" data-apc-filter-link="<?php echo esc_url( add_query_arg( 'stock_status', 'instock' ) ); ?>" checked> <span><?php esc_html_e( 'In Stock Only', 'ambas-premium-commerce-v3' ); ?></span></label>
			</section>

			<?php if ( $tags ) : ?>
				<section class="widget apc-filter-widget apc-filter-tags apc-filter-tags-reference">
					<h2 class="widget-title"><?php esc_html_e( 'Product Tags', 'ambas-premium-commerce-v3' ); ?></h2>
					<div>
						<?php foreach ( $tags as $tag ) : ?>
							<a href="<?php echo esc_url( get_term_link( $tag ) ); ?>"><?php echo esc_html( $tag->name ); ?></a>
						<?php endforeach; ?>
					</div>
				</section>
			<?php endif; ?>

			<?php if ( $featured ) : ?>
				<section class="widget apc-filter-widget apc-featured-mini apc-featured-mini-reference">
					<h2 class="widget-title"><?php esc_html_e( 'Featured Products', 'ambas-premium-commerce-v3' ); ?></h2>
					<?php foreach ( $featured as $featured_product ) : ?>
						<a href="<?php echo esc_url( get_permalink( $featured_product->get_id() ) ); ?>">
							<span><?php echo wp_kses_post( $featured_product->get_image( 'thumbnail' ) ); ?></span>
							<strong><?php echo esc_html( $featured_product->get_name() ); ?></strong>
							<em><?php echo wp_kses_post( $featured_product->get_price_html() ); ?></em>
						</a>
					<?php endforeach; ?>
				</section>
			<?php endif; ?>

			<a class="button apc-filter-show-results" href="#apc-shop-results">
				<?php
				printf(
					/* translators: %s product count. */
					esc_html__( 'Show %s Results', 'ambas-premium-commerce-v3' ),
					esc_html( $count_for_title ? number_format_i18n( $count_for_title ) : '' )
				);
				?>
			</a>
		</aside>

		<section id="apc-shop-results" class="apc-shop-products apc-shop-products--reference">
			<div class="apc-shop-toolbar apc-shop-toolbar--reference">
				<div class="apc-result-count">
					<?php woocommerce_result_count(); ?>
					<span> · <?php echo esc_html( $delivery_msg ); ?></span>
				</div>
				<button class="apc-filter-toggle" type="button" data-apc-filter-toggle><?php esc_html_e( 'Filters', 'ambas-premium-commerce-v3' ); ?></button>
				<div class="apc-view-switch" aria-hidden="true">
					<button class="is-active" type="button">▦</button>
					<button type="button">☰</button>
				</div>
				<?php woocommerce_catalog_ordering(); ?>
			</div>

			<?php if ( woocommerce_product_loop() ) : ?>
				<?php woocommerce_product_loop_start(); ?>
					<?php while ( have_posts() ) : ?>
						<?php the_post(); ?>
						<?php wc_get_template_part( 'content', 'product' ); ?>
					<?php endwhile; ?>
				<?php woocommerce_product_loop_end(); ?>
				<?php woocommerce_pagination(); ?>
			<?php else : ?>
				<div class="apc-grid apc-grid--products apc-grid--products-v4">
					<?php foreach ( apc_v3_get_demo_products() as $item ) { apc_v3_render_product_card( null, $item ); } ?>
				</div>
			<?php endif; ?>
		</section>
	</div>
</div>
<?php get_footer( 'shop' ); ?>
