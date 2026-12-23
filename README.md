# कौशिकम् (Kaushikam)

Hindi blog for kaushikji.in.

## See it on this computer

Needs [Node.js](https://nodejs.org). First time only: `npm install`

Then run `npm start` and open http://localhost:8090

## Write a post

Add a file in `src/posts/` named `YYYY-MM-DD-short-name.md`. The short name, in English letters, becomes the web address.

```
---
title: लेख का शीर्षक
description: एक वाक्य में सार।
topic: tirth
draft: true
---
यहाँ लेख लिखें।

## उपशीर्षक
```

- `topic` is `kathayen` or `tirth`. Add more in `src/_data/topics.json`; the menu updates itself.
- `draft: true` keeps a post off the published site. Remove the line to publish.
- Put pictures in `src/assets/` and add them with `![विवरण](/assets/photo.jpg)`

The site's name and tagline are in `src/_data/site.json`.
