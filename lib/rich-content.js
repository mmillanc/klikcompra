import { getSchema } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import { isCatalogImageUrl } from "./catalog-images.js";

export const MAX_CONTENT_LENGTH = 120000;
const CatalogImage = Image.extend({
  parseHTML() {
    return [{ tag: "img[src]", getAttrs: (element) => isCatalogImageUrl(element.getAttribute("src")) ? null : false }];
  },
});
export const editorExtensions = [
  StarterKit.configure({
    strike: false, code: false, codeBlock: false, underline: false,
    heading: { levels: [2, 3] },
    link: { openOnClick: false, autolink: false, isAllowedUri: isSafeLink },
  }),
  CatalogImage,
  TableKit,
  TextAlign.configure({ types: ["heading", "paragraph"] }),
];

const schema = getSchema(editorExtensions);

export function isSafeLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && value.length <= 2048;
  } catch {
    return false;
  }
}

export function parseRichContent(input, baseUrl) {
  if (!input) return { success: true, data: null };
  if (typeof input !== "string" || input.length > MAX_CONTENT_LENGTH) return { success: false };
  try {
    const json = JSON.parse(input);
    const stack = [{ node: json, depth: 0 }];
    let count = 0;
    while (stack.length) {
      const { node, depth } = stack.pop();
      if (!node || typeof node !== "object" || Array.isArray(node) || depth > 20 || ++count > 1500) return { success: false };
      if (node.type === "heading" && ![2, 3].includes(node.attrs?.level)) return { success: false };
      if (node.type === "image" && (!isCatalogImageUrl(node.attrs?.src, baseUrl) || typeof node.attrs?.alt !== "string" || !node.attrs.alt.trim() || node.attrs.alt.length > 200)) return { success: false };
      if (node.attrs?.textAlign && !["left", "center", "right"].includes(node.attrs.textAlign)) return { success: false };
      if (node.type === "tableCell" || node.type === "tableHeader") {
        for (const field of ["colspan", "rowspan"]) {
          const value = node.attrs?.[field];
          if (value != null && (!Number.isInteger(value) || value < 1 || value > 10)) return { success: false };
        }
      }
      if (node.marks && (!Array.isArray(node.marks) || node.marks.some((mark) => mark.type === "link" && !isSafeLink(mark.attrs?.href)))) return { success: false };
      if (node.content) {
        if (!Array.isArray(node.content)) return { success: false };
        for (const child of node.content) stack.push({ node: child, depth: depth + 1 });
      }
    }
    const doc = schema.nodeFromJSON(json);
    if (doc.type.name !== "doc") return { success: false };
    doc.check();
    return { success: true, data: doc.toJSON() };
  } catch {
    return { success: false };
  }
}
