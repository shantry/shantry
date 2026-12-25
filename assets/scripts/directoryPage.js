// Entry and plain links must work while the optional exit effects load.
import('./linkStrike.js').catch(() => {});

const entry = document.querySelector('.entry-overlay');
const title = document.getElementById('site-title');
const content = document.getElementById('site-directory');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const touchScreen = matchMedia('(hover: none) and (pointer: coarse)');
const backgroundVolume = Number(document.body.dataset.backgroundVolume ?? 0.14);

// The title finishes at 740ms and the last staggered row by 790ms.
// Clear their transparent keyframes even if the animation clock stalls.
function finishEntrance(element) {
    setTimeout(() => element.classList.add('entrance-complete'), 850);
}

function dismissEntry() {
    finishEntrance(title);
    entry.disabled = true;
    if (touchScreen.matches || reducedMotion.matches) {
        entry.hidden = true;
    } else {
        setTimeout(() => { entry.hidden = true; }, 240);
    }
}

function revealDirectory() {
    document.body.classList.add('is-revealed');
    content.inert = false;
    finishEntrance(content);
}

content.inert = true;

if (window.shantryArriving) {
    document.body.classList.add('is-entering');
    dismissEntry();
    revealDirectory();
    // Navigation may reset browser autoplay permission. Resume the site's music
    // with the visitor's next interaction if its initial play attempt is blocked.
    const audio = document.getElementById('audio');
    const video = document.getElementById('video');
    audio.volume = backgroundVolume;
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
    document.body.classList.add('is-entering');
    dismissEntry();

    // Let the title finish its entrance, then hold it on black for 1.5 seconds.
    setTimeout(() => {
        revealDirectory();
        title.focus({ preventScroll: true });
    }, reducedMotion.matches ? 0 : 2240);

    const audio = document.getElementById('audio');
    const video = document.getElementById('video');
    if (audio) {
        audio.volume = backgroundVolume;
        audio.play().catch(() => {});
    }
    video?.play().catch(() => {});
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
