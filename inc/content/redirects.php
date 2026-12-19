<?php

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Projekti se prikazuju samo u popupu galerije, a usluge na stranici Usluge.
 * Njihove pojedinačne adrese zato vode na te stranice.
 */
add_action( 'template_redirect', 'bastovan_redirect_single_pages' );

function bastovan_redirect_single_pages() {

    if ( is_preview() ) {
        return;
    }

    $target = '';

    if ( is_singular( 'projekat' ) || is_tax( 'tip-usluge' ) ) {

        $target = '/galerija/';

    } elseif ( is_singular( 'usluga' ) ) {

        $usluga  = get_queried_object();
        $primary = has_term( 'primarne-usluge', 'tip-usluge', $usluga );
        $target  = '/usluge/#' . ( $primary ? $usluga->post_name : 'sekundarne' );

    } elseif ( is_404() && trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' ) === 'kalkulator' ) {

        // Stari link iz footera
        $target = '/#kalkulator';
    }

    if ( $target ) {
        wp_safe_redirect( home_url( $target ), 301 );
        exit;
    }
}

/**
 * Yoast mapa sajta — bez adresa koje preusmeravaju
 */
add_filter( 'wpseo_sitemap_exclude_post_type', function ( $excluded, $post_type ) {
    return $excluded || in_array( $post_type, [ 'projekat', 'usluga' ], true );
}, 10, 2 );

add_filter( 'wpseo_sitemap_exclude_taxonomy', function ( $excluded, $taxonomy ) {
    return $excluded || $taxonomy === 'tip-usluge';
}, 10, 2 );
