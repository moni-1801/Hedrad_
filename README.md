# Hedrad website (draft)

Static site, no dependencies. Open `index.html`, or edit content in `build.py` and run `python3 build.py`.
Do not edit the `.html` files directly; the build overwrites them.

## Artwork
- Files named `assets/img/m-*.jpg` are cut from the design mockups and upscaled. They are AI-style concept visuals, not Hedrad's built work, and look soft on large or high-density screens. Replace them with full-size originals (same file names) before launch.
- Files named `assets/img/real-*.jpg` are the old site's project photos, brightened.
- The labels on the two panel graphics are real text placed by `build.py` (`labeled()`), with the original lettering painted out of the images.
