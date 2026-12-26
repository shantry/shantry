const home = document.querySelector('.home');
const exitTitle = document.querySelector('.link-exit__title');
const lightning = document.querySelector('.lightning');
const canvas = lightning.querySelector('canvas');
const thunder = document.getElementById('thunder');
const music = document.getElementById('audio');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let resumeMusic = false;

// Split each segment into uneven steps while keeping the endpoints fixed.
function jaggedPath(start, end, depth, roughness) {
    if (depth === 0) {
        return [start, end];
    }

    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const offset = (Math.random() - 0.5) * roughness;
    const midpoint = {
        x: (start.x + end.x) / 2 - dy * offset,
        y: (start.y + end.y) / 2 + dx * offset
    };
    const first = jaggedPath(start, midpoint, depth - 1, roughness);
    return first.slice(0, -1).concat(jaggedPath(midpoint, end, depth - 1, roughness));
}

function drawBolt(x, y) {
    const context = canvas.getContext('2d');
    if (!context) {
        return;
    }

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const density = Math.min(devicePixelRatio, 2);
    canvas.width = width * density;
    canvas.height = height * density;
    context.scale(density, density);
    context.lineCap = 'round';
    context.lineJoin = 'round';

    const drift = Math.min(y * 0.42, width * 0.23);
    const start = { x: x + (x < width / 2 ? drift : -drift), y: -8 };
    const trunk = jaggedPath(start, { x, y }, 6, 0.85);

    function stroke(points, weight, color, halo) {
        context.beginPath();
        context.moveTo(points[0].x, points[0].y);
        for (const point of points.slice(1)) {
            context.lineTo(point.x, point.y);
        }
        context.lineWidth = weight;
        context.strokeStyle = color;
        context.shadowBlur = halo * density;
        context.shadowColor = '#669dff';
        context.stroke();
    }

    for (let index = 0; index < 6; index++) {
        const fork = trunk[6 + index * 8];
        const side = index % 2 === 0 ? -1 : 1;
        const reach = Math.min(width * 0.22, y * 0.5) * (0.55 + Math.random() * 0.65);
        const tip = { x: fork.x + side * reach, y: fork.y + reach * 0.75 };
        const branch = jaggedPath(fork, tip, 4, 0.95);
        const twig = branch[7];
        const twigTip = { x: twig.x + side * reach * 0.25, y: twig.y + reach * 0.65 };
        stroke(jaggedPath(twig, twigTip, 3, 0.9), 0.55, '#99c7ff8c', 4);
        stroke(branch, 1.15, '#c5deffe0', 7);
        stroke(branch.slice(0, 8), 1.6, '#ecf6ff', 9);
    }

    stroke(trunk, 7, '#6ca4ff88', 27);
    stroke(trunk, 3.2, '#f4faff', 13);

    const impact = context.createRadialGradient(x, y, 0, x, y, 36);
    impact.addColorStop(0, '#fff');
    impact.addColorStop(0.18, '#bbd8ffdb');
    impact.addColorStop(1, '#71a5ff00');
    context.fillStyle = impact;
    context.fillRect(x - 36, y - 36, 72, 72);
}

function delay(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}

async function playThunder() {
    await thunder.play();
    if (!thunder.ended) {
        await new Promise(resolve => thunder.addEventListener('ended', resolve, { once: true }));
    }
}

function navigateWithStrike(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reducedMotion.matches) {
        return;
    }

    event.preventDefault();
    if (document.body.classList.contains('is-navigating')) {
        return;
    }

    const link = event.currentTarget;
    const hit = link.getBoundingClientRect();
    const x = hit.left + hit.width / 2;
    const y = hit.top + hit.height / 2;
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const soundDuration = Number.isFinite(thunder.duration) ? thunder.duration * 1000 : 3800;
    const transitionDuration = Math.max(2750, Math.ceil(soundDuration));
    const destination = new URL(link.href);

    exitTitle.replaceChildren(...Array.from(link.childNodes, node => node.cloneNode(true)));
    if (link.hasAttribute('data-arrival')) {
        const label = exitTitle.cloneNode(true);
        const note = label.querySelector('small');
        const noteText = note?.textContent.trim();
        note?.remove();
        destination.hash = '__shantry_arrival=' + encodeURIComponent(JSON.stringify({
            title: label.textContent.trim(),
            note: noteText,
            hash: destination.hash
        }));
    }
    const startScale = parseFloat(getComputedStyle(link).fontSize) /
        parseFloat(getComputedStyle(exitTitle).fontSize);
    exitTitle.style.setProperty('--exit-x', `${x - width / 2}px`);
    exitTitle.style.setProperty('--exit-y', `${y - height / 2}px`);
    exitTitle.style.setProperty('--exit-scale', startScale);

    exitTitle.parentElement.hidden = false;
    lightning.hidden = false;
    document.body.classList.add('is-navigating');
    home.inert = true;

    // Start thunder in the tap gesture. Don't seek a clip that may not have
    // loaded metadata yet, or compete with the page's music for audio playback.
    resumeMusic = !music.paused;
    music.pause();
    const thunderTail = playThunder().catch(() => {});

    // Give the thunder time to finish, without letting a stalled audio load block the link.
    Promise.race([
        Promise.all([delay(transitionDuration), thunderTail]),
        delay(transitionDuration + 1200)
    ]).then(() => {
        if (document.body.classList.contains('is-navigating')) {
            window.location.href = destination.href;
        }
    });

    drawBolt(x, y);

    if (typeof window.confetti === 'function') {
        window.confetti({
            particleCount: 120,
            spread: 85,
            origin: { x: x / width, y: y / height },
            colors: ['#fff', '#328dff', '#92c8ff']
        });
    }
}

for (const link of home.querySelectorAll('.directory a')) {
    link.addEventListener('click', navigateWithStrike);
}

window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    document.body.classList.remove('is-navigating');
    exitTitle.parentElement.hidden = true;
    lightning.hidden = true;
    home.inert = false;
    if (resumeMusic) {
        resumeMusic = false;
        music.play().catch(() => {});
    }
});
