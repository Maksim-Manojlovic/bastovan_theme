<?php

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

$bastovan_modules = [
    // Core
    'core/setup.php',
    'core/helpers.php',

    // Content
    'content/menus.php',
    'content/post-types.php',
    'content/taxonomies.php',
    'content/redirects.php',

    // Sections
    'sections/section-loader.php',
    'sections/sections-registry.php',

    // Admin
    'admin/admin.php',
    'admin/meta-boxes.php',
    'admin/page-sections.php',
    'admin/theme-options.php',
    'admin/sections-images.php',
    'admin/faq-texts.php',
    'admin/hero-settings.php',

    // Front-end
    'performance/performance.php',
    'assets/assets.php',
    'navigation/class-nav-walker.php',
    'shortcodes/shortcodes.php',
];

foreach ( $bastovan_modules as $bastovan_module ) {
    require_once BASTOVAN_THEME_DIR . '/inc/' . $bastovan_module;
}

unset( $bastovan_modules, $bastovan_module );
