
"use strict";

/* ========================================
   TEST CONFIGURATION
======================================== */

const STORAGE_KEYS = [
    "pixel-colors-progress-v1",
    "pixel-colors-favorites-v1"
];

const frame = document.querySelector("#game-frame");
const results = document.querySelector("#test-results");
const summary = document.querySelector("#test-summary");

let passed = 0;
let failed = 0;


/* ========================================
   GAME HELPERS
======================================== */

function getGame() {
    return frame.contentDocument;
}

function getElement(selector) {
    const element = getGame()?.querySelector(selector);

    if (!element) {
        throw new Error(`Element not found: ${selector}`);
    }

    return element;
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function getProgress() {
    return getElement("#progress-label").textContent.trim();
}

function getPageInfo() {
    const text = getElement("#page-count").textContent;
    const match = text.match(/(\d+)\s*\/\s*(\d+)/);

    assert(match, `Could not read gallery page count: ${text}`);

    return {
        current: Number(match[1]),
        total: Number(match[2])
    };
}

function getPaletteButton(colorId) {
    return [...getGame().querySelectorAll(".palette-item")]
        .find(button => {
            return button.querySelector(".palette-number")
                ?.textContent.trim() === String(colorId);
        });
}

function selectColor(colorId) {
    const button = getPaletteButton(colorId);

    assert(button, `Palette color ${colorId} was not found.`);

    button.click();
}

function paintPixel(pixel) {
    const rect = pixel.getBoundingClientRect();

    const coordinates = {
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2
    };

    pixel.dispatchEvent(new PointerEvent("pointerdown", {
        bubbles: true,
        pointerId: 1,
        pointerType: "mouse",
        button: 0,
        ...coordinates
    }));

    pixel.dispatchEvent(new PointerEvent("pointerup", {
        bubbles: true,
        pointerId: 1,
        pointerType: "mouse",
        button: 0,
        ...coordinates
    }));
}

function waitForGame() {
    return new Promise((resolve, reject) => {
        frame.addEventListener("load", resolve, { once: true });
        frame.addEventListener("error", reject, { once: true });

        frame.src = `../index.html?test=${Date.now()}`;
    });
}

async function reloadGame() {
    await waitForGame();
}


/* ========================================
   TEST RUNNER
======================================== */

async function runTest(name, callback) {
    const item = document.createElement("li");

    try {
        await callback();

        passed++;

        item.className = "pass";
        item.textContent = `PASS — ${name}`;
    } catch (error) {
        failed++;

        item.className = "fail";
        item.textContent = `FAIL — ${name}: ${error.message}`;

        console.error(`Test failed: ${name}`, error);
    }

    results.appendChild(item);
    summary.textContent = `${passed} passed, ${failed} failed.`;
}


/* ========================================
   GAME TESTS
======================================== */

async function runTests() {
    try {
        await waitForGame();

        assert(getGame(), "Game iframe could not be loaded.");

        /* INITIAL RENDERING */

        await runTest("Game loads with 576 pixels", () => {
            assert(
                getGame().querySelectorAll(".pixel").length === 576,
                "Expected 576 pixels."
            );
        });

        await runTest("Game loads six palette colors", () => {
            assert(
                getGame().querySelectorAll(".palette-item").length === 6,
                "Expected six palette colors."
            );
        });

        await runTest("Gallery displays its first page", () => {
            const cards = getGame().querySelectorAll(".art-card");
            const page = getPageInfo();

            assert(cards.length > 0, "Gallery is empty.");
            assert(cards.length <= 8, "Too many pictures on one page.");
            assert(page.current === 1, "Gallery should start on page one.");
            assert(page.total >= 1, "Invalid page count.");
        });


        /* COLORING */

        await runTest("Selecting a color paints a pixel", () => {
            const pixel = getGame().querySelector(".pixel");

            assert(pixel, "No pixel found.");

            const colorId = Number(pixel.textContent.trim());

            assert(
                colorId >= 1 && colorId <= 6,
                "Invalid pixel color."
            );

            selectColor(colorId);
            paintPixel(pixel);

            assert(
                pixel.classList.contains("colored"),
                "Pixel was not painted."
            );

            assert(
                getProgress() === "1 / 576",
                "Progress did not increase."
            );
        });

        await runTest("Eraser removes a painted pixel", () => {
            const pixel = getGame().querySelector(".pixel");

            getElement("#eraser-button").click();
            paintPixel(pixel);

            assert(
                !pixel.classList.contains("colored"),
                "Pixel was not erased."
            );

            assert(
                getProgress() === "0 / 576",
                "Progress did not return to zero."
            );
        });

        await runTest("Fill color fills matching pixels", () => {
            const colorId = 1;
            const paletteButton = getPaletteButton(colorId);

            assert(paletteButton, "Palette color not found.");

            const countText = paletteButton
                .querySelector(".palette-count")
                ?.textContent;

            const match = countText?.match(/\d+/);

            assert(match, "Could not read remaining pixel count.");

            const expectedCount = Number(match[0]);

            assert(expectedCount > 0, "No pixels available to fill.");

            selectColor(colorId);
            getElement("#fill-button").click();

            const actualCount = Number(
                getProgress().split("/")[0].trim()
            );

            assert(
                actualCount === expectedCount,
                `Expected ${expectedCount} filled pixels, got ${actualCount}.`
            );
        });

        await runTest("Reset clears the current picture", () => {
            getElement("#reset-button").click();

            assert(
                getProgress() === "0 / 576",
                "Reset did not clear progress."
            );

            assert(
                getElement("#completion-banner").hidden,
                "Completion banner should be hidden."
            );
        });


        /* SAVING */

        await runTest("Progress survives a page reload", async () => {
            const pixel = getGame().querySelector(".pixel");
            const colorId = Number(pixel.textContent.trim());

            selectColor(colorId);
            paintPixel(pixel);

            assert(
                getProgress() === "1 / 576",
                "Pixel was not painted before reload."
            );

            await reloadGame();

            assert(
                getProgress() === "1 / 576",
                "Progress was not restored after reload."
            );

            assert(
                getGame().querySelector(".pixel").classList.contains("colored"),
                "Painted pixel was not restored."
            );

            getElement("#reset-button").click();
        });


        /* GALLERY PAGINATION */

        await runTest("Gallery pagination works", () => {
            const initialPage = getPageInfo();

            assert(
                initialPage.total >= 2,
                "Not enough pages to test pagination."
            );

            const next = getElement("#next-page");

            assert(!next.disabled, "Next button is disabled.");

            next.click();

            const nextPage = getPageInfo();

            assert(
                nextPage.current === initialPage.current + 1,
                `Expected page ${initialPage.current + 1}, got ${nextPage.current}.`
            );

            getElement("#prev-page").click();

            assert(
                getPageInfo().current === initialPage.current,
                "Previous button did not return to the first page."
            );
        });


        /* FAVORITES */

        await runTest("Favorites filter works", () => {
            const favoriteButton = getGame()
                .querySelector(".favorite-toggle");

            assert(favoriteButton, "No favorite button found.");

            favoriteButton.click();

            const updatedButton = getGame()
                .querySelector(".favorite-toggle");

            assert(updatedButton, "Favorite button disappeared.");

            assert(
                updatedButton.classList.contains("is-favorite"),
                "Favorite state was not applied."
            );

            getElement('[data-filter="favorites"]').click();

            assert(
                getGame().querySelectorAll(".art-card").length > 0,
                "Favorites filter did not display the picture."
            );

            getElement('[data-filter="all"]').click();
        });


        /* HINT */

        await runTest("Hint button displays a message", () => {
            getElement("#hint-button").click();

            const toast = getElement("#toast");

            assert(
                toast.classList.contains("show"),
                "Hint message was not displayed."
            );

            assert(
                toast.textContent.trim().length > 0,
                "Hint message is empty."
            );
        });


        /* KEYBOARD */

        await runTest("Keyboard shortcut selects a palette color", () => {
            getGame().body.dispatchEvent(new KeyboardEvent("keydown", {
                key: "2",
                bubbles: true,
                cancelable: true
            }));

            const selected = [...getGame().querySelectorAll(".palette-item")]
                .find(button => {
                    return button.getAttribute("aria-pressed") === "true";
                });

            assert(selected, "No selected palette color found.");

            const selectedNumber = selected
                .querySelector(".palette-number")
                ?.textContent.trim();

            assert(
                selectedNumber === "2",
                `Expected color 2, but selected color ${selectedNumber}.`
            );
        });

    } catch (error) {
        failed++;

        const item = document.createElement("li");
        item.className = "fail";
        item.textContent = `TEST RUNNER ERROR — ${error.message}`;

        results.appendChild(item);

        console.error(error);
    }

    /* FINAL RESULTS */

    summary.textContent = `Finished: ${passed} passed, ${failed} failed.`;

    if (failed === 0) {
        summary.textContent += " All tests passed!";
    }
}


/* ========================================
   START
======================================== */

document.addEventListener("DOMContentLoaded", () => {
    STORAGE_KEYS.forEach(key => {
        localStorage.removeItem(key);
    });

    runTests();
});