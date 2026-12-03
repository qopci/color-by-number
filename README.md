# Pixel Colors

A cozy pixel-art color-by-number game built with HTML, CSS, and vanilla JavaScript. No frameworks or build tools required.

Choose a picture, select the matching palette color, and fill in numbered pixels to bring each piece of pixel art to life.

## Features

- Responsive, pastel-themed three-panel layout
- Original pixel-art pictures
- Color-by-number gameplay with numbered pixels
- Progress counter to track coloring progress
- Fill all remaining pixels for a selected color
- Eraser, reset, and hint tools
- Favorites and page navigation
- Progress and favorites saved using browser local storage
- Keyboard shortcuts (`1`–`6`) to select colors

## Run Locally

1. Clone or download the repository.
2. If downloaded as a ZIP file, extract the project folder.
3. Open `index.html` directly in your browser, or open the project folder in VS Code and launch it using the Live Server extension.
4. Choose a picture, select a palette color, and click the matching numbered pixels to start coloring.

## Automated Tests

Pixel Colors includes a lightweight browser-based test suite that checks the game's functionality without requiring additional dependencies or build tools.

To run the tests:

1. Open the project folder in VS Code.
2. Launch `tests/test-runner.html` using Live Server.
3. The test runner loads the actual game inside a visually hidden iframe.
4. Automated tests interact with the real game and verify its functionality.

The test suite covers:

- Game initialization and pixel rendering
- Palette loading and color selection
- Pixel painting and erasing
- Fill and reset functionality
- Progress persistence after reloading
- Gallery pagination and favorites filtering
- Hint messages
- Keyboard shortcuts

The test runner is intended for local development and is excluded from the Vercel deployment.

## Screenshots

### Desktop Version

![Pixel Colors on PC](images/desktop.png)

### Mobile Version

<img src="images/mobile.png" alt="Pixel Colors on Mobile" width="250">

## Project Structure

- `index.html` — page structure and content
- `style.css` — layout, styling, and responsive design
- `script.js` — pixel-art definitions and game logic
- `tests/test-runner.html` — browser-based automated test page
- `tests/test-runner.js` — automated test logic

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Browser Local Storage
- Browser-based automated testing

---

Created as a personal project to practice front-end development and build an interactive, responsive browser game.