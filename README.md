# Umu Cake Paradise: website

A static site built on the Town Bakery template (the same one as Cess Cakes): `index.html`, `css/`, `js/` and `assets/`. There is no build step.

## Before it goes live

- [ ] Get the owner's permission to use their Facebook photos.
- [ ] Show the owner the redrawn logo (`assets/img/umu-logo.png`), which is styled on their round badge.
- [ ] Ask for opening hours and a street address beyond "Barnesville". Neither is posted, so the site says to message first.
- [x] Link previews: `og:image`, `og:url` and the canonical link point to https://teddykerl.github.io/umu-cake-paradise/.

## Preview

```powershell
cd umu-cake-paradise; python -m http.server 8772
```

Then open http://localhost:8772. Live site: https://teddykerl.github.io/umu-cake-paradise/

## Files

- **`docs/01-research-notes.md`:** every fact and its source, and which photos were left out and why.
- **`docs/fetch_photos.py`:** downloads the chosen Facebook photos to `src/fb/`. Facebook's links expire after a few weeks.
- **`docs/build_images.py`:** makes the web images, the comparison-slider crops and the link-preview image.
- **`docs/make_logo.py`:** draws the logo, the particle mark and the favicons. It needs the fonts in `src/fonts/`.
- **`src/`:** the original downloads and fonts. Don't upload it.

## Sections

| Section | What's in it |
|---|---|
| Hero | Sugar particles form the logo; "I don't just bake cake, I bake happiness." |
| Melt | Birthdays, Graduations, First grade, Showpieces |
| Back to school | A drag slider between two of their first-grade cakes |
| Recent work | A spiral of 14 of their photos |
| Cupcake | An exploded illustration, labelled as one |
| What we make | Birthday, graduation, back-to-school, bouquets, surprise packages |
| Surprise packages | Their gift packages, in their words |
| Order | WhatsApp 0775 556 954, the order builder, Facebook |
