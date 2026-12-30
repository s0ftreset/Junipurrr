# Junipurrr ☾

A little lore. A lot of emotional damage.

A personal home for Junipurrr's DreamJourney AI worlds, bots, and works in progress. Blackletter typography, dusty pink details, candlelit artwork, and Cricket, Editorial Supervisor.

## Explore Juni’s study

- The homepage features six recent additions and eight illustrated doors at `#library`. Browse the full catalog at `#collection` or open the world directory at `#worlds`.
- Browse characters and scenarios separately, combine search and genre filters, or keep favorites on a saved shelf in your browser.
- Each story has a shareable `#story/<id>` page for its premise, player role, complications, cast, optional opening previews, lore, and DJAI link.
- Worlds have their own `#world/<id>` pages and atmospheres: lounge, manor, stage, desert, stairs, romance, society, or dragon.
- The mood picker matches setting, relationship, and intensity. Questions can be skipped, and partial matches are labelled. “Let Cricket choose” picks a random story.
- Project notes support artwork, linked stories, progress stages, and finished releases. Cricket has opinions; the footer also hides the name graveyard.
- **On repeat** embeds Juni’s Spotify playlist, with an **Open in Spotify** link.
- The bouncing DVD can be paused and respects the device’s reduced-motion preference.

## Anime folder

`#world/anime` holds Musutafu Heights and Naruto Shippuden: Timeline Breaker, with a link to Juni's DJAI anime folder. Stories and world cards marked `shelf: "anime"` are excluded from the homepage, including search, saved results, featured stories, random picks, and mood recommendations. Existing story/world URLs, favorites, and scene-request choices remain available. Fourth Wing and Harry Potter remain on the main shelf. In Creator desk, use **Display location → Anime folder only** for future anime stories and their world cards.

## Publish on GitHub Pages

1. Open this repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose **main** and **/ (root)**, then click **Save**.
4. GitHub will show the published address when deployment finishes. For this repository, the expected address is `https://s0ftreset.github.io/Junipurrr/`.

The site is plain HTML, CSS, and JavaScript. No build, paid service, API key, or package installation is needed. Do not add a custom domain unless you own it.

## Add or update your bots and projects

Use **Creator desk** in the website footer:

1. Choose **The study**, **Stories**, **Worlds**, **Project notes**, or **Name graveyard**.
2. Choose an existing entry to edit it, or **Start a new entry**.
3. Edit the fields. Stories support cast members, opening previews, lore notes, a world, mood-picker choices, a highlight and dated chat milestone, and a companion website. Worlds also support companion website links. The study controls your note, featured story, Cricket’s messages, profile details, and the Spotify section title, note, and playlist link.
4. **Save browser draft** previews changes on this device. It does **not** publish them.
5. Click **Export content.js**.
6. On GitHub, open `content.js` → pencil icon, replace its contents with the exported file's contents, and commit to `main`. You can also upload the exported file through **Add file → Upload files**, replacing the existing file.
7. GitHub Pages publishes the update. Allow a few minutes for its deployment and refresh the page.

The editor is available to visitors, but it only edits each visitor's own browser storage. It cannot change this repository or the live site. A visitor cannot see drafts stored in your browser. Do not use the public repository to store unpublished secrets.

**Back up as JSON** downloads a reusable backup for **Import content.json** on another device. Browser storage can be cleared; export drafts you want to keep. Edits that have not been saved with **Save browser draft** are not included in an export.

**Preview published version** shows the repository’s content without deleting the saved draft. **Reload saved draft** brings it back. Removing an entry only affects your draft, and the most recent removal can be undone. Backups from the original editor are still supported.

Favorites are separate from creator drafts and stay on the current device. Spoiler labels hide text visually; published lore is still part of the public website. Keep unpublished lore in your browser draft or private backups.

### Artwork

Add a file to `assets/` through GitHub, then enter its path (for example `assets/my-bot.webp`) in the editor's cover-image field. Alternatively use a stable HTTPS image URL that permits embedding. Use compressed WebP or JPEG for photographs and illustrations. Covers are cropped to fill the card.

### Direct editing

All published text and collection entries live in `content.js`:

