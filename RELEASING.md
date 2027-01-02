# Releasing GitHub More Gradient Steps

This guide is for a person publishing a release, and for an agent they ask to do the same job. The public repository is [NewAlexandria/github-more-gradient-steps](https://github.com/NewAlexandria/github-more-gradient-steps).

A release is a git tag plus a GitHub Release. The GitHub Release notes name the packages, and the packages are attached as release assets. Do not commit `dist/`.

## What a release contains

For version `X.Y.Z`, publish tag `vX.Y.Z` and attach:

- `github-more-gradient-steps-chrome-X.Y.Z.zip` — Chrome and Chromium package. `manifest.json` is at the zip root. This package omits `browser_specific_settings`.
- `github-more-gradient-steps-firefox-X.Y.Z.xpi` — Firefox package. Same extension files, with the gecko id `github-more-gradient-steps@newalexandria`.
- `github-more-gradient-steps-safari-X.Y.Z.zip` — Safari package. Same extension files, with `browser_specific_settings.safari.strict_min_version` set to `16.4`. The unpacked copy is also committed under `packages/safari`. The Chrome zip, Firefox xpi, and Safari zip for the current version are committed under `packages/` so a pull request can be installed before the GitHub Release.

The Firefox package is unsigned. Release Firefox can load an unsigned add-on temporarily. A permanent Firefox install needs a signed add-on from addons.mozilla.org. The Safari package is also unsigned. Safari can load it temporarily with **Allow unsigned extensions**. A permanent Safari install needs an Apple Developer account and an Xcode app. This repository’s GitHub release does not sign or submit a store listing.

## Version

Keep these three versions identical:

- `version` in [`package.json`](package.json)
- `version` in [`extension/manifest.json`](extension/manifest.json)
- `@version` in the userscript header inside [`scripts/build.mjs`](scripts/build.mjs)

Then run `npm run build` so [`userscript/github-more-gradient-steps.user.js`](userscript/github-more-gradient-steps.user.js) picks up the new userscript version. Update the package filenames in [`README.md`](README.md) to the new version. Commit the rebuilt userscript and the README with the version bump.

## Build the packages

```bash
npm install
npm test
npm run package
```

`npm run package` rebuilds the extension and writes the zip, xpi, and Safari zip under `dist/`. It also copies the Safari build into `packages/`. Check that each archive has `manifest.json`, `content.js`, `popup.html`, `popup.js`, `popup.css`, and the `icons/` files at the archive root:

```bash
unzip -l dist/github-more-gradient-steps-chrome-X.Y.Z.zip
unzip -l dist/github-more-gradient-steps-firefox-X.Y.Z.xpi
unzip -l dist/github-more-gradient-steps-safari-X.Y.Z.zip
```

The Chrome manifest should not contain `browser_specific_settings`. The Firefox manifest should keep the gecko id. The Safari manifest should keep the Safari minimum version and omit the gecko id. Commit the refreshed `packages/` files with the version bump.

## Put the release on GitHub

Use a credential that can push to `NewAlexandria/github-more-gradient-steps` and create releases there. A GitHub CLI login for a different account cannot publish this release. Do not force-push `main` or an existing tag.

1. Commit the version bump, rebuilt userscript, and any release fixes on `main`.
2. Push `main` to GitHub.
3. Create an annotated tag on that commit and push the tag:

```bash
git tag -a vX.Y.Z -m "vX.Y.Z"
git push github vX.Y.Z
```

If the GitHub remote has another name, push the tag to the remote that points at `https://github.com/NewAlexandria/github-more-gradient-steps.git`.

4. Create the GitHub Release for that tag. The title is `vX.Y.Z`. Mark it as the latest release. The notes must name the Chrome, Firefox, and Safari packages and say how to install each one. Attach those three files.

With a token that can write the repository:

```bash
gh release create vX.Y.Z \
  dist/github-more-gradient-steps-chrome-X.Y.Z.zip \
  dist/github-more-gradient-steps-firefox-X.Y.Z.xpi \
  dist/github-more-gradient-steps-safari-X.Y.Z.zip \
  --repo NewAlexandria/github-more-gradient-steps \
  --title "vX.Y.Z" \
  --latest \
  --notes "$(cat <<'EOF'
## Packages

- `github-more-gradient-steps-chrome-X.Y.Z.zip` — Chrome and Chromium. Unzip it, open `chrome://extensions`, enable Developer mode, and choose Load unpacked.
- `github-more-gradient-steps-firefox-X.Y.Z.xpi` — Firefox. This file is unsigned. Open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on, and select the `.xpi` or its `manifest.json`. Release Firefox needs a signed add-on for a permanent install. This release does not include that signed add-on.
- `github-more-gradient-steps-safari-X.Y.Z.zip` — Safari. Unzip it. In Safari Settings, turn on Show features for web developers, then Allow unsigned extensions, then Add Temporary Extension and select the unzipped folder. Allow the extension to read github.com. Safari removes a temporary extension when Safari quits, or after 24 hours.

Open a GitHub profile after installing. Use the plugin popup to set the step count, scale, and spectrum.
EOF
)"
```

Replace every `X.Y.Z` with the version being released.

5. Check the release page and the downloads:

- `https://github.com/NewAlexandria/github-more-gradient-steps/releases/tag/vX.Y.Z`
- `https://github.com/NewAlexandria/github-more-gradient-steps/releases/download/vX.Y.Z/github-more-gradient-steps-chrome-X.Y.Z.zip`
- `https://github.com/NewAlexandria/github-more-gradient-steps/releases/download/vX.Y.Z/github-more-gradient-steps-firefox-X.Y.Z.xpi`
- `https://github.com/NewAlexandria/github-more-gradient-steps/releases/download/vX.Y.Z/github-more-gradient-steps-safari-X.Y.Z.zip`

The release page should list the Chrome, Firefox, and Safari packages. Each download URL should return the archive.

## Asking an agent

A request that is enough:

> Package the Chrome, Firefox, and Safari extensions for this repository, tag the release, and publish a GitHub Release on NewAlexandria/github-more-gradient-steps. Attach the Chrome zip, the Firefox xpi, and the Safari zip, and name those packages in the release notes. Follow RELEASING.md.

The agent should use the version already in the repository unless you name a new version. It should push the tag and create the release only when the credential can write this GitHub repository. If release creation is refused, it should leave the tag in place and report the permission error.
