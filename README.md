# More gradient steps for the GitHub contribution graph

![More gradient steps icon: a prism splitting light into rising spectrum bars](icons/icon-128.png)

GitHub still paints the contribution calendar with **five colors**. In the age of AI, a single day can land **400+ commits**. GitHub’s top shade then swallows the rest of the year: ordinary busy days and outlier days look the same, and most of the calendar collapses into one or two greens.

**More gradient steps** recolors the graph in your browser from the real daily counts. The default is **six contribution colors** plus the empty-day color, on a log scale. You can set any step count from 2 to 32, and the spectrum rebuilds from the calendar on screen. Rainbow, Green, yellow, red, and Red, white, blue use more than two color stops, so a larger step count stays easier to tell apart. Custom can use two colors or three.

This changes the graph you see. Other people still see GitHub’s five-color calendar unless they install the script or plugin.

## Example

These screenshots are from [NewAlexandria](https://github.com/NewAlexandria)’s profile. That year has 12,898 contributions.

### Five-color calendar

GitHub paints the calendar with five colors, and most of the busy days share the same few greens.

<img src="docs/newalexandria-github-five-colors.png" alt="NewAlexandria’s GitHub profile with the default five-color contribution calendar" width="80%" />

### Six gradient steps

A fresh install starts at six contribution colors, on the log scale. The legend grows to match the step count, so ordinary busy days and outlier days land on different shades. The busiest days in the year on screen are outlined. The default outlines the top 5 days, and the outline is black on a light theme.

<img src="docs/newalexandria-peak-outlines.png" alt="NewAlexandria’s profile after the calendar is recolored with six gradient steps and the five busiest days outlined" width="80%" />

### Settings panel

The userscript adds a **More gradient steps** panel on the calendar. The steps slider sets how many colors to use. The outline slider sets how many of the busiest days to highlight, from 3 to 5.

<img src="docs/newalexandria-settings-panel.png" alt="Userscript settings panel with the steps slider at 6, the outline slider at 5, and the busiest days outlined" width="80%" />

### Full rainbow spectrum

Rainbow spreads twelve steps from violet through red. The busiest days stay outlined.

<img src="docs/newalexandria-rainbow-spectrum.png" alt="NewAlexandria’s profile recolored with the Rainbow preset and twelve gradient steps" width="80%" />

<img src="docs/newalexandria-rainbow-settings.png" alt="Userscript settings panel with the Rainbow preset and the steps slider at 12" width="80%" />

### Green, yellow, red spectrum

Green, yellow, red spreads twelve steps across those three stops. The busiest days stay outlined.

<img src="docs/newalexandria-heat-spectrum.png" alt="NewAlexandria’s profile recolored with the Green, yellow, red preset and twelve gradient steps" width="80%" />

<img src="docs/newalexandria-heat-settings.png" alt="Userscript settings panel with the Green, yellow, red preset and the steps slider at 12" width="80%" />

### Extension popup

The Chrome, Firefox, and Safari plugin uses the same settings in its popup.

<img src="docs/extension-popup.png" alt="Extension popup with the steps slider at 6 and the outline-top-days slider at 5" width="320" />

<img src="docs/extension-popup-rainbow.png" alt="Extension popup with the Rainbow preset and the steps slider at 12" width="320" />

## What it does

- Reads each day’s contribution count from GitHub’s tooltip (`7 contributions on March 8th.`, `No contributions on …`).
- Buckets those counts into the number of steps you choose.
- Defaults to a **log scale**, so a 411-contribution day does not flatten a 20-contribution day into the same color.
- Interpolates a spectrum in OKLCH across the preset’s color stops. Rainbow uses seven stops. Green, yellow, red and Red, white, blue use three.
- Rebuilds the Less / More legend to match the new step count.
- Outlines the busiest days in the year on screen. A slider sets that count from 3 to 5.
- Recolors every GitHub profile calendar you open, and follows year switches.

## Userscript

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Open the [userscript](https://raw.githubusercontent.com/NewAlexandria/github-more-gradient-steps/main/userscript/github-more-gradient-steps.user.js) and install it. The same file is in [`userscript/github-more-gradient-steps.user.js`](userscript/github-more-gradient-steps.user.js).
3. Open any GitHub profile. Use the **More gradient steps** panel on the calendar to change the step count, how many peak days are outlined, the scale, and the colors.

## Chrome, Firefox, and Safari plugin

Download the packages from the [latest GitHub release](https://github.com/NewAlexandria/github-more-gradient-steps/releases/latest).

**Chrome / Chromium**

1. Download `github-more-gradient-steps-chrome-0.5.0.zip` and unzip it.
2. Open `chrome://extensions`.
3. Enable Developer mode.
4. Load unpacked, and select the unzipped folder. That folder contains `manifest.json`.

**Firefox**

1. Download `github-more-gradient-steps-firefox-0.5.0.xpi`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Load Temporary Add-on, and select the `.xpi` file.

The Firefox package is unsigned. Release Firefox can load it temporarily. A permanent install needs a signed add-on, and this release does not include one.

**Safari**

The Safari package is an unsigned web extension. A Mac can load it for local testing without an Apple Developer account. Safari removes a temporary extension when Safari quits, or after 24 hours.

1. Download `github-more-gradient-steps-safari-0.5.0.zip` and unzip it. The same files are in [`packages/safari`](packages/safari).
2. In Safari, open Settings, select Advanced, and turn on **Show features for web developers**.
3. Select the Developer tab and turn on **Allow unsigned extensions**.
4. Click **Add Temporary Extension…**, and select the unzipped folder or [`packages/safari`](packages/safari). That folder contains `manifest.json`.
5. Enable the extension, then allow it to read `github.com`.

A permanent Safari install, and an App Store listing, need an Apple Developer account and an Xcode app wrapper. This release does not include that signed app.

To build the packages from source:

```bash
npm install
npm run package
```

That writes the Chrome zip, Firefox xpi, and Safari zip under `dist/`. It also refreshes the committed Safari files in `packages/`. `npm run build` still writes an unpacked extension to `dist/extension`.

Open the plugin popup to set the step count, how many peak days are outlined, the scale, preset, and spectrum. Chrome and Firefox sync those settings through the browser. Safari keeps them on that Mac.

Do not run the userscript and the plugin together.

Release steps are in [RELEASING.md](RELEASING.md).

## Settings

| Setting | Default | Notes |
| --- | --- | --- |
| Steps | 6 | Contribution colors, not counting empty days. Range 2–32. |
| Scale | log | Also linear and quantile. |
| Outline top days | 5 | Slider for how many of the busiest days in the year on screen are outlined. Range 3–5. Ties at the cutoff are included. The outline is black on a light theme and white on a dark theme. |
| Preset | GitHub green | Adapts to GitHub light and dark themes. Ocean, ember, and violet are two-stop spectra. Rainbow uses seven stops. Green, yellow, red and Red, white, blue use three. |
| Custom colors | two colors | Used when the preset is Custom. Choose two colors or three. Three colors adds a middle stop between Low and High. |

## Prior art

These projects recolor or redraw the graph. They stay on GitHub’s five shades, or they draw a separate image:

- [williambelle/github-contribution-color-graph](https://github.com/williambelle/github-contribution-color-graph)
- [ridemountainpig/github-colorful-contribution-graph](https://github.com/ridemountainpig/github-colorful-contribution-graph)
- [a104437ana/gitcolors](https://github.com/a104437ana/gitcolors)
- [nhattran998/graph-color-github](https://github.com/nhattran998/graph-color-github)

Count-based shading with five colors: [albertyw/github-contributions-shade](https://github.com/albertyw/github-contributions-shade).

## Develop

```bash
npm install
npm test
npm run build
npm run package
```

`fixtures/calendar.html` mirrors the live GitHub calendar: `td.ContributionCalendar-day` cells and separate `<tool-tip>` counts. GitHub does not put `data-count` on the cells. After a build, `demo/fixture.html` loads the userscript against that calendar shape.

## License

MIT. See [LICENSE](LICENSE).
