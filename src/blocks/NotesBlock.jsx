import { useEffect, useRef } from 'react';
import { useEditor, EditorContent, ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import { TaskList, TaskItem } from '@tiptap/extension-list';
import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import { useStore } from '../store.jsx';
import GhImage from './GhImage.jsx';

function ImageView({ node }) {
  return <NodeViewWrapper className="nv-img"><GhImage src={node.attrs.src} alt={node.attrs.alt || ''} /></NodeViewWrapper>;
}
const GhImageExt = Image.extend({ addNodeView() { return ReactNodeViewRenderer(ImageView); } });

const Btn = ({ on, title, onClick, children }) => (
  <button type="button" className={on ? 'on' : ''} title={title} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>{children}</button>
);

export default function NotesBlock({ block, setData }) {
  const { uploadImage } = useStore();
  const t = useRef(); const fileRef = useRef(); const sd = useRef(setData); sd.current = setData;
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false, autolink: true } }),
      Table.configure({ resizable: true }), TableRow, TableHeader, TableCell,
      TaskList, TaskItem.configure({ nested: true }),
      GhImageExt.configure({ inline: false }),
      Placeholder.configure({ placeholder: 'Write notes… type # for a heading, - for a list, [] for a checklist' })
    ],
    content: block.data.doc || '',
    onUpdate: ({ editor, transaction }) => {
      if (!transaction.docChanged || transaction.getMeta('preventUpdate')) return;
      clearTimeout(t.current);
      t.current = setTimeout(() => sd.current((d) => { d.doc = editor.getJSON(); }), 450);
    }
  }, [block.id]);
  useEffect(() => () => clearTimeout(t.current), []);
  if (!editor) return null;
  const c = () => editor.chain().focus();
  const inTable = editor.isActive('table');
  const addImage = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const src = await uploadImage(f); c().setImage({ src, alt: f.name }).run(); } catch (err) { alert(err.message); }
  };
  const link = () => { const prev = editor.getAttributes('link').href; const url = prompt('Link address', prev || 'https://'); if (url === null) return; if (!url) c().unsetLink().run(); else c().extendMarkRange('link').setLink({ href: url }).run(); };

  return (
    <div className="notes">
      <div className="toolbar">
        <Btn title="Text" on={editor.isActive('paragraph')} onClick={() => c().setParagraph().run()}>¶</Btn>
        <Btn title="Heading 1" on={editor.isActive('heading', { level: 1 })} onClick={() => c().toggleHeading({ level: 1 }).run()}>H1</Btn>
        <Btn title="Heading 2" on={editor.isActive('heading', { level: 2 })} onClick={() => c().toggleHeading({ level: 2 }).run()}>H2</Btn>
        <Btn title="Heading 3" on={editor.isActive('heading', { level: 3 })} onClick={() => c().toggleHeading({ level: 3 }).run()}>H3</Btn>
        <i />
        <Btn title="Bold" on={editor.isActive('bold')} onClick={() => c().toggleBold().run()}><b>B</b></Btn>
        <Btn title="Italic" on={editor.isActive('italic')} onClick={() => c().toggleItalic().run()}><em>I</em></Btn>
        <Btn title="Strike" on={editor.isActive('strike')} onClick={() => c().toggleStrike().run()}><s>S</s></Btn>
        <Btn title="Code" on={editor.isActive('code')} onClick={() => c().toggleCode().run()}>{'</>'}</Btn>
        <Btn title="Link" on={editor.isActive('link')} onClick={link}>🔗</Btn>
        <i />
        <Btn title="Bullet list" on={editor.isActive('bulletList')} onClick={() => c().toggleBulletList().run()}>• List</Btn>
        <Btn title="Numbered list" on={editor.isActive('orderedList')} onClick={() => c().toggleOrderedList().run()}>1. List</Btn>
        <Btn title="Checklist" on={editor.isActive('taskList')} onClick={() => c().toggleTaskList().run()}>☑ Checks</Btn>
        <Btn title="Quote" on={editor.isActive('blockquote')} onClick={() => c().toggleBlockquote().run()}>❝</Btn>
        <i />
        <Btn title="Insert table" onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>▦ Table</Btn>
        {inTable && <>
          <Btn title="Add row below" onClick={() => c().addRowAfter().run()}>+Row</Btn>
          <Btn title="Add column right" onClick={() => c().addColumnAfter().run()}>+Col</Btn>
          <Btn title="Delete row" onClick={() => c().deleteRow().run()}>−Row</Btn>
          <Btn title="Delete column" onClick={() => c().deleteColumn().run()}>−Col</Btn>
          <Btn title="Delete table" onClick={() => c().deleteTable().run()}>✕Table</Btn>
        </>}
        <Btn title="Insert image" onClick={() => fileRef.current.click()}>🖼 Image</Btn>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={addImage} />
        <i />
        <Btn title="Undo" onClick={() => c().undo().run()}>↶</Btn>
        <Btn title="Redo" onClick={() => c().redo().run()}>↷</Btn>
      </div>
      <EditorContent editor={editor} className="prose" />
    </div>
  );
}
