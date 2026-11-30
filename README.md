
## Transformations tab

The main navigation now includes Transformations. The activity lives in
`transformations/` and opens inside the course site; its full-screen link opens
that same local activity directly. It works with the bundled MathJax SVG renderer
in `vendor/tex-svg.js`, so there is no CDN dependency for equations.

Practice starts with an empty graph and no hints. Choose a parent, apply
transformations, then check. Your equation is hidden by default in practice;
use Show equation to reveal it. Previous-step overlays are off by default.
Deploy the whole folder, including `vendor/`, `resources/`, and `transformations/`.

### Blue theme and movement arrows

The Transformations tab now matches the course blue. Move arrows can be toggled
on or off and follow the learner's most recent change. Axis-reflection buttons
reflect the entire current graph across the selected coordinate axis. Practice
questions are randomized; previous questions remain available within the session.
The preview-only note and duplicate activity heading have been removed.
