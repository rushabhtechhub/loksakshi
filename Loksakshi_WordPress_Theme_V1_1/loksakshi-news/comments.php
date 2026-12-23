<?php if(post_password_required())return;?>
<section class="comments-area" id="comments">
<?php if(have_comments()):?><h2>वाचकांच्या प्रतिक्रिया (<?php echo esc_html(number_format_i18n(get_comments_number()));?>)</h2><ol class="comment-list"><?php wp_list_comments(array('style'=>'ol','short_ping'=>true));?></ol><?php the_comments_pagination();endif;?>
<?php if(comments_open())comment_form(array('title_reply'=>'आपली प्रतिक्रिया लिहा','label_submit'=>'प्रतिक्रिया पाठवा'));?>
</section>
