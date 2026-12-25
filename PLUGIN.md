---
id: copy-for-ai
name: Copy for AI
version: 0.1.2
market: true
author: Loam community
api: 0
kind: [extension]
description: Copy a Markdown or CSV file from Files without sending it.
places: [files.action]
touches:
  network: []
  record: none
  memory: none
---

Open a Markdown or CSV file in Files. Select **Copy for AI** to copy its name and text to your clipboard. Select **Copy options** to add the path, date, link, or image references.

The plugin does not send the file. Paste the text where you want it to go. Turn the plugin off in **Settings → Plugins** to remove its controls.

---

## Technical details

The plugin reads the selected file through Files. It writes plain text to the browser clipboard. It does not fetch images or open links.
