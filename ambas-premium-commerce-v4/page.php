<?php
/**
 * Page template.
 *
 * @package AmbasPremiumCommerceV3
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<div class="apc-container apc-page-wrap">
	<?php while ( have_posts() ) : the_post(); ?>
		<article <?php post_class( 'apc-page' ); ?>>
			<header class="apc-page-header"><h1><?php the_title(); ?></h1></header>
			<div class="apc-page-content"><?php the_content(); ?></div>
		</article>
	<?php endwhile; ?>
</div>
<?php get_footer(); ?>
