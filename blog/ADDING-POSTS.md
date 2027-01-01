# Add a SixCast post
1. In `blog/posts.json`, copy an existing entry and edit its title, summary, description, dates, categories, cover path and article body HTML. Give a **new** post a unique path like `free-cricket-overlay-obs-studio/` (not an existing legacy .html path). Use H2/H3 and include FAQs in the body. Keep existing URLs unchanged.
2. From the repository root run `python3 blog/build.py`. It creates the new clean URL's static HTML, updates listing cards and sitemap, and retains the four original URLs.
3. Preview locally and verify the new article and menu link; commit posts.json plus generated pages and sitemap together. No score, Studio or app code is involved. Do not publish sample/draft posts.
