<?php
/**
 * Template Name: Landing Page
 */

get_header();
?>

<main class="page-landing" id="main-content">

<?php bastovan_sections( get_post_meta( get_the_ID(), '_bastovan_sections', true ) ); ?>

</main>

<?php
get_footer();
