# Out Loud Together

Jekyll builds the templates and article folders into static HTML. The published site uses plain CSS and JavaScript.

## Preview

Run `./scripts/build` from the project root and open [the generated homepage](_site/index.html). For repeated edits, run `./scripts/build --watch` and refresh the generated page after each build. Restart the watcher after changing `_config.yml`.

The script uses Ruby 3.2 or newer with Bundler. It installs missing gems under `vendor/bundle` on first use. On macOS it checks for a newer Homebrew Ruby when the system Ruby is too old. Forms point to live services even in local previews.

Edit the source files below. Jekyll replaces the contents of `_site/` on each build.

## Accessibility checks

Use [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) as the design and testing target. The optional tests use Node 20 or newer. Run these commands from the project root.

```sh
./scripts/build
cd scripts/accessibility
npm ci
npx playwright install chromium
npm test
```

The tests scan the generated HTML with axe-core at 320 and 1280 CSS pixels, check for horizontal overflow, and exercise keyboard navigation and form feedback. They block external requests, including web fonts, and simulate Mailchimp and Formspree responses. Ordinary previews still submit to live services.

Before publishing, also check the following by hand. Automated tests alone cannot establish conformance.

- Navigate with Tab, Shift+Tab, Enter, Space and Escape. Check that focus stays visible and returns to the signup link after closing the dialog.
- With VoiceOver or NVDA, follow headings and table headers, draw cards, search the blog and check form errors and status announcements. Use a test audience or sandbox for completed submissions.
- Check 200% text size and 400% browser zoom, including the dialog, card questions, tables and menu. Check contrast over images and the playing video with the production fonts loaded.
- Check reduced motion and high contrast settings. Pause the video and scroll away and back. It should stay paused.

## Where to edit

| Change | Source |
| --- | --- |
| Navigation or footer across the whole site | `_includes/navigation.html`, `_includes/footer.html` |
| Shared page structure, metadata, CSS and script links | `_layouts/default.html` |
| Article layout, byline and heading | `_layouts/article.html` |
| Comment form and end-of-article promotion | `_includes/comments.html`, `_includes/article-cta.html` |
| Article text, archive summary and published comments | `_articles/<section>/<slug>.html` |
| Archive layout, featured story and section names | `blog.html`, `_data/sections.yml` |
| Blog search across headings, summaries and URLs | `assets/js/blog.js` |
| Homepage headline, featured stories, FAQ, themes and signup | `index.html` |
| Privacy policy | `privacy.html` |
| Shared design and page styles | `assets/css/` |
| Card questions, menu, forms and box tilt | `assets/js/` |

## Add a story

1. Copy `templates/article.html` into `_articles/love/`, `_articles/gifts/`, `_articles/queer-life/` or `_articles/research/`. Choose a unique lowercase filename with hyphens, such as `first-date-stories.html`.
2. Fill out the fields between the two `---` lines. The archive shows lower `order` numbers first in each section. All articles use the brand byline. Set `comments: false` to omit the form.
3. Write the article body below the fields. The layout supplies the heading, byline, comment form and closing promotion.
4. Build and check the new article and its listing in `_site/blog.html`. The sitemap updates automatically. Homepage selections are curated separately in `index.html`.

The filename determines the public URL. Moving a story between folders keeps its address. Renaming a file changes it. For an example of a published reader comment, see [the moving-in article](_articles/love/questions-for-queer-couples-before-moving-in.html).

## Publishing

For GitHub Pages with a branch source, publish the repository root with Jekyll enabled. For a host that accepts built files, publish the contents of `_site/`. Keep `CNAME` and the assets with the generated pages. The raw source HTML contains Liquid template tags and needs a build before viewing.

## Media

The interactive box uses `assets/images/box.png` for the cover. The front edge, printed guide and open tray are frames from the original footage (`box-edge.jpg`, `lid-guide.jpg` and `box-tray.jpg`). Native HTML details opens the box. CSS animates the lid and JavaScript adds the tilt. Keep the original PNG and MOV out of the published site.

The silent homepage clip `assets/video/fan.mp4` loops while at least half the video is visible. A play or pause button remains available throughout, and pausing turns off autoplay for that page view. It pauses offscreen or when the tab is hidden. With reduced motion, data saver or blocked autoplay, visitors see the still frame (`fan.jpg`) and a Play video button. Manual playback runs once and can be paused or replayed. The previous standalone unboxing video is excluded from the build.
