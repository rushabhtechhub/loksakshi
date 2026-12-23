<aside class="sidebar" aria-label="अधिक बातम्या">
<section class="sidebar-box paper-box"><h2>लोकसाक्षी ई-पेपर</h2><p>आजचा अंक आणि जुन्या आवृत्त्या वाचा.</p><a class="button" href="<?php echo esc_url(loksakshi_epaper_url()); ?>">ई-पेपर उघडा</a></section>
<section class="sidebar-box"><h2>बातम्यांचे विभाग</h2><ul><?php wp_list_categories(array('title_li'=>'','show_count'=>true,'hide_empty'=>false,'depth'=>2)); ?></ul></section>
<?php $latest_sidebar=new WP_Query(array('posts_per_page'=>5,'ignore_sticky_posts'=>true,'no_found_rows'=>true)); if($latest_sidebar->have_posts()): ?>
<section class="sidebar-box"><h2>ताज्या बातम्या</h2><ul><?php while($latest_sidebar->have_posts()):$latest_sidebar->the_post();?><li><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></li><?php endwhile; ?></ul></section>
<?php endif;wp_reset_postdata(); ?>
</aside>
