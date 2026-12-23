<?php
defined('ABSPATH') || exit;
function loksakshi_setup() {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('automatic-feed-links');
    add_theme_support('responsive-embeds');
    add_theme_support('html5', array('search-form','comment-form','comment-list','gallery','caption','style','script'));
    add_theme_support('custom-logo', array('height'=>100,'width'=>360,'flex-height'=>true,'flex-width'=>true));
    register_nav_menus(array('primary'=>'मुख्य मेनू','footer'=>'तळाचा मेनू'));
    add_image_size('loksakshi-card', 720, 405, true);
}
add_action('after_setup_theme','loksakshi_setup');
function loksakshi_assets() {
    wp_enqueue_style('loksakshi-news',get_stylesheet_uri(),array(),'1.1.0');
    wp_enqueue_script('loksakshi-news',get_template_directory_uri().'/assets/site.js',array(),'1.1.0',true);
}
add_action('wp_enqueue_scripts','loksakshi_assets');
function loksakshi_settings($customizer) {
    $customizer->add_section('loksakshi_settings',array('title'=>'लोकसाक्षी — ई-पेपर व जाहिरात','priority'=>35));
    $fields=array(
        'loksakshi_epaper'=>array('ई-पेपर Reader URL','https://loksakshi.rpakhare6663.chatgpt.site/epaper'),
        'loksakshi_cms'=>array('Epaper CMS Admin URL','https://loksakshi.rpakhare6663.chatgpt.site/epaper-admin'),
        'loksakshi_ad_image'=>array('जाहिरात प्रतिमा URL',''),
        'loksakshi_ad_link'=>array('जाहिरात लिंक','')
    );
    foreach($fields as $key=>$field) {
        $customizer->add_setting($key,array('default'=>$field[1],'sanitize_callback'=>'esc_url_raw'));
        $customizer->add_control($key,array('label'=>$field[0],'section'=>'loksakshi_settings','type'=>'url'));
    }
}
add_action('customize_register','loksakshi_settings');
function loksakshi_epaper_url(){return get_theme_mod('loksakshi_epaper','https://loksakshi.rpakhare6663.chatgpt.site/epaper');}
function loksakshi_cms_url(){return get_theme_mod('loksakshi_cms','https://loksakshi.rpakhare6663.chatgpt.site/epaper-admin');}
function loksakshi_nav_fallback() {
    echo '<ul><li><a href="'.esc_url(home_url('/')).'">मुख्यपृष्ठ</a></li>';
    foreach(get_categories(array('hide_empty'=>false,'number'=>9,'parent'=>0)) as $cat) {
        echo '<li><a href="'.esc_url(get_category_link($cat->term_id)).'">'.esc_html($cat->name).'</a></li>';
    }
    echo '<li><a href="'.esc_url(loksakshi_epaper_url()).'">ई-पेपर</a></li></ul>';
}
function loksakshi_category() {
    $categories=get_the_category();
    if(!empty($categories)) {
        $cat=$categories[0];
        echo '<a class="eyebrow" href="'.esc_url(get_category_link($cat->term_id)).'">'.esc_html($cat->name).'</a>';
    }
}
function loksakshi_card($lead=false){
    echo '<article class="card'.($lead?' lead':'').'"><a class="thumb" href="'.esc_url(get_permalink()).'" aria-label="'.esc_attr(get_the_title()).'">';
    if(has_post_thumbnail()){the_post_thumbnail('loksakshi-card',array('loading'=>$lead?'eager':'lazy'));}
    else{echo '<span class="no-photo" aria-hidden="true">लोकसाक्षी</span>';}
    echo '</a><div class="card-body">';
    loksakshi_category();
    $tag=$lead?'h2':'h3';
    echo '<'.$tag.'><a href="'.esc_url(get_permalink()).'">'.esc_html(get_the_title()).'</a></'.$tag.'>';
    echo '<div class="meta">'.esc_html(get_the_date()).'</div>';
    if($lead)echo '<p class="excerpt">'.esc_html(wp_trim_words(get_the_excerpt(),28)).'</p>';
    echo '</div></article>';
}
function loksakshi_seed_screen() {
    add_theme_page('लोकसाक्षी सेटअप','लोकसाक्षी सेटअप','manage_options','loksakshi-setup','loksakshi_setup_page');
}
add_action('admin_menu','loksakshi_seed_screen');
function loksakshi_setup_page(){
    if(!current_user_can('manage_options'))return;
    if(isset($_POST['loksakshi_seed'])) {
        check_admin_referer('loksakshi_seed_categories');
        $groups=array('महाराष्ट्र'=>'maharashtra','पिंपरी-चिंचवड'=>'pcmc','पुणे'=>'pune','राजकारण'=>'politics','देश-विदेश'=>'national-world','क्रीडा'=>'sports','व्यवसाय'=>'business','मनोरंजन'=>'entertainment','शिक्षण'=>'education');
        foreach($groups as $name=>$slug)if(!term_exists($slug,'category'))wp_insert_term($name,'category',array('slug'=>$slug));
        $district_root=term_exists('districts','category');
        if(!$district_root)$district_root=wp_insert_term('जिल्हानिहाय बातम्या','category',array('slug'=>'districts'));
        if(!is_wp_error($district_root)&&!empty($district_root)){
            $root_id=is_array($district_root)?(int)$district_root['term_id']:(int)$district_root;
            $districts=array('ahilyanagar'=>'अहिल्यानगर','akola'=>'अकोला','amravati'=>'अमरावती','chhatrapati-sambhajinagar'=>'छत्रपती संभाजीनगर','beed'=>'बीड','bhandara'=>'भंडारा','buldhana'=>'बुलढाणा','chandrapur'=>'चंद्रपूर','dhule'=>'धुळे','gadchiroli'=>'गडचिरोली','gondia'=>'गोंदिया','hingoli'=>'हिंगोली','jalgaon'=>'जळगाव','jalna'=>'जालना','kolhapur'=>'कोल्हापूर','latur'=>'लातूर','mumbai-city'=>'मुंबई शहर','mumbai-suburban'=>'मुंबई उपनगर','nagpur'=>'नागपूर','nanded'=>'नांदेड','nandurbar'=>'नंदुरबार','nashik'=>'नाशिक','dharashiv'=>'धाराशिव','palghar'=>'पालघर','parbhani'=>'परभणी','pune-district'=>'पुणे जिल्हा','raigad'=>'रायगड','ratnagiri'=>'रत्नागिरी','sangli'=>'सांगली','satara'=>'सातारा','sindhudurg'=>'सिंधुदुर्ग','solapur'=>'सोलापूर','thane'=>'ठाणे','wardha'=>'वर्धा','washim'=>'वाशीम','yavatmal'=>'यवतमाळ');
            foreach($districts as $slug=>$name){
                if(!term_exists($slug,'category'))wp_insert_term($name,'category',array('slug'=>$slug,'parent'=>$root_id));
            }
        }
        echo '<div class="notice notice-success"><p>विभाग तयार केले किंवा आधीपासून उपलब्ध आहेत.</p></div>';
    }
    echo '<div class="wrap"><h1>लोकसाक्षी सेटअप</h1><p>मराठी न्यूज विभाग तयार करा. तुमच्या जुन्या पोस्ट किंवा विभाग हटवले जाणार नाहीत.</p><form method="post">';
    wp_nonce_field('loksakshi_seed_categories');
    submit_button('न्यूज विभाग तयार करा','primary','loksakshi_seed');
    echo '</form><h2>ई-पेपर</h2><p>ई-पेपर प्रकाशन स्वतंत्र CMS मध्ये करा.</p><p><a class="button button-primary" href="'.esc_url(loksakshi_cms_url()).'">Epaper CMS उघडा</a> <a class="button" href="'.esc_url(admin_url('customize.php')).'">Theme Settings</a></p><p>Breaking News साठी पोस्टला <code>breaking</code> tag द्या.</p></div>';
}
function loksakshi_admin_bar($bar){
    if(current_user_can('edit_posts'))$bar->add_node(array('id'=>'loksakshi-cms','title'=>'Epaper CMS','href'=>loksakshi_cms_url()));
}
add_action('admin_bar_menu','loksakshi_admin_bar',90);
