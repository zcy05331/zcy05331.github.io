/**
 * Pagefind search rendered in the Insight search box markup, so the popup
 * keeps the theme's original look while the index is built by Pagefind.
 */
(function (CONFIG) {
    var main = document.querySelector('.pagefind-search');
    if (!main) return;
    document.body.appendChild(main);

    var input = main.querySelector('.ins-search-input');
    var container = main.querySelector('.ins-section-container');
    var pagefindPromise = null;
    var latestQuery = '';
    var timer = null;

    function loadPagefind() {
        if (!pagefindPromise) {
            pagefindPromise = import(CONFIG.BUNDLE_URL).then(function (pagefind) {
                return pagefind.options({ excerptLength: 30 }).then(function () { return pagefind; });
            });
            pagefindPromise.catch(function () { pagefindPromise = null; });
        }
        return pagefindPromise;
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function section(title, items) {
        var node = el('section', 'ins-section');
        node.appendChild(el('header', 'ins-section-header', title));
        items.forEach(function (item) { node.appendChild(item); });
        return node;
    }

    function searchItem(result) {
        var item = el('div', 'ins-selectable ins-search-item');
        var header = el('header');
        header.appendChild(el('i', 'fa fa-file'));
        header.appendChild(el('span', 'ins-title', (result.meta && result.meta.title) || CONFIG.TRANSLATION.UNTITLED));
        item.appendChild(header);
        // Pagefind escapes page text and only adds <mark> around matches.
        var preview = el('p', 'ins-search-preview');
        preview.innerHTML = result.excerpt || '';
        item.appendChild(preview);
        item.setAttribute('data-url', result.url);
        return item;
    }

    function showMessage(text) {
        container.innerHTML = '';
        container.appendChild(section(text, []));
    }

    function render(query) {
        latestQuery = query;
        if (!query) {
            container.innerHTML = '';
            return;
        }
        loadPagefind().then(function (pagefind) {
            return pagefind.search(query);
        }).then(function (search) {
            if (query !== latestQuery) return null;
            return Promise.all(search.results.slice(0, 20).map(function (r) { return r.data(); }));
        }).then(function (results) {
            if (!results || query !== latestQuery) return;
            if (!results.length) {
                showMessage(CONFIG.TRANSLATION.EMPTY);
                return;
            }
            container.innerHTML = '';
            container.appendChild(section(CONFIG.TRANSLATION.POSTS, results.map(searchItem)));
            setActive(0);
        }).catch(function (err) {
            console.error('Pagefind search failed', err);
            showMessage(CONFIG.TRANSLATION.ERROR);
        });
    }

    function items() {
        return Array.prototype.slice.call(container.querySelectorAll('.ins-search-item'));
    }

    function setActive(index) {
        var list = items();
        list.forEach(function (node, i) { node.classList.toggle('active', i === index); });
        if (list[index]) list[index].scrollIntoView({ block: 'nearest' });
    }

    function open() {
        main.classList.add('show');
        input.focus();
        loadPagefind();
    }

    function close() {
        main.classList.remove('show');
    }

    function go(node) {
        if (node && node.getAttribute('data-url')) window.location.href = node.getAttribute('data-url');
    }

    document.addEventListener('click', function (e) {
        if (e.target.closest('.navbar-main .search')) {
            e.preventDefault();
            open();
            return;
        }
        if (!main.classList.contains('show')) return;
        if (e.target.closest('.ins-close') || e.target === main) {
            close();
            return;
        }
        var item = e.target.closest('.ins-search-item');
        if (item) go(item);
    });

    input.addEventListener('input', function () {
        clearTimeout(timer);
        var query = input.value.trim();
        timer = setTimeout(function () { render(query); }, 150);
    });

    document.addEventListener('keydown', function (e) {
        if (!main.classList.contains('show')) return;
        var list = items();
        var index = list.findIndex(function (node) { return node.classList.contains('active'); });
        if (e.key === 'Escape') {
            close();
        } else if (e.key === 'ArrowDown' && list.length) {
            e.preventDefault();
            setActive((index + 1) % list.length);
        } else if (e.key === 'ArrowUp' && list.length) {
            e.preventDefault();
            setActive((index - 1 + list.length) % list.length);
        } else if (e.key === 'Enter') {
            go(list[index >= 0 ? index : 0]);
        }
    });
})(window.PAGEFIND_CONFIG);
