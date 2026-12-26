const entry = document.querySelector('.entry-overlay');
const title = document.getElementById('site-title');
const content = document.getElementById('site-directory');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(hover: none), (max-width: 48rem)');
const backgroundVolume = Number(document.body.dataset.backgroundVolume ?? 0.14);
const audio = document.getElementById('audio');
const video = document.getElementById('video');

function playMedia() {
    if (audio) {
        audio.volume = backgroundVolume;
        audio.play().catch(() => {});
    }
    if (video) {
        video.playbackRate = Number(video.dataset.playbackRate || 1);
        video.play().catch(() => {});
    }
}

function revealDirectory() {
    document.body.classList.remove('entry-pending');
    document.body.classList.add('is-revealed');
    content.inert = false;
    setTimeout(() => content.classList.add('entrance-complete'), 850);
}

entry.addEventListener('click', () => {
    // Make the links available before attempting optional media playback.
    document.body.classList.remove('entry-pending');
    entry.disabled = true;
    if (entry.classList.contains('media-entry') || mobile.matches || reducedMotion.matches) {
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

// Only enable the desktop gate once its handler is installed. A missing script
// leaves the ordinary HTML directory visible and all links usable.
if (window.shantryArriving) {
    revealDirectory();
    playMedia();
    if (audio) {
        const resumeAudio = () => {
            if (document.body.classList.contains('is-navigating')) return;
            document.removeEventListener('click', resumeAudio);
            document.removeEventListener('keydown', resumeAudio);
            audio.play().catch(() => {});
        };
        document.addEventListener('click', resumeAudio);
        document.addEventListener('keydown', resumeAudio);
    }
} else if (mobile.matches) {
    entry.classList.add('media-entry');
    entry.querySelector('.entry-overlay__tap').textContent = 'tap to play music';
    entry.hidden = false;
} else {
    document.body.classList.add('entry-pending');
    content.inert = true;
    entry.hidden = false;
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

import('./linkStrike.js').catch(() => {});
