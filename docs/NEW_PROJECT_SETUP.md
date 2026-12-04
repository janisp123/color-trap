# New public project setup

Create from this template, choose the intended visibility explicitly, and keep the default branch `main`. On the new repo, enable squash merges, run a harmless PR to register the required checks, import the ruleset under Settings → Rules → Rulesets, and verify it is active with no bypass. Template generation does not carry over settings, secrets, or automation enrollment. Add real project tests before enabling automatic delivery, and verify the first merge and release independently. If a separate target is needed, record its scope and standing approval before enabling automatic deployment.

The included [public-project.json](github-rulesets/public-project.json) requires PR flow and the `protocol` baseline. Add the project's actual check when it has software to test. No server steps are needed for a repo-only project.

## Before publishing a public website or game

- Give each public project a recognizable share card: one static 1200 × 630 PNG or JPEG with a readable title and artwork that represents the page. A site with no public pages can skip this.
- Put `og:title`, `og:description`, `og:type`, `og:url` and an absolute HTTPS `og:image` in the initial HTML. Add the image alt text and dimensions; use a large-image card for services that read `twitter:card`. Make localized pages use the right title, description and URL. Do not rely on JavaScript or a favicon to supply the preview.
- Before calling the site live, fetch the canonical page and image without logging in, verify their content types and the actual image, and check a share preview on mobile or in a private test channel if available. Use a new image filename when replacing art so caches can distinguish it. Do not publish a public post just to test.
