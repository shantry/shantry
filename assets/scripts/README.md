# Navigation transitions

The directory titles and navigation links share Cinzel through
`assets/css/home.css`, with titles at weight 800 and links at weight 400. The
shared wordmark style adds gold scroll flourishes to each directory title.

On touch devices, the entry overlay is removed immediately after tapping.
The background video uses an unfiltered, unscaled layer and the directory
expands without a grid transition to avoid mobile WebKit compositing issues.
Media playback failures do not prevent the directory from being revealed.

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
music on user interaction if autoplay is blocked.

On touch devices, the outgoing transition pauses background music and starts
thunder in the tap handler, without requiring the audio to be seekable first.
If playback is unavailable, the link still navigates after the visual transition.
Going back restores music that was playing before the strike.

For mobile preview testing, use a server that supports byte ranges for MP3 and
MP4 playback. From the repository root:

```sh
npm exec --yes --package=http-server@14.1.1 -- http-server . -a 192.168.1.222 -p 4000 -c-1 -d false --no-dotfiles
```

A request with `Range: bytes=0-1` to `/assets/audio/thunder.mp3` or
`/scheleton.mp4` should return HTTP 206. Python's default static server
does not support these range requests.

All existing local HTML destinations of the lightning-enabled directories are
wired, along with the homepage's five separately hosted destinations (Drop Zone,
RadiObama, TubeDrop, Gather Round Trivia and RSVP). External partner links and
missing destinations retain ordinary navigation after the lightning exit.

For the separately hosted apps, the shared assets are mirrored at
`~/obaffle/dropbox-site/static/shantry-transition/` and publicly served by Drop
Zone's existing `/static/shantry-transition/` route. See the Obaffle root README
for the mirror update procedure and the public entry points. This allows the
radio, downloader and trivia services to serve updated pages without a restart.
