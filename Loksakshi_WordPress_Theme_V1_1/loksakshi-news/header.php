<!doctype html>
<html <?php language_attributes(); ?>>
<head><meta charset="<?php bloginfo('charset'); ?>"><meta name="viewport" content="width=device-width, initial-scale=1"><?php wp_head(); ?></head>
<body <?php body_class(); ?>><?php wp_body_open(); ?>
<a class="screen-reader-text" href="#content">मुख्य मजकुराकडे जा</a>
<header>
<div class="topbar"><div class="wrap"><span><?php echo esc_html(wp_date('d F Y')); ?></span><a href="<?php echo esc_url(loksakshi_epaper_url()); ?>">आजचा ई-पेपर</a></div></div>
<div class="masthead"><div class="wrap"><div class="brand">
<?php if(has_custom_logo()){the_custom_logo();}else{?><a class="brand-mark" href="<?php echo esc_url(home_url('/')); ?>" aria-label="मुख्यपृष्ठ">ल</a><?php } ?>
<div><a class="brand-title" href="<?php echo esc_url(home_url('/')); ?>"><?php echo esc_html(get_bloginfo('name') ?: 'लोकसाक्षी'); ?></a><div class="brand-tag"><?php echo esc_html(get_bloginfo('description')); ?></div></div>
</div><div class="header-actions"><?php if(current_user_can('edit_posts')){?><a class="button secondary" href="<?php echo esc_url(loksakshi_cms_url()); ?>">CMS</a><?php }?><a class="button" href="<?php echo esc_url(loksakshi_epaper_url()); ?>">ई-पेपर वाचा</a></div></div></div>
<nav class="nav" aria-label="मुख्य मेनू"><div class="wrap"><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="main-menu">☰ मेनू</button><div class="nav-list" id="main-menu"><?php wp_nav_menu(array('theme_location'=>'primary','container'=>false,'fallback_cb'=>'loksakshi_nav_fallback')); ?></div><?php get_search_form(); ?></div></nav>
</header>
