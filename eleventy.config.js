export default function (config) {
  config.addPassthroughCopy("src/assets");
  config.addPassthroughCopy("src/CNAME");
  const fonts = "node_modules/@fontsource";
  config.addPassthroughCopy({
    [`${fonts}/tiro-devanagari-hindi/files/*-400-normal.woff2`]: "assets/fonts",
    [`${fonts}/mukta/files/mukta-{devanagari,latin}-{400,600}-normal.woff2`]: "assets/fonts",
  });

  // A post with "draft: true" shows in the local preview but is never published.
  config.addPreprocessor("drafts", "md", (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") return false;
  });

  config.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/posts/*.md").sort((a, b) => b.date - a.date));

  config.addFilter("hindiDate", (d) =>
    new Intl.DateTimeFormat("hi-IN", { dateStyle: "long", timeZone: "UTC" }).format(d));
  config.addFilter("isoDate", (d) => d.toISOString().slice(0, 10));
  config.addFilter("inTopic", (posts, slug) => posts.filter((p) => p.data.topic === slug));
  config.addFilter("topicName", (slug, topics) => {
    const topic = topics.find((t) => t.slug === slug);
    if (!topic) throw new Error(`Unknown topic "${slug}". Add it to src/_data/topics.json`);
    return topic.name;
  });

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
  };
}
