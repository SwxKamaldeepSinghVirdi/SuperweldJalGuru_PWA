// jQuery(document).ready(function($) {
//     var ajaxurl = "<?php echo admin_url('admin-ajax.php'); ?>";
//     $('#load-more').on('click', function(e) {
//         e.preventDefault(); // Prevent default anchor behavior

//         var button = $(this),
//             page = button.data('page'),
//             newPage = page + 1;

//         $.ajax({
//             url: ajaxurl, // Set by wp_localize_script
//             type: 'POST',
//             data: {
//                 action: 'load_more_products',
//                 page: page,
//             },
//             beforeSend: function() {
//                 button.text('Loading...'); // Change button text while loading
//             },
//             success: function(response) {
//                 if (response.trim() !== '') {
//                     $('#product-container').append(response);
//                     button.data('page', newPage);
//                     button.text('See more');
//                 } else {
//                     button.text('No More Products').css('pointer-events', 'none');
//                 }
//             }
//         });
//     });
// });


$(document).ready(function($) {
    $('#load-more').on('click', function(e) {
        e.preventDefault(); 

        var button = $(this),
            page = button.data('page'),
            newPage = page + 1;

        console.log('Sending AJAX Request to:', ajax_params.ajaxurl);
        console.log('Current Page:', page);

        $.ajax({
            url: ajax_params.ajaxurl, 
            type: 'POST',
            data: {
                action: 'load_more_products',
                page: page,
            },
            beforeSend: function() {
                button.text('Loading...');
            },
            success: function(response) {
                console.log('AJAX Response:', response);
                if (response.trim() !== '') {
                    $('#product-container').append(response);
                    button.data('page', newPage);
                    button.text('See more');
                } else {
                    // button.text('No More Products').css('pointer-events', 'none');
                    button.remove();
                }
            }
        });
    });


    $('#load-more-industry').on('click', function (e) {
        e.preventDefault();
        // alert('click');

        var button = $(this);
        // var page = button.data('page');
        var page = parseInt(button.data('page'));
        var newPage = page + 1;

        // alert(page);
        // alert(newPage);

        $.ajax({
            type: 'POST',
            url: ajax_params.ajaxurl, // WordPress AJAX URL
            data: {
                action: 'load_more_industry_pages',
                page: page
            },
            beforeSend: function () {
                button.text('Loading...'); // Change button text while loading
            },
            success: function (response) {
                if (response === 'end') {
                    button.remove(); // Remove button when no more posts
                } else {
                    $('#industry-container').append(response); // Append new posts
                    button.text('See more'); // Restore button text
                    button.data('page', newPage); // Increase page number
                    button.attr('data-page', newPage);
                }
            }
        });
    });
});
