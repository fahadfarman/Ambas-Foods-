<?php
/**
 * Single post template.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<div class="apc-container apc-page-wrap">
	<?php while ( have_posts() ) : the_post(); ?>
		<article <?php post_class( 'apc-page' ); ?>>
			<header class="apc-page-header"><p><?php echo esc_html( get_the_date() ); ?></p><h1><?php the_title(); ?></h1></header>
			<?php if ( has_post_thumbnail() ) : ?><div class="apc-post-hero"><?php the_post_thumbnail( 'full' ); ?></div><?php endif; ?>
			<div class="apc-page-content"><?php the_content(); ?></div>
		</article>
	<?php endwhile; ?>
</div>
<?php get_footer(); ?>
