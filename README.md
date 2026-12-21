# Sunset Heat

A 60-second, three-lane arcade getaway drawn in pixel art. Collect $100 per green bundle and dodge the traffic and police. You have three lives. The road gets faster over time, but every row leaves at least one lane open.

## Play

Open index.html in a modern browser with game.js beside it. In the hosted source tree, both are inside dist. No install, build, network requests or external assets are needed.

- Tap the left or right half of the screen, or use the steering buttons.
- On a keyboard, use A and D or the arrow keys. Press P or Escape to pause. Press Space or Enter to start or resume.
- Use the speaker button to enable sound effects. The high score stays in this browser when local storage is available.

## Develop

- index.html contains the screen layout, icons and touch controls.
- game.js draws the scenery, sprites and lettering with Canvas 2D. It also manages input, audio effects, scoring and collisions.
- Run `node test.cjs` from the project root to check the simulation with a repeatable traffic pattern. Check rendering and input separately in a browser.

To host the portable edition on GitHub Pages, put the extracted files at the repository root and publish that folder through Pages. Keep the HTML and JavaScript together.

Bug reports are welcome. Include the browser, screen size, input method and steps to reproduce. For gameplay changes, run the tests and check both wide and portrait screens.

[Play Sunset Heat](https://kenzobro2005-oss.github.io/sunset-heat/)
