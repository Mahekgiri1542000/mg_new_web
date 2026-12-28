"use client";
import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { MediaDialog } from "./Media";

/** Kept outside the editor component, so a click is never lost while the editor redraws. */
const B = ({ n, on, go, a }: { n: string; on?: boolean; go: () => void; a: string }) => <button type="button" aria-label={a} title={a} aria-pressed={on} onMouseDown={(e) => e.preventDefault()} onClick={go}>{n}</button>;

export default function Rich({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const [pick, setPick] = useState(false), [link, setLink] = useState<string | null>(null), [html, setHtml] = useState<string | null>(null);
  const e = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, autolink: false } }), Image, TableKit.configure({ table: { resizable: false } }), TaskList, TaskItem], content: value, immediatelyRender: false, shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: "rt", "aria-label": label, role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  if (!e) return <div className="in rich" />;
  const c = () => e.chain().focus();
  if (html !== null) return <div className="rich"><div className="rb"><button type="button" onClick={() => { e.commands.setContent(html); onChange(html); setHtml(null); }}>Back to the editor</button></div><textarea className="in m" rows={18} aria-label={`${label} as HTML`} value={html} onChange={(x) => { setHtml(x.target.value); onChange(x.target.value); }} /></div>;
  return (
    <div className="rich"><div className="rb" role="toolbar" aria-label="Formatting">
      <B n="H2" a="Heading" on={e.isActive("heading", { level: 2 })} go={() => c().toggleHeading({ level: 2 }).run()} /><B n="H3" a="Subheading" on={e.isActive("heading", { level: 3 })} go={() => c().toggleHeading({ level: 3 }).run()} />
      <B n="B" a="Bold" on={e.isActive("bold")} go={() => c().toggleBold().run()} /><B n="I" a="Italic" on={e.isActive("italic")} go={() => c().toggleItalic().run()} />
      <B n="• List" a="Bullet list" on={e.isActive("bulletList")} go={() => c().toggleBulletList().run()} /><B n="1. List" a="Numbered list" on={e.isActive("orderedList")} go={() => c().toggleOrderedList().run()} /><B n="Checklist" a="Checklist" on={e.isActive("taskList")} go={() => c().toggleTaskList().run()} /><B n="Note" a="Note with a picture" on={e.isActive("blockquote")} go={() => c().toggleBlockquote().run()} /><B n="Code" a="Code block" on={e.isActive("codeBlock")} go={() => c().toggleCodeBlock().run()} />
      <B n="Link" a="Link" on={e.isActive("link")} go={() => setLink(e.getAttributes("link").href ?? "")} /><B n="Picture" a="Add picture" go={() => setPick(true)} />{!e.isActive("table") ? <B n="Table" a="Add table" go={() => c().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run()} /> : <><B n="+ Row" a="Add row" go={() => c().addRowAfter().run()} /><B n="+ Column" a="Add column" go={() => c().addColumnAfter().run()} /><B n="− Row" a="Delete row" go={() => c().deleteRow().run()} /><B n="− Column" a="Delete column" go={() => c().deleteColumn().run()} /><B n="Delete table" a="Delete table" go={() => c().deleteTable().run()} /></>}<B n="Undo" a="Undo" go={() => c().undo().run()} /><B n="HTML" a="Edit as HTML" go={() => setHtml(e.getHTML())} />
    </div>
      {link !== null && <div className="lk1"><input className="in" autoFocus aria-label="Link address" placeholder="/contact/ or https://" value={link} onChange={(x) => setLink(x.target.value)} onKeyDown={(x) => { if (x.key === "Enter") { x.preventDefault(); (x.currentTarget.nextSibling as HTMLButtonElement).click(); } }} /><button type="button" className="ab1" onClick={() => { link ? c().extendMarkRange("link").setLink({ href: link }).run() : c().extendMarkRange("link").unsetLink().run(); setLink(null); }}>{link ? "Set link" : "Remove link"}</button></div>}
      <EditorContent editor={e} />
      {pick && <MediaDialog onClose={() => setPick(false)} onPick={(m) => { c().setImage({ src: m.src, alt: m.alt || m.name }).run(); setPick(false); }} />}</div>
  );
}
