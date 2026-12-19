<?php
/**
 * index.php — Opšti template (pretraga, arhive)
 */
get_header();
?>

<main class="site-main" id="main-content">
    <div class="section">
        <div class="container stack-md">

            <h1 class="heading-xl">
                <?php echo is_search() ? esc_html( sprintf( 'Rezultati pretrage: %s', get_search_query( false ) ) ) : esc_html( wp_strip_all_tags( get_the_archive_title() ) ); ?>
            </h1>

            <?php if ( have_posts() ) : ?>
                <?php while ( have_posts() ) : the_post(); ?>
                    <article <?php post_class(); ?>>
                        <h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
                        <?php the_excerpt(); ?>
                    </article>
                <?php endwhile; ?>
                <?php the_posts_pagination(); ?>
            <?php else : ?>
                <p>Nema sadržaja.</p>
            <?php endif; ?>

        </div>
    </div>
</main>

<?php get_footer(); ?>
