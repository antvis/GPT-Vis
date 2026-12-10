# Release announcements

Add `<version>.json` to this directory before pushing a stable release tag. Use `1.5.0.json` as the format reference. Keep the summary and highlights focused on user-visible changes. Include migration instructions when a published API changes. `previousVersion` identifies the last published stable tag included in the comparison.

Each highlight can carry a GPT-Vis JSON example and an image. Render the example with the tagged version and place its screenshot in `site/public/releases/<version>/`. Record its dimensions and equivalent English and Chinese alt text. Example IDs are stable anchors. Images are optional, and fixes that are not visual do not need screenshots. For a related page on the website, add a `link` with a site-relative `path` and bilingual `label`.

From the repository root:

```sh
node site/scripts/release-notes.mjs check 1.5.0
node --test site/scripts/release-notes.test.mjs
node site/scripts/announce-release.mjs 1.5.0 --dry-run
```

**Publish to npm** publishes stable tags, verifies the npm version, creates the GitHub Release, and calls the existing site deploy. The website statically exports notes only for versions visible on npm. To backfill or retry the announcement and deploy, manually run the same workflow from `ai` with an already-published version. Manual runs skip npm publishing and never overwrite existing GitHub Releases.
