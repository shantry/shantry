(() => {
    const root = document.documentElement;
    const key = 'shantry-theme';
    let theme = 'dark';
    try {
        if (localStorage.getItem(key) === 'light') theme = 'light';
    } catch {
        // The selector still works when storage is unavailable.
    }
    root.dataset.theme = theme;

    document.addEventListener('DOMContentLoaded', () => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'shantry-theme-selector';
        function update() {
            root.dataset.theme = theme;
            button.textContent = theme === 'dark' ? '☀ Light mode' : '☾ Dark mode';
        }
        button.addEventListener('click', () => {
            theme = theme === 'dark' ? 'light' : 'dark';
            update();
            try {
                localStorage.setItem(key, theme);
            } catch {
                // Keep the current selection for this page.
            }
        });
        update();
        document.body.prepend(button);
    });
})();
