"use client";

import { useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { MediaPickerDialog } from "@/components/admin/MediaPicker";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";

type Props = {
  label: string;
  value: string;
  onChange: (html: string) => void;
  error?: string;
  hint?: string;
};

function ToolbarButton({ icon: Icon, label, active, disabled, onClick }: { icon: LucideIcon; label: string; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        "rounded-btn p-2 text-prakovi-navy hover:bg-border-subtle disabled:opacity-30",
        active && "bg-prakovi-navy text-white hover:bg-prakovi-navy",
      )}
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
}

function Toolbar({ editor, onLink, onImage }: { editor: Editor; onLink: () => void; onImage: () => void }) {
  // Berlangganan state editor agar status aktif tombol selalu tepat.
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();
  const sep = <span aria-hidden className="mx-1 h-6 w-px bg-border-subtle" />;

  return (
    <div role="toolbar" aria-label="Format teks" className="flex flex-wrap items-center gap-0.5 border-b border-border-subtle bg-prakovi-canvas p-1.5">
      <ToolbarButton icon={Heading2} label="Judul bagian (H2)" active={s.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()} />
      <ToolbarButton icon={Heading3} label="Sub-judul (H3)" active={s.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()} />
      {sep}
      <ToolbarButton icon={Bold} label="Tebal" active={s.bold} onClick={() => chain().toggleBold().run()} />
      <ToolbarButton icon={Italic} label="Miring" active={s.italic} onClick={() => chain().toggleItalic().run()} />
      <ToolbarButton icon={Underline} label="Garis bawah" active={s.underline} onClick={() => chain().toggleUnderline().run()} />
      <ToolbarButton icon={Strikethrough} label="Coret" active={s.strike} onClick={() => chain().toggleStrike().run()} />
      {sep}
      <ToolbarButton icon={List} label="Daftar berpoin" active={s.bullet} onClick={() => chain().toggleBulletList().run()} />
      <ToolbarButton icon={ListOrdered} label="Daftar bernomor" active={s.ordered} onClick={() => chain().toggleOrderedList().run()} />
      <ToolbarButton icon={Quote} label="Kutipan" active={s.quote} onClick={() => chain().toggleBlockquote().run()} />
      <ToolbarButton icon={Minus} label="Garis pemisah" onClick={() => chain().setHorizontalRule().run()} />
      {sep}
      <ToolbarButton icon={Link2} label="Tautan" active={s.link} onClick={onLink} />
      <ToolbarButton icon={ImagePlus} label="Sisipkan gambar" onClick={onImage} />
      {sep}
      <ToolbarButton icon={Undo2} label="Urungkan" disabled={!s.canUndo} onClick={() => chain().undo().run()} />
      <ToolbarButton icon={Redo2} label="Ulangi" disabled={!s.canRedo} onClick={() => chain().redo().run()} />
    </div>
  );
}

/** Editor isi berita (Tiptap). Output HTML disanitasi lagi di server saat disimpan & dirender. */
export function RichTextEditor({ label, value, onChange, error, hint }: Props) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pendingImage, setPendingImage] = useState<{ url: string; alt: string } | null>(null);

  const editor = useEditor({
    immediatelyRender: false, // wajib untuk SSR Next.js
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] }, // H1 dipakai judul halaman
        link: { openOnClick: false, autolink: true, protocols: ["http", "https", "mailto", "tel"], defaultProtocol: "https" },
      }),
      Image.configure({ inline: false, allowBase64: false }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "prakovi-prose min-h-80 max-w-none px-4 py-3 focus:outline-none",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });

  function openLink() {
    if (!editor) return;
    setLinkUrl((editor.getAttributes("link").href as string | undefined) ?? "");
    setLinkOpen(true);
  }

  function applyLink() {
    if (!editor) return;
    const url = linkUrl.trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!url) chain.unsetLink().run();
    else chain.setLink({ href: /^(https?:|mailto:|tel:|\/)/i.test(url) ? url : `https://${url}` }).run();
    setLinkOpen(false);
  }

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold text-prakovi-navy">{label}</p>
      <div
        className={cn(
          "overflow-hidden rounded-btn border bg-prakovi-surface focus-within:border-prakovi-navy",
          error ? "border-prakovi-magenta-text" : "border-border-subtle",
        )}
      >
        {editor ? (
          <>
            <Toolbar editor={editor} onLink={openLink} onImage={() => setPickerOpen(true)} />
            <EditorContent editor={editor} />
          </>
        ) : (
          <div className="min-h-80 p-4 text-sm text-text-muted">Memuat editor…</div>
        )}
      </div>
      {hint && !error && <p className="text-sm text-text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-sm text-prakovi-magenta-text">
          {error}
        </p>
      )}

      <Modal
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        title="Tautan"
        description="Kosongkan untuk menghapus tautan dari teks terpilih."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setLinkOpen(false)}>
              Batal
            </Button>
            <Button size="sm" onClick={applyLink}>
              Terapkan
            </Button>
          </>
        }
      >
        <Input
          label="Alamat (URL)"
          value={linkUrl}
          placeholder="https://"
          onChange={(e) => setLinkUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              applyLink();
            }
          }}
        />
      </Modal>

      <MediaPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Sisipkan gambar"
        onSelect={(url, alt) => {
          setPickerOpen(false);
          setPendingImage({ url, alt: alt ?? "" });
        }}
      />

      {/* Konfirmasi teks alternatif sebelum gambar disisipkan. */}
      <Modal
        open={pendingImage !== null}
        onClose={() => setPendingImage(null)}
        title="Teks alternatif gambar"
        description="Jelaskan isi gambar untuk pembaca layar. Kosongkan hanya jika gambar murni dekoratif."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setPendingImage(null)}>
              Batal
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (editor && pendingImage) editor.chain().focus().setImage({ src: pendingImage.url, alt: pendingImage.alt.trim() }).run();
                setPendingImage(null);
              }}
            >
              Sisipkan
            </Button>
          </>
        }
      >
        {pendingImage && (
          <Input label="Teks alternatif" value={pendingImage.alt} maxLength={300} onChange={(e) => setPendingImage({ ...pendingImage, alt: e.target.value })} />
        )}
      </Modal>
    </div>
  );
}
