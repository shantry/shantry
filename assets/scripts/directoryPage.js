const entry = document.querySelector('.entry-overlay');
const title = document.getElementById('site-title');
const content = document.getElementById('site-directory');
const background = document.querySelector('.site-background');
const desktopStyle = document.getElementById('desktop-style');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = navigator.maxTouchPoints > 0 || matchMedia('(hover: none), (max-width: 48rem)').matches;
const backgroundVolume = Number(document.body.dataset.backgroundVolume ?? 0.14);
const audio = document.getElementById('audio');

function playMedia() {
    if (audio) {
        audio.volume = backgroundVolume;
        audio.play().catch(() => {});
    }
    if (mobile) return;
    const visuals = background.querySelector('.background-visuals');
    if (visuals) {
        background.append(visuals.content.cloneNode(true));
        visuals.remove();
    }
    const video = document.getElementById('video');
    if (video) {
        background.hidden = false;
        video.playbackRate = Number(video.dataset.playbackRate || 1);
        video.play().catch(() => {});
    }
}

function revealDirectory() {
    document.body.classList.remove('entry-pending');
    document.body.classList.add('is-revealed');
    title.classList.add('entrance-complete');
    content.inert = false;
    if (mobile) content.classList.add('entrance-complete');
    else setTimeout(() => content.classList.add('entrance-complete'), 850);
}

entry.addEventListener('click', () => {
    document.body.classList.remove('entry-pending');
    entry.disabled = true;
    if (entry.classList.contains('media-entry') || mobile || reducedMotion.matches) {
        entry.hidden = true;
        revealDirectory();
    } else {
        document.body.classList.add('is-entering');
        setTimeout(() => title.classList.add('entrance-complete'), 850);
        setTimeout(() => { entry.hidden = true; }, 240);
        setTimeout(() => {
            revealDirectory();
            title.focus({ preventScroll: true });
        }, 2240);
    }
    playMedia();
});

function enableDesktop() {
    if (entry.disabled || document.body.classList.contains('is-revealed')) return;
    entry.classList.remove('media-entry');
    document.body.classList.add('entry-pending');
    content.inert = true;
    entry.hidden = false;
    import('./linkStrike.js?v=2').catch(() => {});
}

// All devices start with usable links in ordinary HTML. Only a desktop with
// its optional stylesheet loaded can enable the full-screen entrance.
if (mobile) {
    // Also tolerate a browser combining an older cached page with this script.
    background.hidden = true;
    document.body.classList.add('is-entering');
    revealDirectory();
    entry.classList.add('media-entry');
    entry.querySelector('.entry-overlay__tap').textContent = 'tap to play music';
    entry.hidden = false;
} else if (window.shantryArriving) {
    revealDirectory();
    playMedia();
    import('./linkStrike.js?v=2').catch(() => {});
} else {
    entry.classList.add('media-entry');
    entry.querySelector('.entry-overlay__tap').textContent = 'tap to play music';
    entry.hidden = false;
    if (desktopStyle) {
        if (desktopStyle.media === 'screen') {
            enableDesktop();
        } else {
            desktopStyle.addEventListener('load', enableDesktop, { once: true });
        }
    }
}

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        for (const row of content.querySelectorAll('.directory li:is(:hover, :has(a:focus-visible))')) {
            row.classList.add('info-dismissed');
        }
    }
});

for (const row of content.querySelectorAll('.directory li')) {
    const resetInfo = () => row.classList.remove('info-dismissed');
    row.addEventListener('pointerleave', resetInfo);
    row.addEventListener('focusout', resetInfo);
}
