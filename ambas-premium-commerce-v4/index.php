<?php
/**
 * Main template.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<div class="apc-container apc-content-wrap">
	<?php if ( have_posts() ) : ?>
		<div class="apc-post-grid">
		<?php while ( have_posts() ) : the_post(); ?>
			<article <?php post_class( 'apc-post-card' ); ?>>
				<?php if ( has_post_thumbnail() ) : ?><a href="<?php the_permalink(); ?>"><?php the_post_thumbnail( 'large' ); ?></a><?php endif; ?>
				<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
				<p><?php echo esc_html( wp_trim_words( get_the_excerpt(), 24 ) ); ?></p>
			</article>
		<?php endwhile; ?>
		</div>
		<?php the_posts_pagination(); ?>
	<?php else : ?>
		<div class="apc-empty-state"><span>🔍</span><h1><?php esc_html_e( 'Nothing found', 'ambas-premium-commerce-v3' ); ?></h1><p><?php esc_html_e( 'Try searching again or browse our categories.', 'ambas-premium-commerce-v3' ); ?></p></div>
	<?php endif; ?>
</div>
<?php get_footer(); ?>
