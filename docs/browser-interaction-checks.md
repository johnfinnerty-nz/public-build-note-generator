# Four browser checks before writing a build note

By John Finnerty

A screenshot can show how a page looked at one size. A short interaction check gives you something more specific to put in a build note. Record the page or build, browser version, viewport in CSS pixels and date. Use one result for each observation: **Pass**, **Issue**, **Blocked** or **Not run**.

## Keyboard focus and operation

Starting at the top, use Tab and Shift+Tab to move through links and controls. Check that the focused element is visible each time. Open a menu or dialog without a mouse, complete its intended action and check where focus goes on close. Record the first control where focus disappears, becomes trapped or moves somewhere unexpected.

## Form error and recovery

Use a test fixture or a staging environment. Try the simplest missing or invalid value, note how the message identifies the field and confirm you can correct it. For a keyboard run, record whether you can reach the field and submit again. If you have not used a screen reader, keep the claim to what you observed in the browser.

## Narrow viewport

Pick a reproducible width, such as 320 CSS pixels. Open the real menu, follow the main call to action and try one long label or table row. Watch for horizontal scrolling of the page and controls that become unreachable. If a table intentionally scrolls within its own region, record whether that region can be reached and operated.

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

**Fictional observation.** At 320 CSS pixels in Chrome, the navigation opened by keyboard and the close button returned focus to the trigger. One long button label wrapped and remained reachable. Form recovery and reduced motion were untested. A build note can report those two observations with the environment and leave the pending checks visible.

Add the result you actually observed to the [Public Build Note Generator](https://www.johnfinnerty.co.nz/public-build-note-generator.html). For examples of how to distinguish a simulation, an estimate and a scoped result, see the [prototype evidence guide](https://finnerty.me/projects/evidence-patterns.html).
