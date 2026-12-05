document.addEventListener('DOMContentLoaded', function () {
    var assets = window.GALLERY_ASSETS;
    var hasGallery = document.querySelector('.article .gallery-item, .justified-gallery');
    if (!assets || !hasGallery) return;

    assets.css.forEach(function (href) {
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
    });

    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            var script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
        });
    }

    assets.js.reduce(function (chain, src) {
        return chain.then(function () { return loadScript(src); });
    }, Promise.resolve()).then(function () {
        if (typeof ($.fn.lightGallery) === 'function') {
            $('.article').lightGallery({ selector: '.gallery-item' });
        }
        if (typeof ($.fn.justifiedGallery) === 'function') {
            $('.justified-gallery').justifiedGallery();
        }
    }).catch(function (err) {
        console.error('Gallery assets failed to load', err);
    });
});
