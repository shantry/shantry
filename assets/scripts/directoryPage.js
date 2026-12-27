const entry = document.querySelector('.entry-overlay');
const title = document.getElementById('site-title');
const content = document.getElementById('site-directory');
const background = document.querySelector('.site-background');
const style = document.getElementById('directory-style');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const audio = document.getElementById('audio');
const video = document.getElementById('video');

function playMedia() {
    if (document.body.classList.contains('is-navigating')) return;
    // A transition arrival or a restored tab may need another user gesture.
    if (video.paused && !video.error) video.play().catch(() => {});
    if (!audio.muted && audio.paused && !audio.error) audio.play().catch(() => {});
}

function startBackground() {
    background.hidden = false;
    video.muted = video.defaultMuted;
    video.defaultPlaybackRate = Number(video.dataset.playbackRate || 1);
    video.playbackRate = video.defaultPlaybackRate;
    audio.volume = Number(document.body.dataset.backgroundVolume ?? 0.14);
    playMedia();
    document.addEventListener('click', playMedia);
    document.addEventListener('keydown', playMedia);
    window.addEventListener('pageshow', playMedia);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) playMedia();
    });
}

function revealDirectory() {
    document.body.classList.add('is-revealed');
    title.classList.add('entrance-complete');
    content.inert = false;
    // Clear the transparent keyframes and collapsed track even on a paused animation clock.
    setTimeout(() => document.body.classList.add('entrance-complete'), 1000);
}

entry.addEventListener('click', () => {
    document.body.classList.replace('entry-pending', 'is-entering');
    entry.disabled = true;
    if (reducedMotion.matches) {
        entry.hidden = true;
        revealDirectory();
        title.focus({ preventScroll: true });
    } else {
        setTimeout(() => { entry.hidden = true; }, 240);
        setTimeout(() => title.classList.add('entrance-complete'), 850);
        setTimeout(() => {
            revealDirectory();
            title.focus({ preventScroll: true });
        }, 2240);
    }
    // Start both tracks inside the tap. Neither is a prerequisite for revealing links.
    startBackground();
});

function enableEffects() {
    document.documentElement.classList.remove('loading-effects');
    import('./linkStrike.js?v=2').catch(() => {});
    if (window.shantryArriving || content.contains(document.activeElement) || window.scrollY > 0) {
        revealDirectory();
        startBackground();
        return;
    }
    document.body.classList.add('entry-pending');
    content.inert = true;
    entry.hidden = false;
}

// Leave the plain HTML links alone until the entry handler and styles are both ready.
if (style.media === 'all') {
    enableEffects();
} else {
    style.addEventListener('load', enableEffects, { once: true });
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
