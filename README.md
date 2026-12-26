# Cover Generator

By [codiletser](https://github.com/codiletser).

Made with love for Mimi ♥

Open `index.html` in a browser. No build step.

    index.html
    assets/css/        styles
    assets/img/        icon and link preview image
    js/app.js          panels, preview, export
    js/lib/            shared helpers
    js/data/           palettes and suggested photos
    js/layouts/        where the text goes
    js/backgrounds/    what is painted behind it

Any layout works with any background.

## Add more
- Background: call `defineBackground` in a file under `js/backgrounds/`.
- Layout: call `defineLayout` in a new file under `js/layouts/` and add its `<script>` line before `js/app.js`.
- Palette: one line in `js/data/palettes.js`. Stock item: one line in `js/lib/background.js`.

## Publish
Live at https://codiletser.com/cover-generator/. A Cloudflare Worker serves the files of the `main` branch.

## Credits
Free to use. Inspired by Apple Music and Spotify playlist covers and
[CoverX](https://coverx.vercel.app/) by Slowlydev.

## Legal
Apple, the Apple logo and Apple Music are trademarks of Apple Inc. Spotify and its logo are
trademarks of Spotify AB. This project is not affiliated with, sponsored or endorsed by either.

Fair use: the logos are shown only to identify the style of each platform, in a free,
non-commercial tool for personal playlist covers. No ownership is claimed and no right to use
these trademarks is granted. No logo file is part of this repository: by default they are loaded
from Wikimedia Commons. Suggested photos come from Unsplash under the Unsplash License.

You are responsible for the covers you make. Provided as is, without warranty. Rights holders
can request a change or removal by opening an issue.
