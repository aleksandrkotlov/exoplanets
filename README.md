# Exoplanet explorer

An interactive page about all 6,488 confirmed exoplanets in the NASA Exoplanet Archive (20 December 2026).

Open it here: https://aleksandrkotlov.github.io/exoplanets/

- Look up any planet: size next to Earth, how wide its sun looks from there, orbit, star, year, distance, how it was found.
- See all planets by size and starlight, close to Earth, by position in the Galaxy, or by year of discovery.
- Rank planets by their similarity to Earth, and choose what counts: size, starlight, the star, the length of the year.

Plain HTML, CSS and JavaScript, no build step. `index.html` is the page, `app.js` the logic, `planet.js` draws the planets, `planets.json` holds the data (one planet per line, the first line names the columns).

To see it on your computer: `python -m http.server` in this folder, then open http://localhost:8000.

Data: NASA Exoplanet Archive, Planetary Systems Composite Parameters, doi:10.26133/NEA13. This work has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with the National Aeronautics and Space Administration under the Exoplanet Exploration Program. Typeface: Jost (SIL Open Font License).

The planet surfaces are invented. Sizes are to scale and colours show starlight.

Aleksandr Kotlov
