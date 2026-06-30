<?php
/**
 * Single product template matching supplied premium product reference.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header( 'shop' );
?>
<div class="apc-container apc-product-page apc-product-page--v4">
	<?php while ( have_posts() ) : the_post(); ?>
		<?php
		global $product;
		if ( ! $product instanceof WC_Product ) {
			$product = wc_get_product( get_the_ID() );
		}
		$gallery_ids = $product instanceof WC_Product ? $product->get_gallery_image_ids() : array();
		$cats        = $product instanceof WC_Product ? wc_get_product_category_list( $product->get_id(), ', ' ) : '';
		$tags        = $product instanceof WC_Product ? wc_get_product_tag_list( $product->get_id(), ', ' ) : '';
		$sku         = $product instanceof WC_Product ? $product->get_sku() : '';
		$measure     = $product instanceof WC_Product ? apc_v3_product_measure( $product ) : '';
		?>
		<nav class="woocommerce-breadcrumb apc-breadcrumb"><?php woocommerce_breadcrumb(); ?></nav>
		<article id="product-<?php the_ID(); ?>" <?php wc_product_class( 'apc-single-product apc-single-product--v4', $product ); ?>>
			<div class="apc-product-gallery apc-product-gallery--v4">
				<button type="button" class="apc-gallery-heart" data-apc-wishlist data-product-id="<?php echo esc_attr( (string) get_the_ID() ); ?>">♡</button>
				<button type="button" class="apc-gallery-zoom" aria-label="<?php esc_attr_e( 'Zoom image', 'ambas-premium-commerce-v3' ); ?>">🔍</button>
				<div class="apc-product-image-main">
					<?php
					if ( $product instanceof WC_Product && $product->get_image_id() ) {
						echo wp_kses_post( $product->get_image( 'woocommerce_single', array( 'loading' => 'eager' ) ) );
					} else {
						echo wp_kses_post( apc_v3_product_placeholder( '🥐' ) );
					}
					?>
				</div>
				<div class="apc-thumbs apc-thumbs--v4">
					<span class="is-active"><?php echo $product instanceof WC_Product && $product->get_image_id() ? wp_kses_post( $product->get_image( 'thumbnail' ) ) : '🥐'; ?></span>
					<?php foreach ( array_slice( $gallery_ids, 0, 5 ) as $image_id ) : ?>
						<span><?php echo wp_kses_post( wp_get_attachment_image( $image_id, 'thumbnail', false, array( 'loading' => 'lazy' ) ) ); ?></span>
					<?php endforeach; ?>
					<?php if ( ! $gallery_ids ) : ?><span>📦</span><span>🏷️</span><?php endif; ?>
				</div>
			</div>

			<div class="apc-product-summary apc-product-summary--v4">
				<?php if ( $cats ) : ?><div class="apc-product-brand"><?php echo wp_kses_post( $cats ); ?></div><?php endif; ?>
				<h1><?php the_title(); ?></h1>
				<div class="apc-product-rating"><?php woocommerce_template_single_rating(); ?></div>
				<div class="apc-product-price"><?php woocommerce_template_single_price(); ?></div>
				<?php if ( $measure ) : ?><div class="apc-product-measure"><?php echo esc_html( $measure ); ?></div><?php endif; ?>
				<div class="apc-stock <?php echo ( $product instanceof WC_Product && ! $product->is_in_stock() ) ? 'is-out' : ''; ?>"><span></span><?php echo esc_html( $product instanceof WC_Product && $product->is_in_stock() ? __( 'In stock', 'ambas-premium-commerce-v3' ) : __( 'Out of stock', 'ambas-premium-commerce-v3' ) ); ?></div>
				<div class="apc-delivery-banner">🚚 <strong><?php esc_html_e( 'Delivery by tomorrow, 2–4pm', 'ambas-premium-commerce-v3' ); ?></strong><br><small><?php esc_html_e( 'Free on orders over £30 · Nelson, BB9', 'ambas-premium-commerce-v3' ); ?></small></div>
				<div class="apc-single-actions apc-single-actions--v4">
					<?php woocommerce_template_single_add_to_cart(); ?>
					<a class="button apc-buy-now" href="<?php echo esc_url( function_exists( 'wc_get_checkout_url' ) ? wc_get_checkout_url() : home_url( '/checkout/' ) ); ?>"><?php esc_html_e( 'Buy Now', 'ambas-premium-commerce-v3' ); ?></a>
				</div>
				<div class="apc-product-tools"><button type="button" data-apc-wishlist data-product-id="<?php echo esc_attr( (string) get_the_ID() ); ?>">♡ <?php esc_html_e( 'Add to Wishlist', 'ambas-premium-commerce-v3' ); ?></button><button type="button" data-apc-compare data-product-id="<?php echo esc_attr( (string) get_the_ID() ); ?>">⇄ <?php esc_html_e( 'Compare', 'ambas-premium-commerce-v3' ); ?></button></div>
				<div class="apc-product-meta">
					<?php if ( $sku ) : ?><span><strong><?php esc_html_e( 'SKU:', 'ambas-premium-commerce-v3' ); ?></strong> <?php echo esc_html( $sku ); ?></span><?php endif; ?>
					<?php if ( $cats ) : ?><span><strong><?php esc_html_e( 'Categories:', 'ambas-premium-commerce-v3' ); ?></strong> <?php echo wp_kses_post( $cats ); ?></span><?php endif; ?>
					<?php if ( $tags ) : ?><span><strong><?php esc_html_e( 'Tags:', 'ambas-premium-commerce-v3' ); ?></strong> <?php echo wp_kses_post( $tags ); ?></span><?php endif; ?>
				</div>
				<div class="apc-micro-trust"><span>🔒 <?php esc_html_e( 'Secure checkout', 'ambas-premium-commerce-v3' ); ?></span><span>↩️ <?php esc_html_e( 'Easy returns', 'ambas-premium-commerce-v3' ); ?></span><span>☑️ <?php esc_html_e( 'Halal certified', 'ambas-premium-commerce-v3' ); ?></span></div>
			</div>
		</article>

		<section class="apc-product-tabs apc-product-tabs--v4">
			<?php woocommerce_output_product_data_tabs(); ?>
		</section>

		<section class="apc-section apc-fbt apc-fbt--v4">
			<?php apc_v3_section_header( __( 'Frequently Bought Together', 'ambas-premium-commerce-v3' ) ); ?>
			<div class="apc-bundle"><div><span><?php echo $product instanceof WC_Product ? wp_kses_post( $product->get_image( 'thumbnail' ) ) : '🥐'; ?></span><strong><?php the_title(); ?></strong></div><b>+</b><div><span>🧈</span><strong><?php esc_html_e( 'Salted Butter 250g', 'ambas-premium-commerce-v3' ); ?></strong></div><b>+</b><div><span>🍵</span><strong><?php esc_html_e( 'Royal Chai 10 cups', 'ambas-premium-commerce-v3' ); ?></strong></div><a class="button" href="#"><?php esc_html_e( 'Add all to cart', 'ambas-premium-commerce-v3' ); ?></a></div>
		</section>

		<section class="apc-section apc-related-section--v4">
			<?php woocommerce_output_related_products(); ?>
		</section>
	<?php endwhile; ?>
</div>
<?php get_footer( 'shop' ); ?>
