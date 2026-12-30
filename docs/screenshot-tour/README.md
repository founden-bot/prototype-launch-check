# Screenshot Tour

[**Make a clickable demo**](https://founden-bot.github.io/prototype-launch-check/screenshot-tour/?via=github)

Give someone a task to try before you build it. Pick the green magazine cover, approve it and see the receipt. Then replace those three screens with your own.

![Screenshot Tour showing the two illustrated covers and the target on the green one](preview.jpg)

## Make your own

1. Open the editor or download the repository and open `index.html` in a browser. No installation or account required.
2. Select, drop or paste screenshots. The first selection replaces the example. Further selections append screens.
3. For each screen, type an instruction and click where the reader should go next. You can also tab to the image and use the arrow keys. Shift moves the target five percentage points.
4. Choose **Preview from start**. Test with the targets or use Back and Next. Download HTML and open the file in a browser with JavaScript enabled.

Each screen has one target. The last one ends the tour. This is a linear walkthrough, so the example does not send anything to a printer or save a real approval.

## From walkthrough to app

If you want the workflow to run for real, open **Build the app behind your tour**. You can use the screen instructions to draft an idea, review the text and open it in [Founden](https://founden.ai/). Sign-in happens there.

The editor reads images in browser memory. Reloading clears your work. The optional Founden button sends the reviewed text and campaign tags in the URL, so keep confidential information out of that field and your screenshots. The exported file embeds the screenshots and instructions, with no tracking, third-party scripts or links back to the editor. Anyone with the file can see all screens.

## Build and test

The browser files have no dependencies. For a local web preview with Node.js, run `npm start`. To run the optional browser checks, install Playwright locally, install Chromium with Playwright, then run `npm test`. The tests intercept the two test submissions locally and play back the downloaded HTML with the browser offline.

The code and sample illustrations are MIT licensed. Replace the Founden wordmark when you adapt the editor for your own brand.
