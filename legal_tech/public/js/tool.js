(function () {
    const $ = (selector) => document.querySelector(selector);

    const el = {
        question: $('#choice_content h2'),
        hint:     $('#choice_hint'),
        actions:  $('#choice_actions'),
        yes:      $('.button_dark'),
        no:       $('.button_light'),
        outcome:  $('#result_content'),
        path:     $('#answer_path'),
        back:     $('#back_button'),
        restart:  $('#restart_button'),
    };

    /* Which node the tree starts at, per component chosen on index.html. */
    const COMPONENTS = {
        code:    'q_work',
        ontwerp: 'q_work',
        content: 'q_work',
        derden:  'q_license_modify',  // skips q_third_party
    };

    const component = (/[?&]c=([a-z]+)/.exec(location.search) || [, ''])[1];
    const start = COMPONENTS[component] || START;

    /* Builds the URL without losing the chosen component. */
    const url = (answers) => {
        const parts = [];
        if (COMPONENTS[component]) parts.push('c=' + component);
        if (answers) parts.push('a=' + answers);
        return parts.length ? '?' + parts.join('&') : location.pathname;
    };

    let current = start;  // id of the question or outcome being shown
    let path = [];        // answered questions: [{ id, choice }]

    const code = () => path.map((step) => (step.choice === 'yes' ? 'y' : 'n')).join('');

    /* Walks the tree from the start using a code such as "yyn". */
    function follow(answers) {
        current = start;
        path = [];
        for (const letter of answers) {
            const node = QUESTIONS[current];
            if (!node || node.type === 'outcome') break;
            const choice = letter === 'y' ? 'yes' : 'no';
            path.push({ id: current, choice });
            current = node[choice];
        }
    }

    function draw() {
        const node = QUESTIONS[current];
        const done = node.type === 'outcome';

        el.question.textContent = done ? node.title : node.text;

        el.hint.textContent = (!done && node.hint) || '';
        el.hint.hidden = done || !node.hint;

        el.actions.hidden = done;
        el.back.hidden = el.restart.hidden = path.length === 0;

        el.outcome.replaceChildren();
        el.outcome.hidden = !done;
        if (done) {
            const text = document.createElement('p');
            text.className = 'result_text';
            text.textContent = node.text;

            el.outcome.append(text);

            if (node.article) {
                const article = document.createElement('span');
                article.className = 'result_article';
                article.textContent = node.article;
                el.outcome.append(article);
            }
        }

        el.path.hidden = path.length === 0;
        el.path.replaceChildren(...path.map((step) => {
            const li = document.createElement('li');
            const b = document.createElement('b');
            b.textContent = step.choice === 'yes' ? 'Ja' : 'Nee';
            li.append(QUESTIONS[step.id].text + ' ', b);
            return li;
        }));
    }

    function answer(choice) {
        const node = QUESTIONS[current];
        if (node.type === 'outcome') return;
        path.push({ id: current, choice });
        current = node[choice];
        history.pushState(null, '', url(code()));
        draw();
    }

    function restart() {
        history.pushState(null, '', url(''));
        follow('');
        draw();
    }

    /* Turns a <div> into a button that also works with keyboard and screen readers. */
    function makeButton(element, action) {
        element.setAttribute('role', 'button');
        element.setAttribute('tabindex', '0');
        element.addEventListener('click', action);
        element.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                action();
            }
        });
    }

    makeButton(el.yes, () => answer('yes'));
    makeButton(el.no, () => answer('no'));
    makeButton(el.back, () => history.back());
    makeButton(el.restart, () => { location.href = 'index.html'; });

    const fromUrl = () => (/[?&]a=([yn]*)/.exec(location.search) || [, ''])[1];

    // Browser back/forward buttons: read the answers from the URL again.
    window.addEventListener('popstate', () => { follow(fromUrl()); draw(); });

    follow(fromUrl());
    draw();
})();
