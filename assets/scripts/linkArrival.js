// Load synchronously in the head so the previous page's final frame is visible
// before the destination content can paint.
(() => {
    const url = new URL(location.href);
    const marker = '#__shantry_arrival=';
    const fragment = url.hash.startsWith(marker);
    const payload = fragment ? url.hash.slice(marker.length) : url.searchParams.get('__shantry_arrival');
    if (!payload) return;

    let arrival;
    try {
        arrival = JSON.parse(fragment ? decodeURIComponent(payload) : payload);
    } catch {
        arrival = null;
    }
    if (fragment) {
        url.hash = typeof arrival?.hash === 'string' ? arrival.hash : '';
    } else {
        url.searchParams.delete('__shantry_arrival');
    }
    history.replaceState(history.state, '', url);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof arrival?.title !== 'string' || !arrival.title.trim()) return;

    const title = document.createElement('div');
    title.className = 'shantry-arrival__title';
    title.textContent = arrival.title;
    if (typeof arrival.note === 'string' && arrival.note) {
        const note = document.createElement('small');
        note.textContent = arrival.note;
        title.append(note);
    }

    const overlay = document.createElement('div');
    overlay.className = 'shantry-arrival';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.append(title);
    document.documentElement.append(overlay);
    window.shantryArriving = true;

    let fading = false;
    function reveal() {
        if (fading) return;
        fading = true;
        overlay.classList.add('is-fading');
        overlay.addEventListener('transitionend', () => overlay.remove(), { once: true });
        setTimeout(() => overlay.remove(), 1000);
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (fading) return;
        // Paint the held title before starting the fade, even on a cached page.
        requestAnimationFrame(() => requestAnimationFrame(reveal));
    }, { once: true });
    // A slow or failed resource should never leave the visitor behind an overlay.
    setTimeout(reveal, 6000);
    window.addEventListener('pagehide', () => overlay.remove(), { once: true });
})();
