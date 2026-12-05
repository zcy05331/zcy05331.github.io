(function($){
    $('.article img:not(".not-gallery-item")').each(function () {
        // wrap images with link and add caption if possible
        if ($(this).parent('a').length === 0) {
            $(this).wrap('<a class="gallery-item" href="' + $(this).attr('src') + '"></a>');
            if (this.alt) {
                $(this).after('<div class="has-text-centered is-size-6 has-text-grey caption">' + this.alt + '</div>');
            }
        }
    });

    if (typeof(moment) === 'function') {
        if (window.MOMENT_LOCALE) moment.locale(window.MOMENT_LOCALE);
        $('.article-meta time').each(function () {
            $(this).text(moment($(this).attr('datetime')).fromNow());
        });
    }

    function adjustNavbar() {
        const navbarWidth = $('.navbar-main .navbar-start').outerWidth() + $('.navbar-main .navbar-end').outerWidth();
        if ($(document).outerWidth() < navbarWidth) {
            $('.navbar-main .navbar-menu').addClass('is-flex-start');
        } else {
            $('.navbar-main .navbar-menu').removeClass('is-flex-start');
        }
    }
    adjustNavbar();
    $(window).resize(adjustNavbar);

    var $toc = $('#toc');
    if ($toc.length > 0) {
    var $mask = $('<div>');
        $mask.attr('id', 'toc-mask');

        $('body').append($mask);

        function toggleToc() {
            $toc.toggleClass('is-active');
            $mask.toggleClass('is-active');
        }

        $toc.on('click', toggleToc);
        $mask.on('click', toggleToc);
        $('.navbar-main .catalogue').on('click', toggleToc);

        // Below 1000px the sidebar is hidden, so the TOC moves to <body> and
        // opens as an overlay from a floating button.
        var $button = $('<a id="toc-button" href="javascript:;" title="目录"><i class="fas fa-list-ul"></i></a>');
        $('body').append($button);
        $button.on('click', toggleToc);

        var $tocHome = $('<span id="toc-home" hidden></span>');
        $toc.before($tocHome);
        var mobile = window.matchMedia('(max-width: 1000px)');
        function placeToc() {
            $toc.removeClass('is-active');
            $mask.removeClass('is-active');
            if (mobile.matches) {
                $('body').append($toc);
            } else {
                $tocHome.after($toc);
            }
        }
        placeToc();
        if (mobile.addEventListener) {
            mobile.addEventListener('change', placeToc);
        } else {
            mobile.addListener(placeToc);
        }
    }
})(jQuery);
