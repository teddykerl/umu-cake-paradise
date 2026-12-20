# Umu Cake Paradise: research notes

Everything on the site comes from the business's own Facebook page. Nothing was invented.

## The page

- https://www.facebook.com/profile.php?id=61558075147279
- It was the only "Umu Cake Paradise" in a Facebook search: a caterer in Barnesville, Monrovia, with about 1K followers.
- A web search found no other site or listing for the business.

## Facts from the page

| What | Value | Source |
|---|---|---|
| Category | Caterer | Page intro |
| Bio | "Bringing you the taste of a heavenly made cake." | Page intro |
| Location | Barnesville, Monrovia, Liberia | Page intro |
| Phone / WhatsApp | 0775 556 954 | Page contact info; posts ("Call / WhatsApp: 0775556954") |
| Baker | Umu Sheriff (signs her posts) | Posts |
| Established | 2024 | Their logo ("ESTABLISHED 2024"); first post April 2024 |
| Rating | Not yet rated (0 reviews) | Page |
| Opening hours | **Not posted** | — |
| Menu or prices | **Not posted** ("super affordable", "prices that fit your budget") | Posts |
| Email, Instagram | None found | — |

## Their words used on the site

- "Sweet, fresh, and made with love"
- "I don't just bake cake, I bake happiness"
- "From birthdays to weddings, we've got your cake covered."
- "We do both serving cakes and graduation cakes"
- "Delicious designs, on-time delivery, and prices that fit your budget."
- "Suprise your love ones" (the site writes "Surprise your loved ones")
- Cover photo: "Bake With Joy", "Join Our Sweet Journey"

Customer names in their posts are left off the site.

## What they make (from their posts and photos)

- **Cakes:** birthday, graduation (including first-grade, back-to-school cakes) and wedding cakes (wedding is in their own words; there's no wedding photo on the site).
- **Surprise packages:** cakes with rose bouquets, money bouquets, balloons, gift boxes and baskets. The photos show these.
- **Cupcakes:** seen in their photos. The cupcake section is a drawn illustration, and the site says so.
- **Anniversaries:** a "Happy Anniversary" cake appears in their photos.

## Photos

- **What was reviewed:** the page has about 490 photos. They were reviewed as thumbnails, and 46 were opened full size.
- **What was kept:** 14 full-size photos (mostly 1536×2048) that show only cakes or packages are in `src/fb/`. `docs/build_images.py` rebuilds every web image from them.
- **Left out:**
  - **Edited or generated images:** photos Facebook stores as separate 720px PNG files, a sign of edited or generated images.
  - **Watermarks:** a cake with another account's watermark.
  - **Reposts:** white-background studio shots with a corner badge that look reposted.
  - **Children:** cakes topped with photos of children.
  - **Brand logos:** the Chelsea crest cake.
  - **People:** customer photos with people in them.
  - **Personal details:** a photo of a phone recharge card (deleted).
- **Comparison slider:** it compares two of their first-grade cakes (p036 and p281). There is no "then and now" post.

## Logo

- Their own logo is a round pink badge reading "UMU CAKE PARADISE / ESTABLISHED 2024". It has two cupcake icons around a stock photo of a chef, so it can't be cut out cleanly.
- The site uses a redrawn mark (`docs/make_logo.py`) in the badge's pink:
  - a line-drawn cupcake with a heart
  - "Umu" in Dancing Script
  - "CAKE PARADISE" in Outfit
- Both fonts are under the SIL Open Font License.