- `profileUrl`: your DJAI creator link.
- `fictionLabUrl`: your optional FictionLab creator link, shown beside your DJAI profile and in the footer. Edit it in Creator desk → The study; leave it empty to hide it.
- `discord`: the handle copied by the Discord button.
- `about`: the introduction.
- `home`: the handwritten note, featured story ID and note, Cricket messages, and `spotifyTitle`, `spotifyNote`, and `spotifyUrl`. Paste a full `https://open.spotify.com/playlist/…` link; share parameters are removed when saving a browser draft.
- `worlds`: character and scenario entries (the original key is retained for backup compatibility).
- `collections`: world pages referenced by each story’s `worldId`.
- `notes`: project notes with statuses, optional artwork, links, and `storyId`.
- `graveyard`: rejected names with causes and verdicts.

Existing story descriptions, artwork, and direct bot links are preserved. Extra story sections only appear when their fields contain content. An entry without a direct `url` has a clearly labelled creator-profile button. Opening previews are summaries unless you supply the actual opening text. Add richer cast, player-role, opening, and lore details through the Creator desk as you develop them.

Keep entry IDs stable: they form shareable URLs. Lore entries use `{ title, text, spoiler }`; cast entries use `{ name, role, image }`; opening previews use `{ title, text, url }`. Mood values are defined in `core.js`. Leave a mood unspecified if it does not fit; the picker will not count it as a match.

## Preview locally

From this folder, run `python3 -m http.server 8000` and open `http://localhost:8000`. Serve the repository root, not its parent.

With Node.js available, run `node --test tests/content.test.cjs` for content, reference, artwork, backup migration, URL validation, filtering, and recommendation checks. No npm install is needed.

## Files

- `index.html` — page structure and editor.
- `style.css` — responsive gothic theme.
- `library.js` and `library.css` — shelf rules, sorting, filters, and the stained-glass Library.
- `app.js` — routing, collection browsing, recommendations, Cricket, and browser-only editor.
- `core.js` — shared content validation, backup migration, filtering, and matching rules.
- `content.js` — published content.
- `assets/hero.webp` — moonlit library banner with Juni, her pink axe and Cricket the orange tabby.
- `assets/juni-portrait.webp` — Juni’s supplied portrait in her lace veil with the pink axe.
- `assets/favicon.svg` — small crescent icon.
- `assets/cricket.svg` — sleeping orange tabby illustration.
- `tests/content.test.cjs` — dependency-free content and behavior checks.
- `.nojekyll` — tells GitHub Pages to serve these files directly.

Fonts use Google Fonts, with local system fallbacks. No analytics are included. The music section loads Spotify’s embedded player, which controls playback. The banner was made with the built-in image generation tool from the prompt: “A candlelit gothic study, the reference adult woman with long black hair, pink bows and crescent jewelry cuddling an orange tabby on the right, uncluttered dark study on the left for text; dusty pink and black palette; no text or UI.”

The Dragon Crown entries use Juni’s supplied Zhaevran portrait and approved Zhaedrik and Kharveth aerie artwork, optimized as WebP. Azheryth is a separate setting from Elyndor. The character buttons link directly to their published DJAI bots.

No Saints Here is featured on the homepage and leads the recorded chat milestones. Its 54k chat milestone is a manual snapshot supplied by Juni on November 11, 2026, not a live DJAI counter. Update the milestone and date in Creator desk → Stories. Cast biographies follow the supplied NSH lorebook; portraits are loaded from Juni’s FOXGLOVE website.

Supplied square posters use `artworkLayout: "poster"` to show the complete art without duplicate cover lettering. The desktop cursor uses a pink moon, changing to a heart on links and buttons; editable fields retain their text cursor. Hazelbrook is listed as a work in progress. The Gilded Household belongs to Elyndor (Junipurrr & HouseofNyx) and currently uses the labelled creator-profile fallback until its direct DJAI link is provided.

Scene requests live at `#requests` beside bot requests and notes at `#bot-requests`, after the desk. Both forms share the same inbox status and connect to Juni’s Formspree endpoint, `https://formspree.io/f/xkjrgpea`, and are open for suggestions. “Keep a copy” copies the current message without sending it. No request text is stored in browser storage or in this repository.

In Creator desk → The study, configure either `requestEndpoint` with a Formspree submission URL (`https://formspree.io/f/FORM_ID`, never an API key), or `requestFormUrl` with an owned hosted form link (for example Tally or Google Forms). The Formspree endpoint uses the styled inline form; a hosted link replaces it with a clearly labeled external request button. Set `requestStatus` to `open`, `selective`, or `paused`. Paused and creator-preview modes cannot send. Export/publish content.js to apply changes. Requests and optional handles go only to the configured provider; credit is opt-in and nothing is publicly listed. Confirm the receiving form’s visibility and settings before activating it.

