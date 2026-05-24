(function () {

    class UniversalSPA {

        constructor(options = {}) {

            this.containerSelector =
                options.container || '#app';

            this.container =
                document.querySelector(this.containerSelector);

            this.loadingClass =
                options.loadingClass || 'spa-loading';

            this.init();
        }

        // ===============================
        // NAVIGATE
        // ===============================
        async navigate(url, push = true) {

            try {

                document.body.classList.add(this.loadingClass);

                const response = await fetch(url, {
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                });

                if (!response.ok) {
                    throw new Error('Page load failed');
                }

                const html = await response.text();

                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');

                const newContainer = doc.querySelector(this.containerSelector);

                if (!newContainer) {
                    throw new Error(`${this.containerSelector} not found`);
                }

                // replace content
                this.container.innerHTML = newContainer.innerHTML;

                // ✔ 1. title sync
                const pageTitle =
                    doc.querySelector('.js-page-title')?.innerText ||
                    doc.querySelector('h1')?.innerText ||
                    doc.querySelector('title')?.innerText ||
                    'Dashboard';

                document.title = pageTitle;

                // ✔ 2. header sync
                document.querySelectorAll('.js-page-title')
                    .forEach(el => el.innerText = pageTitle);

                // ✔ 3. active links
                this.updateActiveLinks();
                // update URL
                if (push) {
                    history.pushState({ url }, '', url);
                }

                // scroll top
                window.scrollTo(0, 0);

                // update active menu
                this.updateActiveLinks();

                // hook
                document.dispatchEvent(
                    new CustomEvent('spa:loaded', {
                        detail: { url }
                    })
                );

            } catch (error) {

                console.error('[SPA ERROR]', error);

            } finally {

                document.body.classList.remove(this.loadingClass);
            }
        }

        // ===============================
        // VALID LINK CHECK
        // ===============================
        isValidLink(link) {

            if (!link) return false;

            const href = link.getAttribute('href');

            if (
                !href ||
                href.startsWith('#') ||
                href.startsWith('mailto:') ||
                href.startsWith('tel:') ||
                href.startsWith('javascript:')
            ) {
                return false;
            }

            if (
                link.target === '_blank' ||
                link.hasAttribute('download') ||
                link.hasAttribute('no-spa')
            ) {
                return false;
            }

            const url = new URL(href, location.origin);

            return url.origin === location.origin;
        }

        // ===============================
        // ACTIVE LINKS (Laravel-like)
        // ===============================
        updateActiveLinks() {

            const current =
                location.pathname.replace(/\/$/, '');

            document.querySelectorAll('a[href]').forEach(link => {

                const url = new URL(link.href, location.origin);
                const path = url.pathname.replace(/\/$/, '');

                let active = false;

                // ROOT FIX (/)
                if (path === '/' || path === '') {
                    active = current === '' || current === '/';
                }

                // EXACT MATCH
                else if (path === current) {
                    active = true;
                }

                // PARENT MATCH (Laravel style)
                else if (
                    path !== '/' &&
                    path !== '' &&
                    current.startsWith(path + '/')
                ) {
                    active = true;
                }

                link.classList.toggle('active', active);
            });
        }

        // ===============================
        // INIT
        // ===============================
        init() {

            // click interceptor (single source of truth)
            document.addEventListener('click', (e) => {

                const link = e.target.closest('a');

                if (!this.isValidLink(link)) return;

                e.preventDefault();

                const url = link.href;

                this.navigate(url);
            });

            // back / forward
            window.addEventListener('popstate', () => {

                this.navigate(location.href, false);
            });

            // first load
            this.updateActiveLinks();
        }
    }

    window.SPA = new UniversalSPA();

})();