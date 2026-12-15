/**
 * Tag cache per modul. Query publik (Fase 6) memakai `cacheTag(TAGS.x)` di dalam "use cache";
 * server action admin memanggil `updateTag(TAGS.x)` setelah menyimpan agar situs langsung terbarui.
 */
export const TAGS = {
  settings: "site-settings",
  stats: "stats",
  about: "about",
  pillars: "pillars",
  programs: "programs",
  artworks: "artworks",
  posts: "posts",
  postCategories: "post-categories",
  board: "board",
  partners: "partners",
  faqs: "faqs",
  directory: "directory",
} as const;

export type CacheTag = (typeof TAGS)[keyof typeof TAGS];
