/* Publications page: expandable author lists and Abs/Bib boxes.
   BibTeX and abstracts live in js/publications-data.js. */
(function () {
    var SPEED = 22; // ms per character

    function setupAuthors(el) {
        var andWord = el.previousElementSibling;
        var less = el.getAttribute('data-less');
        var more = el.getAttribute('data-more');
        var count = parseInt(less, 10);
        var expanded = false;
        var timer = null;

        function step() {
            var target = expanded ? more : less;
            var current = el.textContent;
            if (current === target) {
                clearInterval(timer);
                timer = null;
                return;
            }
            if (target.indexOf(current) === 0) {
                // Switch colour and the "and" word at the empty point between the two texts
                if (current === '') {
                    el.classList.toggle('is-expanded', expanded);
                    if (andWord) andWord.style.display = expanded ? 'none' : '';
                }
                el.textContent = target.slice(0, current.length + 1);
            } else {
                el.textContent = current.slice(0, -1);
            }
        }

        function toggle() {
            expanded = !expanded;
            el.setAttribute('aria-expanded', String(expanded));
            el.title = expanded ? 'click to collapse' : 'click to view ' + count + ' more authors';
            if (!timer) timer = setInterval(step, SPEED);
        }

        el.addEventListener('click', toggle);
        el.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle();
            }
        });
    }

    function setupPanels(entry, data) {
        var links = entry.querySelector('.links');
        if (!links) return;
        var panel = document.createElement('div');
        panel.className = 'pub-panel';
        panel.hidden = true;
        links.insertAdjacentElement('afterend', panel);
        var openButton = null;

        function close() {
            if (openButton) {
                openButton.classList.remove('active');
                openButton.setAttribute('aria-expanded', 'false');
            }
            openButton = null;
            panel.hidden = true;
            panel.textContent = '';
        }

        function addButton(label, text, isCode) {
            var button = document.createElement('button');
            button.type = 'button';
            button.className = 'pub-link pub-btn';
            button.textContent = label;
            button.setAttribute('aria-expanded', 'false');
            button.addEventListener('click', function () {
                var wasOpen = openButton === button;
                close();
                if (wasOpen) return;
                var box = document.createElement(isCode ? 'pre' : 'p');
                box.textContent = text;
                panel.appendChild(box);
                panel.hidden = false;
                openButton = button;
                button.classList.add('active');
                button.setAttribute('aria-expanded', 'true');
            });
            links.appendChild(button);
        }

        if (data.abs) addButton('Abs', data.abs, false);
        if (data.bib) addButton('Bib', data.bib, true);
    }

    document.addEventListener('DOMContentLoaded', function () {
        var all = window.PUBLICATION_DATA || {};
        document.querySelectorAll('.authors-more').forEach(setupAuthors);
        document.querySelectorAll('.publication-entry[data-pub]').forEach(function (entry) {
            var data = all[entry.getAttribute('data-pub')];
            if (data) setupPanels(entry, data);
        });
    });
})();
