<?php

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Renders sections/<name>/<name>.php. Page caching is left to the cache plugin.
 */
function bastovan_section( $name, $args = [] ) {

    $php = BASTOVAN_THEME_DIR . "/sections/{$name}/{$name}.php";

    if ( ! file_exists( $php ) ) {
        return;
    }

    if ( ! empty( $args ) ) {
        extract( $args );
    }

    include $php;
}

function bastovan_sections( $sections = [] ) {

    foreach ( (array) $sections as $section ) {
        if ( ! empty( $section ) ) {
            bastovan_section( $section );
        }
    }
}
