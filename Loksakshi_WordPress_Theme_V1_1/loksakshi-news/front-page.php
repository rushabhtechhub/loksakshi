<?php get_header(); ?>
<main id="content" class="wrap main">
<?php $breaking=new WP_Query(array('tag'=>'breaking','posts_per_page'=>1,'no_found_rows'=>true));if($breaking->have_posts()):$breaking->the_post();?>
<div class="breaking"><strong>ब्रेकिंग न्यूज</strong><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></div>
<?php endif;wp_reset_postdata(); ?>
<?php $ad=get_theme_mod('loksakshi_ad_image','');$adlink=get_theme_mod('loksakshi_ad_link','');if($ad):?><div class="ad-banner"><?php if($adlink):?><a href="<?php echo esc_url($adlink); ?>" rel="sponsored noopener" target="_blank"><?php endif;?><img src="<?php echo esc_url($ad); ?>" alt="जाहिरात"><?php if($adlink):?></a><?php endif;?></div><?php endif;?>
<div class="section-head"><h1>मुख्य बातम्या</h1></div>
<?php $leads=new WP_Query(array('posts_per_page'=>3,'ignore_sticky_posts'=>true,'no_found_rows'=>true));$shown=array(); if($leads->have_posts()):?>
<div class="lead-grid"><?php $leads->the_post();$shown[]=get_the_ID();loksakshi_card(true);?><div class="lead-side"><?php while($leads->have_posts()):$leads->the_post();$shown[]=get_the_ID();loksakshi_card();endwhile;?></div></div>
<?php else:?><div class="empty">नवीन बातम्या लवकरच प्रकाशित होतील.</div><?php endif;wp_reset_postdata();?>
<div class="content-layout"><div>
<section class="section-block"><div class="section-head"><h2>ताज्या बातम्या</h2></div>
<?php $news_page=max(1,absint(get_query_var('paged')),absint(get_query_var('page')));$news=new WP_Query(array('posts_per_page'=>9,'paged'=>$news_page,'post__not_in'=>$shown,'ignore_sticky_posts'=>true));if($news->have_posts()):?><div class="news-grid"><?php while($news->have_posts()):$news->the_post();loksakshi_card();endwhile;?></div><div class="pagination"><?php echo wp_kses_post(paginate_links(array('total'=>$news->max_num_pages,'current'=>$news_page,'prev_text'=>'मागे','next_text'=>'पुढे')));?></div><?php else:?><div class="empty">आणखी बातम्या लवकरच उपलब्ध होतील.</div><?php endif;wp_reset_postdata();?></section>
<?php foreach(array('pcmc','pune','maharashtra','politics','sports') as $slug):$category=get_category_by_slug($slug);if(!$category)continue;$group=new WP_Query(array('cat'=>$category->term_id,'posts_per_page'=>3,'ignore_sticky_posts'=>true,'no_found_rows'=>true));if(!$group->have_posts())continue;?>
<section class="section-block"><div class="section-head"><h2><?php echo esc_html($category->name); ?></h2><a href="<?php echo esc_url(get_category_link($category->term_id)); ?>">सर्व बातम्या →</a></div><div class="news-grid"><?php while($group->have_posts()):$group->the_post();loksakshi_card();endwhile;?></div></section>
<?php wp_reset_postdata();endforeach;?>
</div><?php get_sidebar();?></div></main><?php get_footer();?>
