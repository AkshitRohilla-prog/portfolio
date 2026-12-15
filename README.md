# Akshit Rohilla · portfolio

**[Live site](https://akshit-rohilla.vercel.app/)**

A personal site (the main page plus three CV pages): plain HTML, CSS and JavaScript with no build step. Fonts and GSAP are hosted with the site, so no visitor data goes to Google Fonts or a CDN.

```
index.html            the whole page (all text lives here)
404.html              "page not found", no scripts
css/styles.css        all styling, colour tokens for dark + light at the top
js/main.js            theme toggle, menu, skills, parallax, scroll reveals
js/hero3d.js          the subtle node network behind the photo (desktop only, lazy-loaded)
js/vendor/            gsap.min.js + ScrollTrigger.min.js (GSAP 3.12.5)
assets/               photo, fonts, favicons, og-image.png, screenshots/
cv/                   the three CV pages (generated, see "Update a CV" below)
cv-data/              the CV text, one JSON file per CV (source for cv/, not deployed)
css/cv.css, js/cv.js  styling for the CV pages, and the tiny script that pauses the card scenes off-screen
assets/cv/            the two downloadable CV PDFs and the CV portrait
scripts/              build-time helpers only (screenshots, social image, favicons, build_cv.py)
vercel.json           clean URLs, caching + security headers, noindex for the CV, and the screenshots fallback rule
```

## Run it locally

Double-click `index.html`. Everything works from disk. Chrome may log a harmless warning about font preloads when opened from disk; it disappears once served.

For a setup closer to production, serve the folder:

```bash
npx serve .
```

## Common edits

### Replace the photo
Replace both `assets/photo-cutout.webp` and `assets/photo-cutout.png` with a transparent cutout at **838 × 1200**. Then regenerate the smaller copy and the social image:

```bash
python3 -c "from PIL import Image; im=Image.open('assets/photo-cutout.webp'); im.resize((560, 802), Image.LANCZOS).save('assets/photo-cutout-560.webp', quality=82)"
```

```bash
node scripts/generate-images.js
```

If the new image has a different size, update `width`/`height` on the `<img>` tags in the hero.

### Add a project screenshot
Screenshots are 1440 × 900 WebP files in `assets/screenshots/`.

**N-Queens:** save a real image as `assets/screenshots/n-queens.webp` and `js/main.js` shows it in place of the board diagram automatically. The **Student Community Portal** card shows `assets/screenshots/student-portal.webp`: its login page only, cropped to 16:10, because the project is private.

On Vercel, missing files in that folder are routed to `assets/screenshots/missing.txt` (see `vercel.json`), so the check never logs a 404. On other hosts a missing image logs one harmless 404 in the console.

**Other cards** have the image written into the HTML:

```html
<div class="project__media">
  <img src="assets/screenshots/NAME.webp" width="1440" height="900" loading="lazy" decoding="async"
       alt="Short honest description of what the screenshot shows">
</div>
```

### Project card layout
Every card follows the same order:
1. image (optional)
2. label (University / Personal), plus an **Individual project** badge (`.badge-solo`) for solo work
3. title
4. **What it does** box: a plain-language explanation. Team projects add a **My part** line (`.contrib__part`); currently only the Student Community Portal.
5. tags
6. **Technical detail**: expandable, for anything longer
7. buttons: **View live demo** (`pbtn pbtn--demo`) and **View on GitHub** (`pbtn pbtn--code`). The Shiv Enterprises card says **Visit site**.

Keep the visible text short and put extra detail inside the `<details>` block.

**Road Issues results row** (`.stats`, on that card only, not in the hero, meta tags or social image): EfficientNetV2-S, 98.89% accuracy and 0.9689 macro F1 on 633 held-out test images. The figures come from `Codes/road_damage_classification.ipynb` in road-issues-detection-ml-project (cell 52; test size in cell 16) and that repo's README. Never round up or add figures that aren't there.

### N-Queens diagram
The N-Queens card shows an inline SVG board, captioned "Illustration of one valid solution". Each queen is a hand-drawn SVG chess-queen silhouette (`.nq-body`, `.nq-detail`, `.nq-ball`), with a glow layer behind it (`.nq-glow`). Only the glow's opacity breathes, in a 3 s cycle staggered per row. The glow is static with reduced motion and pauses while the board is off-screen. The script in `js/main.js` (search for "N-Queens board") moves the queens between four verified 8-queens solutions. Each one has exactly one queen per row, so a queen only glides sideways along its own row, leaves a short cyan trail and the trail fades when it lands. Every resting position is a valid solution.

- **Desktop:** plays while the card is hovered or has keyboard focus, and stops when you leave.
- **Phones:** two changes when the board scrolls into view (finished within 5 seconds), and tapping the board shows the next arrangement.
- **Reduced motion:** no movement. With JavaScript off, the first solution is shown.

To change the arrangements, edit `SOLUTIONS` in the script. Each entry lists the column (0 to 7) of the queen in rows 1 to 8, and must be a valid solution. If `assets/screenshots/n-queens.webp` is added, that real image replaces the diagram automatically.

### Edit project text
All text is in `index.html`. Each project is one `<article class="card project …">`. Edit the "What it does" box (and "My part" where present), the `<details>` "Technical detail" block, the tags and the buttons in place. Rules worth keeping: no accuracy numbers, no project counts, no invented details.

### Edit skills
Each skill has two parts in the Skills section of `index.html`, joined by the same key:

```html
<button class="chip" type="button" aria-pressed="false" data-skill="pytorch">
  <span class="chip__name">PyTorch</span><span class="chip__src"><span class="sr-only">, from </span>Project</span>
</button>
...
<ul class="skill-notes" role="list">
  <li data-note-for="pytorch"><span class="skill-notes__name">PyTorch:</span> Trained the Road Issues Detection models.</li>
</ul>
```

- **Legend:** the three labels are explained in the `.skills-legend` list above the chips.
- **Every note must be unique.** No two chips share the same wording.
- **`chip__src`** is the source label: `Project`, `Coursework`, `Self-study`, or a combination. Every chip currently has a label; a chip without one still keeps even padding.
- **Notes:** each chip's note is the matching `<li data-note-for="…">` in that group's `skill-notes` list. Without JavaScript the full list is shown. With JavaScript the list is hidden, and selecting a chip shows its note in `skill-group__note`. Keep notes to a few words.
- **Group summary:** the text in `skill-group__note` is shown before anything is selected.
- Don't repeat the "Currently learning" line in the notes.
- **"See:" links:** a note can end with `<span class="skill-see">See: <a href="#project-road" data-see>Road Issues Detection</a></span>`. Clicking it scrolls to that card (ids `project-road`, `project-neighborly`, `project-portal`, `project-nqueens`, `project-shiv`) and highlights it briefly. Only add a link where the note already names that project. Coursework and Self-study skills get no link.

### Edit the journey
The Journey section has four groups (`.jgroup`):
- **Education:** the degree card with modules and languages.
- **University projects** and **Personal projects:** plain `<li>` items in a `.jlist`.
- **Currently learning:** small topic cards inside the commented `CURRENTLY LEARNING` block. Each `<li class="learn">` has a status ("Practising" or "Studying"), a title and a one-line description. Edit or add topics there.

Only March 2025 and the degree dates are real dates. Keep project items undated, and don't repeat the Skills section here.

### Edit contact links
The three Contact links are `.contact-link` items: "Email me" (the cyan main action), "Connect on LinkedIn" and "Explore my GitHub". The email address appears as text inside the email link.

### Colours
The tokens at the top of `css/styles.css` define the dark theme (`:root`, the default) and the light theme (`:root[data-theme="light"]`, used only when chosen with the toggle).

## Update a CV
The CV lives at `/cv` (choose a profile), `/cv/cybersecurity` and `/cv/software`. The homepage links there from the "My CV" section at the bottom.

- **Text on the CV pages:** edit `cv-data/cybersecurity.json` or `cv-data/software.json`, then run `python3 scripts/build_cv.py`. It rewrites the three files in `cv/` (header and footer are copied from `index.html`, so run it again after changing those). Never edit `cv/*.html` by hand. The pages copy the **public** PDF word for word, in the same order. Two things are left out on purpose: the school line under Education and the portfolio link, since the contact area shows only email, LinkedIn and GitHub. Never put a phone number or address in these files.
- **Download files:** `assets/cv/Akshit-Rohilla-Cybersecurity-CV-Full.pdf` and `assets/cv/Akshit-Rohilla-Software-Development-CV-Full.pdf` are served unchanged (they include the phone number; the button says "Includes contact details."). When you replace one, keep the file name and clear the metadata first: only Title "Akshit Rohilla – CV" and Author "Akshit Rohilla", no Creator, Producer, Subject or Keywords. Visitors get them as `Akshit-Rohilla-Cybersecurity-CV.pdf` / `Akshit-Rohilla-Software-Development-CV.pdf` (`download` attribute plus a `Content-Disposition` header in `vercel.json`).
- **Originals:** keep the four original PDFs in `cv-source/`. That folder is in `.gitignore` and `.vercelignore`, so it is never committed or deployed. The public PDFs are only the source for the page text; never link or upload them.
- **Hidden from search engines:** the three pages carry `<meta name="robots" content="noindex, nofollow">`; `vercel.json` sends `X-Robots-Tag: noindex, nofollow` for `/cv`, `/cv/*` and `/assets/cv/*`. They are not in a sitemap and not blocked in robots.txt (blocking would stop crawlers from seeing the noindex).
- **Portrait:** `assets/cv/cv-portrait.webp` is the photo from the PDF.
- **Card scenes:** inline SVG from `scripts/cv-scene-network.svg` and `scripts/cv-scene-code.svg` (CSS animation, transform and opacity only, paused off-screen, still with reduced motion).

## Regenerate screenshots and the social image

One-time setup:

```bash
cd scripts && npm install && npx playwright install chromium && cd ..
```

Capture all live projects (or pass one name: `road-issues`, `neighborly`, `shiv-enterprises`). Live addresses:

- Road Issues Detection: https://road-issues-detection-ml-project-9x3honm3mm9sznunnqxwr7.streamlit.app/
- Neighborly: https://akshitrohilla-prog.github.io/neighborly/
- Shiv Enterprises: https://shiv-enterprises-panipat.netlify.app/

```bash
node scripts/capture-screenshots.js
```

The script wakes a sleeping Streamlit app, waits for pages to finish loading, and saves the page exactly as rendered, cropped where noted:
- **Road Issues:** only the tabs, upload panel and damage classes. The app's header and sidebar show accuracy figures, which must stay off the portfolio.
- **Shiv Enterprises:** only the header (logo and business name) and the hero text. The crop leaves out the top strip with phone and WhatsApp numbers, the "Call" button, and the shop photo and caption (sign with numbers and tax IDs, a neighbouring shop sign, the street address). The owner's name and email are only in the About and Contact sections, far below the crop.

Check each image before using it: no personal data, no figures, no error banners.

Social image (`assets/og-image.png`, 1200 × 630, from `scripts/og-image.html`) and PNG favicons (from `assets/favicon.svg`). Keep the photo, name and tagline inside the central 630 × 630 square (x 285 to 915), because WhatsApp crops link previews to that square:

```bash
node scripts/generate-images.js
```

## Deploy

### Vercel (primary)
1. Push this folder to a GitHub repository.
2. Go to vercel.com → **Add New… → Project** → import the repository.
3. Framework preset: **Other**. Leave Build Command empty. Output Directory: `.` (the root).
4. Click **Deploy**. `404.html` and `vercel.json` are picked up automatically.
5. Optional: **Settings → Domains** to add your own domain.
6. Live address: **https://akshit-rohilla.vercel.app**. It is set in `index.html` (canonical, `og:url`, `og:image`, `twitter:image`). If you add a custom domain, replace that address in those four tags.

Every push to the main branch redeploys automatically.

### GitHub Pages
**Settings → Pages → Deploy from a branch → `main` / root**. The site works as is. `404.html` uses root-relative paths (`/css/…`), so its styling only applies on a user site (`username.github.io`) or a custom domain. On a project site (`username.github.io/portfolio/`), change the three `/…` paths in `404.html` to `/portfolio/…`.

### Netlify
**Add new site → Import from Git**, no build command, publish directory `.`. `404.html` is used automatically. `vercel.json` is ignored; add a `_headers` file if you want the same caching rules.

## Optional additions
- A real screenshot at `assets/screenshots/n-queens.webp` (picked up automatically).

## Notes
- **Theme:** dark is the default for every visitor, whatever their device setting, including with JavaScript off. The light theme appears only when someone chooses it with the toggle, and that choice is remembered (`localStorage`).
- **Hero network:** Three.js was not needed. The network is a small Canvas 2D script (about 5 KB). It loads after the page has finished loading, on every screen size (30 nodes on phones, 42 on larger screens), with reduced motion off. It caps pixel density at 1.5 and pauses when hidden or scrolled away.
- **Phones and tablets:** the photo stage (glow, network, floating chips, cyan edge) sits above the headline, so it looks like the desktop hero.
- **Cursor glow:** on desktop with a mouse, a soft light follows the pointer. The section under it brightens slightly, and the card or skill group under it gets a spotlight (`.cursor-glow`, `.glow-on`, `.is-lit` in `css/styles.css`; script in `js/main.js`). It is off on touch screens and with reduced motion.
- With JavaScript off, every section is still fully readable, in the dark theme.
- Scroll reveals only fade opacity, never `visibility`. Content that hasn't been revealed yet stays reachable by keyboard, and anything that receives focus is revealed at once.
- Link previews use the description "Software Engineering student in Berlin. Building software, learning to secure it." (81 characters), set in the `description`, `og:description` and `twitter:description` tags.
- **Cache busting:** `index.html` loads `css/styles.css?v=…` and `js/main.js?v=…`, and `main.js` loads `js/hero3d.js?v=…`. Change the `?v=` value in both files whenever CSS or JS changes. `vercel.json` also tells browsers to re-check those files on every visit.
- Fonts: Sora, DM Sans and JetBrains Mono under the SIL Open Font License (`assets/fonts/LICENSE-OFL.txt`).
