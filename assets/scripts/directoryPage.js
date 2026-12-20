import './linkStrike.js';

const entry = document.querySelector('.entry-overlay');
const title = document.getElementById('site-title');
const content = document.getElementById('site-directory');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

content.inert = true;

if (window.shantryArriving) {
    entry.disabled = true;
    document.body.classList.add('is-entering', 'is-revealed');
    content.inert = false;
    // Navigation may reset browser autoplay permission. Resume the site's music
    // with the visitor's next interaction if its initial play attempt is blocked.
    const audio = document.getElementById('audio');
    const video = document.getElementById('video');
    audio.volume = 0.14;
    video.play().catch(() => {});
    audio.play().catch(() => {
        const resumeAudio = () => {
            if (document.body.classList.contains('is-navigating')) return;
            document.removeEventListener('click', resumeAudio);
            document.removeEventListener('keydown', resumeAudio);
            audio.play().catch(() => {});
        };
        document.addEventListener('click', resumeAudio);
        document.addEventListener('keydown', resumeAudio);
    });
}

entry.addEventListener('click', () => {
    entry.disabled = true;
    document.body.classList.add('is-entering');

    // Let the title finish its entrance, then hold it on black for 1.5 seconds.
    setTimeout(() => {
        document.body.classList.add('is-revealed');
        content.inert = false;
        title.focus({ preventScroll: true });
    }, reducedMotion.matches ? 0 : 2240);

    audioPlay();
    videoPlay();
});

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
