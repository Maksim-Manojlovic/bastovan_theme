<?php

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

add_action( 'admin_enqueue_scripts', 'bastovan_admin_assets' );

function bastovan_admin_assets( $hook ) {

    // Samo ekrani za uređivanje
    if ( ! in_array( $hook, [ 'post.php', 'post-new.php' ], true ) ) {
        return;
    }

    $post_type = get_current_screen()->post_type ?? '';

    if ( ! in_array( $post_type, [ 'page', 'projekat', 'usluga' ], true ) ) {
        return;
    }

    wp_enqueue_style(
        'bastovan-admin-sections',
        BASTOVAN_THEME_URI . '/assets/css/admin/admin-sections.css',
        [],
        BASTOVAN_VERSION
    );

    // Stranice — slaganje sekcija
    if ( $post_type === 'page' ) {

        wp_enqueue_script(
            'sortable',
            'https://cdn.jsdelivr.net/npm/sortablejs@1.15.0/Sortable.min.js',
            [],
            '1.15',
            true
        );

        wp_enqueue_script(
            'bastovan-sections-builder',
            BASTOVAN_THEME_URI . '/assets/js/admin/sections-builder.js',
            [ 'sortable' ],
            BASTOVAN_VERSION,
            true
        );

        return;
    }

    // Projekti i usluge — slike, tipovi usluga, stavke
    wp_enqueue_media();

    wp_enqueue_script(
        'bastovan-admin-gallery',
        BASTOVAN_THEME_URI . '/assets/js/admin/admin-gallery.js',
        [ 'jquery', 'media-upload', 'jquery-ui-sortable' ],
        BASTOVAN_VERSION,
        true
    );
}
