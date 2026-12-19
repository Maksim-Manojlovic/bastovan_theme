<?php

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Theme constants
 */

define( 'BASTOVAN_VERSION', '1.0.5' );
define( 'BASTOVAN_THEME_DIR', get_template_directory() );
define( 'BASTOVAN_THEME_URI', get_template_directory_uri() );


/**
 * Load theme modules
 */

require_once BASTOVAN_THEME_DIR . '/inc/core/loader.php';
