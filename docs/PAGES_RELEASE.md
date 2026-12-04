# No-SSH browser release

Keep the existing VPS site untouched while testing this release path.

1. Enable GitHub Actions under Settings → Pages. Restrict the github-pages environment to the pages-release branch.
2. Use M to merge a checked PR into main. This does not deploy. On owner approval D, fast-forward pages-release to the checked tip of main; never force-push. The release workflow checks that exact revision, publishes only the game HTML, share image and commit marker, and refuses stale deployments.
3. Verify the default Pages URL and that color-trap-build.txt matches the approved revision. Check the game and its image over HTTPS.
4. GitHub Pages is the preview, not production. Leave the public domain on the VPS; it has its own separately approved deployment route. The preview also stamps the start screen’s ⓘ from the exact published revision. Accounts, multiplayer and Android are covered in the [roadmap](ROADMAP.md), not this static release workflow.
