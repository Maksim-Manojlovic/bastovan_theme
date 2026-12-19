<?php

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

add_action( 'wp_enqueue_scripts', 'bastovan_enqueue_assets' );

function bastovan_enqueue_assets() {

    $sections = bastovan_current_sections();

    /**
     * 1. BASE
     */
    wp_enqueue_style(
        'bastovan-base',
        BASTOVAN_THEME_URI . '/assets/css/base.css',
        [],
        BASTOVAN_VERSION
    );

    /**
     * 2. GOOGLE FONTS (deferred — non-blocking)
     */
    wp_enqueue_style(
        'bastovan-fonts',
        'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,700&family=DM+Sans:wght@400;500;600&display=swap',
        [],
        null
    );

    /**
     * 3. HEADER
     */
    wp_enqueue_style(
        'bastovan-header',
        BASTOVAN_THEME_URI . '/sections/header/header.css',
        [ 'bastovan-base' ],
        BASTOVAN_VERSION
    );

    /**
     * 4. SECTIONS — samo one koje stranica prikazuje, plus footer
     */
    foreach ( array_merge( $sections, [ 'footer' ] ) as $section ) {
        if ( file_exists( BASTOVAN_THEME_DIR . "/sections/{$section}/{$section}.css" ) ) {
            wp_enqueue_style(
                "section-{$section}",
                BASTOVAN_THEME_URI . "/sections/{$section}/{$section}.css",
                [ 'bastovan-base' ],
                BASTOVAN_VERSION
            );
        }
    }

    /**
     * JS
     */
    wp_enqueue_script(
        'bastovan-main',
        BASTOVAN_THEME_URI . '/assets/js/main.js',
        [],
        BASTOVAN_VERSION,
        true
    );

    if ( array_intersect( [ 'gallery', 'galerija', 'reviews' ], $sections ) ) {
        wp_enqueue_script(
            'bastovan-gallery',
            BASTOVAN_THEME_URI . '/assets/js/gallery.js',
            [ 'bastovan-main' ],
            BASTOVAN_VERSION,
            true
        );
    }

    if ( in_array( 'usluge', $sections, true ) ) {
        wp_enqueue_script(
            'bastovan-animations',
            BASTOVAN_THEME_URI . '/assets/js/animations.js',
            [ 'bastovan-main' ],
            BASTOVAN_VERSION,
            true
        );
    }
}


/**
 * CSS loading optimization — preload critical, defer non-critical
 */
add_filter( 'style_loader_tag', 'bastovan_optimize_css_loading', 10, 2 );

function bastovan_optimize_css_loading( $tag, $handle ) {

    // Critical CSS — preload hint so browser fetches them ASAP
    if ( in_array( $handle, [ 'bastovan-base', 'bastovan-header', 'section-hero' ], true ) ) {
        preg_match( "/href='([^']+)'/", $tag, $m );
        if ( ! empty( $m[1] ) ) {
            return "<link rel='preload' as='style' href='{$m[1]}' />\n" . $tag;
        }
        return $tag;
    }

    // Everything else from the theme — defer so it doesn't block rendering
    if ( $handle === 'bastovan-fonts' || str_starts_with( $handle, 'section-' ) ) {
        $deferred = str_replace( " media='all'", " media='print' onload=\"this.media='all'\"", $tag );
        return $deferred . "<noscript>{$tag}</noscript>\n";
    }

    return $tag;
}


/**
 * Editor styles
 */
add_action( 'after_setup_theme', 'bastovan_editor_styles' );

function bastovan_editor_styles() {
    add_editor_style( 'assets/css/editor.css' );
}
