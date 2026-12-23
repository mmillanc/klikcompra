import Image from "next/image";
import { parseRichContent } from "../lib/rich-content";

function renderNode(node, key) {
  const children = node.content?.map((child, index) => renderNode(child, index));
  const style = node.attrs?.textAlign ? { textAlign: node.attrs.textAlign } : undefined;
  switch (node.type) {
    case "text":
      return (node.marks || []).reduce((content, mark, index) => {
        if (mark.type === "bold") return <strong key={index}>{content}</strong>;
        if (mark.type === "italic") return <em key={index}>{content}</em>;
        if (mark.type === "link") return <a key={index} href={mark.attrs.href} target="_blank" rel="noopener noreferrer nofollow">{content}</a>;
        return content;
      }, node.text);
    case "paragraph": return <p key={key} style={style}>{children}</p>;
    case "heading": return node.attrs.level === 2 ? <h2 key={key} style={style}>{children}</h2> : <h3 key={key} style={style}>{children}</h3>;
    case "bulletList": return <ul key={key}>{children}</ul>;
    case "orderedList": return <ol key={key} start={node.attrs?.start}>{children}</ol>;
    case "listItem": return <li key={key}>{children}</li>;
    case "blockquote": return <blockquote key={key}>{children}</blockquote>;
    case "horizontalRule": return <hr key={key} />;
    case "hardBreak": return <br key={key} />;
    case "table": return <div className="rich-table-wrap" key={key}><table><tbody>{children}</tbody></table></div>;
    case "tableRow": return <tr key={key}>{children}</tr>;
    case "tableHeader": return <th key={key} colSpan={node.attrs?.colspan} rowSpan={node.attrs?.rowspan}>{children}</th>;
    case "tableCell": return <td key={key} colSpan={node.attrs?.colspan} rowSpan={node.attrs?.rowspan}>{children}</td>;
    case "image": return <Image key={key} src={node.attrs.src} alt={node.attrs.alt} width={900} height={600} sizes="(max-width: 900px) 100vw, 65vw" unoptimized={node.attrs.src.startsWith("http://127.0.0.1:") || node.attrs.src.startsWith("http://localhost:")} />;
    default: return null;
  }
}

export default function RichContent({ content }) {
  const parsed = parseRichContent(content ? JSON.stringify(content) : "");
  if (!parsed.success || !parsed.data) return null;
  return <div className="rich-content">{parsed.data.content?.map((node, index) => renderNode(node, index))}</div>;
}
