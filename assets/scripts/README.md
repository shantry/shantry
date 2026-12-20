# Navigation transitions

The directory pages use `linkStrike.js` to play the lightning and thunder exit.
Its final frame and the receiving page share the typography in
`assets/css/linkTransition.css`.

To enable the matching arrival on a destination:

1. Include the following in its `<head>`, before its application scripts. Pages
   already using `home.css` have the transition stylesheet through its import.

   ```html
   <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400&family=Satisfy&display=swap" rel="stylesheet">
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

All existing local HTML destinations of the lightning-enabled directories are
wired, along with the homepage's five separately hosted destinations (Drop Zone,
RadiObama, TubeDrop, Gather Round Trivia and RSVP). External partner links and
missing destinations retain ordinary navigation after the lightning exit.

For the separately hosted apps, the shared assets are mirrored at
`~/obaffle/dropbox-site/static/shantry-transition/` and publicly served by Drop
Zone's existing `/static/shantry-transition/` route. See the Obaffle root README
for the mirror update procedure and the public entry points. This allows the
radio, downloader and trivia services to serve updated pages without a restart.
