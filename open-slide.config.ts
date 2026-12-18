import type { OpenSlideConfig } from '@open-slide/core';

// The config runs in Node, but Node's types aren't part of this project.
declare const process: { env: Record<string, string | undefined> };

// Set by tools/build_site.py when building the published site (for GitHub
// Pages: '/<repo>/'). Local dev and a plain `npm run build` are unaffected.
const siteBase = process.env.OPEN_SLIDE_BASE;

const openSlideConfig: OpenSlideConfig = {
  base: siteBase ?? '/',
  build: {
    // The published site is just the deck: no deck browser, themes, or assets pages.
    showSlideBrowser: !siteBase,
  },
};

export default openSlideConfig;
