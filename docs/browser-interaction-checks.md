# Four browser checks before writing a build note

By John Finnerty

A screenshot can show a menu open. To find out what happens when you close it with the keyboard, you have to try it. Write down the page or build, browser version, viewport in CSS pixels and date. Mark each check **Pass**, **Issue**, **Blocked** or **Not run**.

## Keyboard focus and operation

Starting at the top, use Tab and Shift+Tab to move through links and controls. Check that the focused element is visible each time. Open a menu or dialog without a mouse, complete its intended action and check where focus goes on close. Record the first control where focus disappears, becomes trapped or moves somewhere unexpected.

## Form error and recovery

Use a test fixture or a staging environment. Try the simplest missing or invalid value, note how the message identifies the field and confirm you can correct it. For a keyboard run, record whether you can reach the field and submit again. If you have not used a screen reader, keep the claim to what you observed in the browser.

In the [keyboard form example](https://finnerty.me/projects/keyboard-form-recovery.html), press Enter in the first field. Then reset the example, tab to Check booking and press Space. Compare where focus lands and how many errors are linked to their fields.

## Narrow viewport

Pick a reproducible width, such as 320 CSS pixels. Open the real menu, use the main button or link and try one long label or table row. Watch for horizontal scrolling of the page and controls that become unreachable. If a table intentionally scrolls within its own region, record whether that region can be reached and operated.

## Reduced motion

Enable reduced motion in the browser or system, reload the page and repeat the interaction that normally animates. Record what actually changes. If motion is absent on the page, record that separately. The result applies to the tested movement and environment.

## Observation record

Copy one row per check. Keep the expected and observed behaviour separate so another person can repeat the test and recognise an issue.

```markdown
Page or build
Environment and viewport
Date

| Check | Steps and expected result | Observed result | Status | Evidence link or note |
| --- | --- | --- | --- | --- |
| Keyboard | | | Not run | |
| Form recovery | | | Not run | |
| Narrow viewport | | | Not run | |
| Reduced motion | | | Not run | |
```

**Fictional example.** In Chrome at 320 CSS pixels, I opened the menu by keyboard. Focus returned to the menu button when I closed it. A long button label wrapped and I could still reach the button. I left form recovery and reduced motion marked **Not run**.

Add the result you actually observed to the [Public Build Note Generator](https://www.johnfinnerty.co.nz/public-build-note-generator.html). For examples of how to distinguish a simulation, an estimate and a scoped result, see the [prototype evidence guide](https://finnerty.me/projects/evidence-patterns.html).

## Try the examples locally

Open [the QA kit source](../examples/interaction-qa-kit.html), choose **Download raw file** and open the saved HTML file in your browser. Try the marked focus and form examples, record your observations and download the Markdown report.

## Compare a retest

Save one kit report before a change and another after it. Open both in [Compare browser test runs](https://johnfinnerty-nz.github.io/public-build-note-generator/). Keep the page label, browser version and viewport the same and put each revision in the build field.

If you saw a problem yesterday and couldn’t run the check today, record **Issue** then **Blocked**. The problem still needs a retest. Read both notes before you describe a fix.

### When the totals look the same

If two checks passed in each run, did the same two pass? The [worked example and Python notebook](report-pairing.ipynb) show what the totals leave out. You can rerun the calculations without a model or an account.
