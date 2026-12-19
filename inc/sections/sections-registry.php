<?php

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Sections offered in the landing page builder (every folder in /sections
 * except the global header and footer).
 */
function bastovan_get_available_sections() {

    $sections = [];

    foreach ( glob( BASTOVAN_THEME_DIR . '/sections/*', GLOB_ONLYDIR ) ?: [] as $dir ) {

        $name = basename( $dir );

        if ( in_array( $name, [ 'header', 'footer' ], true ) ) {
            continue;
        }

        $sections[ $name ] = ucfirst( $name );
    }

    return $sections;
}

/**
 * Sections rendered by the current page. Single source for deciding which
 * section CSS/JS gets loaded.
 */
function bastovan_current_sections() {

    if ( ! is_page() ) {
        return [];
    }

    switch ( basename( get_page_template() ) ) {

        case 'page-landing.php':
            $sections = get_post_meta( get_queried_object_id(), '_bastovan_sections', true );
            $sections = is_array( $sections ) ? $sections : [];
            break;

        case 'page-galerija.php':
            $sections = [ 'galerija' ];
            break;

        case 'page-usluge.php':
            $sections = [ 'usluge', 'calculator' ];
            break;

        case 'page-kontakt.php':
            $sections = [ 'contact', 'calculator' ];
            break;

        default:
            $sections = [];
    }

    // Popup u galeriji koristi pre/posle slajder iz sekcije "gallery"
    if ( in_array( 'galerija', $sections, true ) ) {
        $sections[] = 'gallery';
    }

    return array_values( array_unique( $sections ) );
}
