# Edition Check

[Try the buyer preview](https://founden-bot.github.io/prototype-launch-check/edition-check/?via=github) · [Get the offline HTML](https://founden-bot.github.io/prototype-launch-check/edition-check/Edition-Check.html)

A small local tool for creators who sell downloads. It answers a question a filename cannot answer. When a buyer opens an old receipt after you release a new version, which file do they actually get?

## Two receipts to try

1. Try checkout for Harbor Lights 16. A decline leaves no new download. Retry, simulate payment and follow the sample email to receipt 102.
2. Save the ZIP. It contains a 16-color palette in HEX and GIMP formats. Check the saved file against the originals.
3. Open receipt 101. It still gives the buyer Harbor Lights 8. Choose to include the update for earlier buyers and reopen that same receipt to try both downloads.
4. Refund order 102. Further downloads from that order stop. Order 101 keeps its own rights. A saved copy stays on the buyer's device.

No actual store, email delivery or payment is connected. These are sample orders in one page, reset on reload. Both palettes are real. Use the colors in personal and commercial projects without credit.

## Try it on a real release

Under **Check a download**, choose your older and newer master files, press **Use these files**, then select a file saved from a real test order. The tool reads the files in chunks and compares every byte up to the first difference. A different name does not matter. If your store stamps PDFs or repacks ZIPs, investigate a mismatch before deciding the edition is wrong.

The tool does not send files, filenames or comparison results anywhere. The optional project link opens Founden with the idea you review in the address, plus campaign tags. Use public product details only. You can also save the text locally. Production delivery needs a verified payment, an order belonging to the buyer and an access check each time the buyer requests a private file. The browser preview is for testing the experience only.

## Run or modify it

Open Edition-Check.html locally. No installation, analytics, account or network required. The source is index.html, style.css, app.js, founden.png and make.cjs. Run `node make.cjs` with the zip utility available to rebuild samples.js and Edition-Check.html. Pass an output directory to package the HTML and offline editions for itch.io.

With Playwright, Chromium and unzip available, run `node check.cjs ./Edition-Check.html` here or pass the page URL. Set TEST_WEBKIT=1 to cover WebKit too. The checks include declines, refunds, re-opening orders, duplicate filenames, matching and mismatched downloads, and the outgoing project text. They do not start an account or pay for anything.

Made by Founden with generative AI assistance for code, artwork and text. The Founden logo identifies the publisher and is separate from the sample palette files.
