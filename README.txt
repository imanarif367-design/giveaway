CLEANSOL — LUCKY DRAW SPINNER V2
=================================

WHAT IS NEW
-----------
- Optimized wheel for large lists. Every eligible participant has
  one equally sized segment. The wheel image is rendered once per
  draw, then rotated smoothly instead of redrawing thousands of
  wedges on every animation frame.
- Larger, high-resolution wheel and prominent live name display
  showing the entry under the pointer. With hundreds or thousands
  of participants, individual names cannot all fit legibly into
  the tiny slices; the live display shows names during the spin
  and shows the exact winning name when it stops. Smaller lists
  retain the radial name labels.
- Adjustable spin duration: 10 to 30 seconds, one-second steps.
  Default is 15 seconds. The chosen duration persists locally.
- Countdown display, precise winner pointer alignment, and
  participant editing disabled while the wheel is spinning.
- Original Cleansol logo, prize upload, Excel and CSV imports,
  copy/paste, fullscreen mode and draw history retained.

UPDATE YOUR EXISTING HOSTING
----------------------------
1. Back up your existing hosting files before replacing them.
2. Extract this ZIP file.
3. Upload index.html, excel-import.js and cleansol-logo.png to
   the SAME folder where your current spinner is installed,
   replacing the old files.
4. Open your existing spinner URL and do a hard refresh
   (Ctrl+F5 on Windows, Cmd+Shift+R on Mac).
5. Select your preferred duration, import or check the list,
   and start a draw.

NEW DEPLOYMENT
--------------
Upload the three web files together to a hosting folder
(e.g. public_html/lucky-draw/), then open that folder's URL.
No database, PHP, Node.js, package installation or build
step is required. Use HTTPS.

USING EXCEL AND SPINNING
-----------------------
- Choose Import Excel or CSV and upload an .xlsx/.xlsm/.csv
  file. Pick the worksheet and participant-name column, check
  the preview and confirm. Older .xls needs to be saved as
  .xlsx first.
- You may also choose Copy & paste and paste one name per line.
- To keep every row, including identical names, uncheck
  "Skip exact duplicate entries" in the file-import preview.
- Confirm the eligible participant count before the draw.
- Set the Spin duration slider to 10–30 seconds and press SPIN.
- The selected name is displayed as the exact pointer winner.
  An excluded previous winner is not eligible for another draw.
- Use Presentation mode for a larger, distraction-free stage.

DATA AND COMPATIBILITY
----------------------
Participant records, prize/logo uploads, duration and history are
stored in the browser, not on your server. The original storage
key is retained for compatibility. If you update files in the
same browser and site address, existing records should remain.
Different domains, browsers or cleared site data have separate
storage. Check the count and history before the live draw.

A modern browser supporting Canvas, CSS transforms and Web
Crypto is required. Recent versions of Chrome, Edge, Firefox
or Safari are recommended. Excel import needs native ZIP
decompression support; CSV/paste are alternatives.

QA: XLSX import with 1,800 test rows, simulated 10/20/30-second
animation with up to 5,000 entries, one-time sector rendering,
winner/pointer alignment and existing-data migration passed
automated logic tests. A live browser device test is recommended
before the event.

No customer data or authentication credentials are included.
