<?php
/**
 * 404 — stranica nije pronađena
 */
get_header();
?>

<main class="site-main" id="main-content">
    <div class="section">
        <div class="container stack-md">
            <h1 class="heading-xl">Stranica nije pronađena</h1>
            <p class="text-lead">Adresa je možda promenjena ili stranica više ne postoji.</p>
            <p>
                <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="btn btn--green">Nazad na početnu</a>
            </p>
        </div>
    </div>
</main>

<?php get_footer(); ?>
