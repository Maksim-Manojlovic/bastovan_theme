<?php
/**
 * page.php — Template za obične stranice
 */
get_header();
?>

<main class="site-main" id="main-content">
    <?php while ( have_posts() ) : the_post(); ?>
        <article <?php post_class(); ?>>
            <div class="section">
                <div class="container stack-md">
                    <h1 class="heading-xl"><?php the_title(); ?></h1>
                    <?php the_content(); ?>
                </div>
            </div>
        </article>
    <?php endwhile; ?>
</main>

<?php get_footer(); ?>
