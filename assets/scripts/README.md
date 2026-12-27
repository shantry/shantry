# Navigation transitions

The directory titles use Cinzel at weight 800, and navigation links use
Dancing Script at weight 600 through `assets/css/home.css`. The
shared wordmark style adds gold scroll flourishes to each directory title.

Every directory has a self-contained HTML layout. On touch and desktop,
the entry button appears once the directory script and stylesheet are ready.
An inline script gives them up to 700 ms before showing the plain links to
avoid a flash of content during startup. With JavaScript disabled the
links are visible immediately. Keep the stylesheet and module version
parameters in sync across all seven directories.

The entry tap starts inline video and music together. The title and links
appear on timers independent of media loading. The shade fades above the
video so the playing layer stays opaque. The title clears its animation
after 850 ms and the directory clears its animations and grid transition
one second after reveal. Reduced motion skips the timed entrance and strike.

The homepage, Projects and Misleading Browser use the silent, pre-blurred
H.264 copy at `/assets/images/scheleton-soft.mp4`. Keep the original
`/scheleton.mp4` for pages using the sharp version. Tyler uses an H.264
copy with its original audio. Both copies have the MP4 index at the front.
To regenerate them from the repository root, run

```sh
ffmpeg -i scheleton.mp4 -map 0:v -an -vf 'gblur=sigma=4:steps=3,scale=384:384' -c:v libx264 -preset fast -crf 22 -pix_fmt yuv420p -movflags +faststart assets/images/scheleton-soft.mp4
ffmpeg -i assets/images/tyler.mp4 -c:a copy -c:v libx264 -crf 23 -preset fast -pix_fmt yuv420p -movflags +faststart assets/images/tyler-h264.mp4
```

Verify with touch WebKit, touch Chromium and a desktop window. Tap or
click to enter, check that video frames visibly change and `video.currentTime`
advances, then follow games/projects through the lightning exit. Projects
should reveal without a second entry prompt. Repeat with stalled CSS or
scripts and check that all six homepage links work. With stalled media
or paused animations, enter and confirm the links still appear and navigate.

Each directory link has a short destination description in its associated
`.link-info` tooltip, shown on hover or keyboard focus.

The directory pages use `linkStrike.js` to play the lightning and thunder exit.
Its final frame and the receiving page share Cinzel Regular typography in
`assets/css/linkTransition.css`.

To enable the matching arrival on a destination:

1. Include the following in its `<head>`, before its application scripts. Pages
   already using `home.css` have the transition stylesheet through its import.

   ```html
   <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400&family=DM+Sans:wght@400&display=swap" rel="stylesheet">
   <link rel="stylesheet" href="/assets/css/linkTransition.css">
   <script src="/assets/scripts/linkArrival.js"></script>
   ```

2. Add `data-arrival` to the corresponding directory link.

   ```html
   <a href="/projects/" data-arrival>games/projects</a>
   ```

The exit passes the displayed label, optional small-print subtitle and original
fragment in a `#__shantry_arrival=` URL fragment. The destination removes the
handoff from the address bar, displays the same centered title on black, and
fades the overlay away as its content becomes ready. The fragment travels across
origins and through ordinary redirects without changing server request routes.
Direct visits and reduced-motion navigation use the normal page entry. Directory
pages reveal their content automatically on a transition arrival and resume
music on user interaction if autoplay is blocked. The homepage sets its
background music volume to 35% through `data-background-volume` on the body.
Other directory pages use the default 14%.

The outgoing transition pauses background music and starts thunder
in the tap or click handler. If playback is unavailable, the link still navigates
after the visual transition. Going back restores music that was playing
before the strike.

For mobile preview testing, use a server that supports byte ranges for MP3 and
MP4 playback. From the repository root:

```sh
npm exec --yes --package=http-server@14.1.1 -- http-server . -a 192.168.1.222 -p 4000 -c-1 -d false --no-dotfiles
```

A request with `Range: bytes=0-1` to `/assets/audio/thunder.mp3` or
`/assets/images/scheleton-soft.mp4` should return HTTP 206. Python's default static server
does not support these range requests.

All existing local HTML destinations of the lightning-enabled directories are
wired, along with the homepage's five separately hosted destinations (Drop Zone,
RadiObama, **you**, Gather Round Trivia and RSVP). External partner links and
missing destinations retain ordinary navigation after the lightning exit.

For the separately hosted apps, the shared assets are mirrored at
`~/obaffle/dropbox-site/static/shantry-transition/` and publicly served by Drop
Zone's existing `/static/shantry-transition/` route. See the Obaffle root README
for the mirror update procedure and the public entry points. This allows the
radio, downloader and trivia services to serve updated pages without a restart.

## Deploying from the home server

The server checkout uses GitHub CLI as its HTTPS credential helper in the local
Git configuration. Run `gh auth login --hostname github.com --git-protocol https --web`
on the server and approve the device sign-in using a GitHub account with write
access. Check the connection with `git push --dry-run origin main`. Future
publishing pushes use `git push origin main`. Confirm the Pages workflow and the
served files on `shantry.com` after pushing.

### Dark and light themes

Standalone projects with a theme selector load `/assets/css/themeSelector.css`
and `/assets/scripts/themeSelector.js` in the document head and set
`data-theme="dark"` on the HTML element. The selector defaults to dark and
remembers the visitor's choice in the shared `shantry-theme` local storage key.
Add page-specific dark colors for custom surfaces and controls with
`html[data-theme="dark"]` selectors. Scribes uses its existing ribbon controls
with the same preference.

### Christmas homepage

The homepage alone loads `assets/css/christmas.css`. A seasonal greeting
above the original wordmark appears during the title entrance and fades
when the directory is revealed. Two sparse layers of gently drifting snow
overlay the background video on touch and desktop. Reduced-motion visitors
see stationary snow and the immediate directory reveal.

To end the seasonal theme, remove the Christmas stylesheet and greeting
and snow elements from `index.html`, restoring the original standalone
wordmark. Remove the unused seasonal stylesheet.

## Public privacy and terms pages

The public policies live at `/privacy/` and `/terms/` and share `assets/css/legal.css`.
Obaffle and Coolmath link directly to sections in these documents. Keep existing
section IDs stable. Update the matching disclosure when a project changes what
it sends, stores, or shares. The homepage and projects directory link to both
pages. The IP lookup project explains the external lookup before sending the
visitor’s address. The old terms popup and its dismissal cookie are retired.
AdSense settings and consent management are configured separately from these pages.

Preview both policy pages and their links from the site root. Coordinate first
publication with the Obaffle guest and listener link changes. Confirm the public
contact address and publication date before release.
