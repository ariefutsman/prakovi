import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * Sanitasi HTML isi berita (dari editor Tiptap). Dijalankan saat MENYIMPAN dan saat
 * MERENDER (pertahanan berlapis terhadap XSS). Hanya tag/atribut yang dihasilkan editor yang diizinkan.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ["p", "h2", "h3", "h4", "strong", "em", "u", "s", "a", "ul", "ol", "li", "blockquote", "code", "pre", "br", "hr", "img"],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: [] }, // gambar hanya URL relatif /media/...
  allowProtocolRelative: false,
  // Gambar wajib dari Media Library sendiri.
  exclusiveFilter: (frame) => frame.tag === "img" && !/^\/media\/[0-9a-f-]{36}\.(webp|svg)$/.test(frame.attribs.src ?? ""),
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href ?? "";
      const attrs: sanitizeHtml.Attributes = { href };
      // Tautan eksternal dibuka di tab baru tanpa akses ke window.opener.
      if (/^https?:\/\//i.test(href)) Object.assign(attrs, { target: "_blank", rel: "noopener noreferrer nofollow" });
      return { tagName, attribs: attrs };
    },
  },
};

export function sanitizePostHtml(html: string) {
  return sanitizeHtml(html, OPTIONS);
}

/** Teks polos dari HTML (untuk cek isi kosong, ringkasan otomatis, meta description). */
export function htmlToText(html: string) {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
}
