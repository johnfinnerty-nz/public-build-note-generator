# Public Build Note Generator

A small, dependency-free browser utility for turning a specific project change into a calm Markdown update.

The generator prompts for:

- what changed
- why the change matters
- evidence checked
- human review completed
- any AI assistance used
- limits the note should not overstate

It then creates a readable preview and a Markdown version for a changelog, README, or project note.

## Live Version

[Use the Public Build Note Generator](https://www.johnfinnerty.co.nz/public-build-note-generator.html)

## Browser verification worksheet

Use [four browser checks](docs/browser-interaction-checks.md) to document keyboard focus, form recovery, narrow layouts and reduced motion before writing a build note. The worksheet includes a reusable Markdown observation table.

## Compare two runs

[Compare browser test runs](https://johnfinnerty-nz.github.io/public-build-note-generator/) in the browser. Enter the results for both runs, open two Markdown reports from the QA kit or try the fictional example. You can save the comparison as Markdown for a build note.

Use the same page label, browser version and viewport for both runs. If any of those differ or are missing, the tool shows the two results side by side and leaves the change totals out. Your entries stay in the tab until you export them. The [comparison source](https://github.com/johnfinnerty-nz/public-build-note-generator/tree/browser-checks) is on its own branch.

## Local interaction examples

Open [the QA kit source](examples/interaction-qa-kit.html) and choose **Download raw file**. Open the saved HTML file in your browser to try keyboard focus, form recovery, narrow layouts and reduced motion, then download your own Markdown observation report. The hidden-focus button and the form's missing field association are deliberate examples you can test. Each run stays in the open page.

## Screenshot

![Public Build Note Generator interface](docs/public-build-note-generator.png)

## Why This Exists

Small technical changes are easy to describe vaguely. This utility encourages a more useful record:

1. Say exactly what changed.
2. Explain the practical reason.
3. Record the checks actually performed.
4. Keep claims within the available evidence.
5. Review the note before publication.

The quality meter is a writing prompt, not an automated correctness or security assessment.

## Privacy And Network Behaviour

- Everything runs in the browser.
- The repository version has no analytics.
- It makes no API or network requests.
- It uses no cookies, accounts, or persistent browser storage.
- User-entered text is not uploaded anywhere.
- Clipboard access is attempted only after the user presses **Copy Markdown**.

The Content Security Policy also blocks network connections from the page.

## Run Locally

Open `index.html` directly in a browser, or serve the folder with any static server:

```powershell
python -m http.server 8080
```

Then open `http://127.0.0.1:8080/`.

No install or build step is required.

## Validate

The included check uses only Node.js built-in modules:

```powershell
node tools/check.mjs
```

## Project Structure

```text
.
|-- examples/
|   `-- interaction-qa-kit.html
|-- docs/
|   |-- browser-interaction-checks.md
|   `-- public-build-note-generator.png
|-- tools/
|   `-- check.mjs
|-- index.html
|-- LICENSE
|-- README.md
`-- SECURITY.md
```

The application is intentionally kept in one HTML file so its CSS, JavaScript, privacy behaviour, and output logic can be reviewed together.

## Accessibility

The interface uses labelled form controls, keyboard-operable native inputs, visible focus states, an `aria-live` copy-status message, and a JavaScript-disabled notice. It is designed for desktop and mobile layouts.

## Limitations

- The generated note is a draft and still needs human review.
- The quality score measures checklist completeness, not whether a claim is true.
- The tool does not verify links, deployments, tests, or project status.
- It does not publish the output automatically.

## Author

Built by [John Finnerty](https://www.johnfinnerty.co.nz/about-john-finnerty.html), a software developer and technology consultant in Christchurch, New Zealand.

More project work is available at [finnerty.me](https://finnerty.me/).

## Licence

MIT. See [LICENSE](LICENSE).