The GitHub Pages site uses vanilla JavaScript AJAX via the existing `fetch` handler; no React, build step, or additional CDN library is needed. Bot requests use the subject `Bot request`. Casual notes use `Just yapping` and omit character and credit fields. The handler sends JSON with `Accept: application/json`, disables repeat submissions while waiting, and shows Cricket’s confirmation only after Formspree accepts the submission. Failed requests retain the typed idea.

Catalog update: six user-linked releases added (Fourth Wing: Let Canon Bleed, Musutafu Heights, Naruto Shippuden: Timeline Breaker, High Lord Rhaevor Veyr, Caer Avar, Valandir Merythil). Elyndor retains Junipurrr & HouseofNyx credit and now groups four stories. New descriptions use prior creation context; Rhaevor/Valandir details were checked against the current Valandir master lorebook. Uploaded artwork is WebP-encoded; `artworkRatio` supports `1 / 1`, `2 / 3`, or `4 / 3` with poster layout to preserve full compositions. Additional remembered projects without supplied release links were not silently marked available.

## November catalog additions

Merged Juni’s uploaded content export, including The Back Stairs artwork/cast edits and removal of After Hours, Feedback, and Hollowmere story entries. Empty world doors are omitted from the homepage; their existing world routes remain available. Preserved the Anime folder metadata. Added The Wolves of the Old Blood, The Affairs of Orchard House, Until Death, My Darling, Kang Jae-min, and Elyndor | The Living Realm with supplied DJAI links. Added six supplied images, including the premiere portrait for Yours, Privately and the Dead Kings poster. Added the Elyndor companion website to its world and Living Realm story. Landscape portraits support `artworkRatio: "3 / 2"`.

Rhydan Dunmere | The High Lord's Household is available as an original character in the standalone Keldrin March collection, using the supplied portrait and direct DJAI link.

### The camera roll

Open **Gallery** for all photos, or **View photo album** on a story with photos. Each album has a shareable address at `#gallery/<story-id>`. The page opens on one full image with its name underneath. Click the image or use the arrows to move through the album. Enlarge opens the same photo in a dialog.

To add a photo, open **Creator desk → Gallery → Start a new entry**. Enter a title and image description, and optionally add a scene note. Leave the story set to **None** for standalone generations, or pick a story to include the photo in its album. Use an image URL or a file already uploaded to `assets/`. Save the browser draft, then export and publish `content.js` as described above.

### After dark (18+)

The navigation's **18+** link opens `#adult`. Visitors confirm they are 18 or older before entering. Confirmation lasts for the tab session. **Leave & reset age check** clears it. This is a self-declared age gate, not identity verification or private hosting.

In **Creator desk → Stories**, check **18+ section (requires age confirmation)** and publish the content export. An **18+ world** marks all its linked stories as adult too. Adult entries are omitted from public search, favorites, recommendations, world lists, request choices, and gallery browsing. Direct story, world, and linked album addresses require the same age confirmation. Published files and artwork remain publicly accessible on GitHub Pages.

No existing bots have been reclassified. The new shelf starts empty until Juni selects its entries.

### Comfort corner

The homepage’s `#comfort` section features other creators’ bots separately from Juni’s own catalog. Add favorites in **Creator desk → Comfort corner**: a bot title, creator name, and original HTTPS bot link are required. A creator profile link, personal note, and cover artwork are optional. Creator names remain visible even without a profile link. Save the browser draft, then export and publish `content.js` as usual. Older backups gain an empty `comfort` list automatically.

Juni supplies every recommendation and personal note. The first three picks are Euphoria by Stormblessed, Vaelric by HouseOfNyx, and Nerith Tristam by AmandaDigsOk. An empty-state note appears if the list is cleared.


## Maintaining the Library

In Creator desk → Stories, use the filter picker to add settings, relationships, tropes or emotional damage. The Library also reads tags and mood answers. Choices within a row are alternatives, and each additional row narrows the results. Search includes cast names and world titles. Use the favorites checkbox for Juni’s shelf and the red flag note for a personal aside.

The added date controls Fresh off my desk. New entries default to the day they are created. Set the renovation date when you substantially revise an entry or replace its artwork. Existing dates reflect updates to this site. Chat sorting uses manually entered milestones such as 54k chats and skips unknown counts.

Cricket’s pick rotates on Monday UTC. Hearts, layout preference and the last five public visits stay in the visitor’s browser. The Library includes a Clear history control. Anime and age-gated stories are excluded from the main catalog, recent visits, the weekly pick and the homepage release shelf.
