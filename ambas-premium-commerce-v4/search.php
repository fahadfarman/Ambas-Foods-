<?php
/**
 * Search results.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<div class="apc-container apc-content-wrap">
	<header class="apc-page-header"><h1><?php printf( esc_html__( 'Search results for “%s”', 'ambas-premium-commerce-v3' ), esc_html( get_search_query() ) ); ?></h1></header>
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
		<div class="apc-empty-state"><span>🔍</span><h2><?php esc_html_e( 'No results found', 'ambas-premium-commerce-v3' ); ?></h2><p><?php esc_html_e( 'Try another search or explore our categories.', 'ambas-premium-commerce-v3' ); ?></p></div>
	<?php endif; ?>
</div>
<?php get_footer(); ?>
