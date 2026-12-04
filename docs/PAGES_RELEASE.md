# No-SSH browser release

Keep the existing VPS site untouched while testing this release path.

1. Enable GitHub Actions under Settings → Pages. Restrict the github-pages environment to the pages-release branch.
2. Use M to merge a checked PR into main. This does not deploy. On owner approval D, fast-forward pages-release to the checked tip of main; never force-push. The release workflow checks that exact revision, publishes only the game HTML, share image and commit marker, and refuses stale deployments.
3. Verify the default Pages URL and that color-trap-build.txt matches the approved revision. Check the game and its image over HTTPS.
4. Any move of colortrap.paegle.dev is a separate approved step after the default Pages site works. Leave the live DNS unchanged until then. Account, multiplayer and Android publishing are out of scope.
