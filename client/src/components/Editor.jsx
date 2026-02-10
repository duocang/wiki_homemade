import React, { useState, useMemo, useRef, useDeferredValue } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Edit2, Eye, Save, Download, Bold, Italic, Strikethrough, List, ListOrdered, CheckSquare, Quote, Code, Table, Link, Image, Type } from 'lucide-react';
import '../Markdown.css';
import { IconButton } from './Sidebar';

const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/-+/g, '-');
};

const extractText = (children) => {
  if (typeof children === 'string') return children;
  if (Array.isArray(children)) return children.map(extractText).join('');
  if (children?.props?.children) return extractText(children.props.children);
  return '';
};

const HeadingRenderer = ({ level, children }) => {
  const text = extractText(children);
  const slug = generateSlug(text);
  const Tag = `h${level}`;
  return <Tag id={slug}>{children}</Tag>;
};

const TOC = ({ headings, onScrollTo, t }) => {
  if (!headings || headings.length === 0) return null;

  return (
    <div
      className="toc-container"
      style={{
        width: '250px',
        margin: '20px 20px 20px 20px',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-panel)',
        padding: '16px',
        overflowY: 'auto',
        display: 'none', // Hidden by default, shown via CSS media query
        flexDirection: 'column',
        gap: '10px',
        height: 'fit-content',
        maxHeight: 'calc(100% - 40px)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      }}
    >
      <div
        style={{
          fontWeight: 'bold',
          color: 'var(--text-primary)',
          marginBottom: '10px',
          fontSize: '16px',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '8px',
          textAlign: 'center',
        }}
      >
        {t('tableOfContents')}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {headings.map((heading, index) => (
          <div
            key={index}
            onClick={() => onScrollTo(heading.slug)}
            style={{
              paddingLeft: `${(heading.level - 1) * 12}px`,
              fontSize: '13px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              padding: '4px 0',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.target.style.color = 'var(--accent-primary)')}
            onMouseLeave={(e) => (e.target.style.color = 'var(--text-secondary)')}
          >
            {heading.text}
          </div>
        ))}
      </div>
    </div>
  );
};

const MarkdownToolbar = ({ onAction, t }) => {
  const tools = [
    { icon: Bold, action: 'bold', title: t('bold') },
    { icon: Italic, action: 'italic', title: t('italic') },
    { icon: Strikethrough, action: 'strikethrough', title: t('strikethrough') },
    { separator: true },
    { label: 'H1', action: 'h1', title: t('heading1') },
    { label: 'H2', action: 'h2', title: t('heading2') },
    { label: 'H3', action: 'h3', title: t('heading3') },
    { separator: true },
    { icon: List, action: 'ul', title: t('bulletList') },
    { icon: ListOrdered, action: 'ol', title: t('orderedList') },
    { icon: CheckSquare, action: 'todo', title: t('taskList') },
    { separator: true },
    { icon: Quote, action: 'quote', title: t('quote') },
    { icon: Code, action: 'code', title: t('codeBlock') },
    { icon: Table, action: 'table', title: t('table') },
    { separator: true },
    { icon: Link, action: 'link', title: t('link') },
    { icon: Image, action: 'image', title: t('image') },
  ];

  return (
    <div
      style={{
        display: 'flex',
        gap: '4px',
        padding: '8px 12px',
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-panel)',
        flexWrap: 'wrap',
        alignItems: 'center',
      }}
    >
      {tools.map((tool, i) => {
        if (tool.separator) {
          return (
            <div
              key={i}
              style={{
                width: '1px',
                height: '20px',
                backgroundColor: 'var(--border-color)',
                margin: '0 4px',
              }}
            />
          );
        }
        return <IconButton key={i} icon={tool.icon || tool.label} onClick={() => onAction(tool.action)} title={tool.title} tooltipPos="bottom" />;
      })}
    </div>
  );
};

const Editor = ({ fileName, content, onChange, onSave, onDownload, theme, t }) => {
  const [isEditing, setIsEditing] = useState(false);
  const editorRef = useRef(null);
  const deferredContent = useDeferredValue(content);

  const insertMarkdown = (type) => {
    const view = editorRef.current?.view || editorRef.current;
    if (!view || !view.dispatch) return;

    const { state, dispatch } = view;
    const { selection } = state;
    const range = selection.main;
    const selectedText = state.sliceDoc(range.from, range.to);

    let changes;
    let newSelection;

    switch (type) {
      case 'bold':
        changes = {
          from: range.from,
          to: range.to,
          insert: `**${selectedText}**`,
        };
        newSelection = { anchor: range.from + 2, head: range.to + 2 };
        break;
      case 'italic':
        changes = {
          from: range.from,
          to: range.to,
          insert: `*${selectedText}*`,
        };
        newSelection = { anchor: range.from + 1, head: range.to + 1 };
        break;
      case 'strikethrough':
        changes = {
          from: range.from,
          to: range.to,
          insert: `~~${selectedText}~~`,
        };
        newSelection = { anchor: range.from + 2, head: range.to + 2 };
        break;
      case 'h1':
      case 'h2':
      case 'h3':
      case 'ul':
      case 'ol':
      case 'todo':
      case 'quote': {
        const line = state.doc.lineAt(range.from);
        const prefixMap = {
          h1: '# ',
          h2: '## ',
          h3: '### ',
          ul: '- ',
          ol: '1. ',
          todo: '- [ ] ',
          quote: '> ',
        };
        changes = {
          from: line.from,
          to: line.from,
          insert: prefixMap[type],
        };
        break;
      }
      case 'code':
        changes = {
          from: range.from,
          to: range.to,
          insert: '```\n' + selectedText + '\n```',
        };
        break;
      case 'link':
        changes = {
          from: range.from,
          to: range.to,
          insert: `[${selectedText}](url)`,
        };
        break;
      case 'image':
        changes = {
          from: range.from,
          to: range.to,
          insert: `![${selectedText || 'alt'}](url)`,
        };
        break;
      case 'table': {
        const tableTemplate = `
| Header 1 | Header 2 |
| -------- | -------- |
| Cell 1   | Cell 2   |
`;
        changes = {
          from: range.from,
          to: range.to,
          insert: tableTemplate.trim(),
        };
        break;
      }
      default:
        break;
    }

    if (changes) {
      dispatch({
        changes,
        selection: newSelection,
        userEvent: 'input',
      });
      view.focus();
    }
  };

  // Parse headings from content
  const headings = useMemo(() => {
    const lines = deferredContent.split('\n');
    const extracted = [];
    let insideCodeBlock = false;

    lines.forEach((line) => {
      if (line.trim().startsWith('```')) {
        insideCodeBlock = !insideCodeBlock;
        return;
      }
      if (insideCodeBlock) return;

      const match = line.match(/^(#{1,6})\s+(.+)$/);
      if (match) {
        extracted.push({
          level: match[1].length,
          text: match[2].trim(),
          slug: generateSlug(match[2].trim()),
        });
      }
    });
    return extracted;
  }, [deferredContent]);

  const handleScrollTo = (slug) => {
    // Only works in Preview mode for now
    if (!isEditing) {
      const element = document.getElementById(slug);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      // Optional: Could implement scroll for editor too, but simpler to switch to preview
      setIsEditing(false);
      setTimeout(() => {
        const element = document.getElementById(slug);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  // Shortcuts
  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault();
      onSave();
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', width: '100%', flexDirection: 'column' }} onKeyDown={handleKeyDown}>
      {/* Toolbar */}
      <div
        style={{
          padding: '10px 20px',
          borderBottom: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-panel)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '50px',
        }}
      >
        <div style={{ fontWeight: 'bold', color: 'var(--text-secondary)' }}>{fileName || t('untitled')}</div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setIsEditing(!isEditing)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              backgroundColor: 'var(--bg-button)',
              border: 'none',
              borderRadius: '4px',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              fontSize: '13px',
            }}
            title={isEditing ? t('switchToPreview') : t('switchToEdit')}
          >
            {isEditing ? (
              <>
                <Eye size={16} /> {t('preview')}
              </>
            ) : (
              <>
                <Edit2 size={16} /> {t('edit')}
              </>
            )}
          </button>
          <button
            onClick={onDownload}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              backgroundColor: 'var(--accent-primary)',
              border: 'none',
              borderRadius: '4px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '13px',
            }}
            title={t('download')}
          >
            <Download size={16} /> {t('export')}
          </button>
          <button
            onClick={onSave}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              backgroundColor: '#2e7d32',
              border: 'none',
              borderRadius: '4px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '13px',
            }}
            title={t('saveShortcut')}
          >
            <Save size={16} /> {t('save')}
          </button>
        </div>
      </div>

      {/* Content Area Container */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'row' }}>
        {/* TOC Sidebar */}
        <TOC headings={headings} onScrollTo={handleScrollTo} t={t} />

        {/* Main Content (Editor/Preview) */}
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          {isEditing ? (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-input)' }}>
              <MarkdownToolbar onAction={insertMarkdown} t={t} />
              <div style={{ flex: 1, overflow: 'auto' }}>
                <CodeMirror
                  value={content}
                  height="100%"
                  theme={theme === 'dark' ? 'dark' : 'light'}
                  extensions={[markdown({ base: markdownLanguage })]}
                  onChange={onChange}
                  onCreateEditor={(view) => {
                    editorRef.current = view;
                  }}
                />
              </div>
            </div>
          ) : (
            <div style={{ height: '100%', overflow: 'auto', padding: '20px 40px', backgroundColor: 'var(--bg-panel)' }} className="markdown-body">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{ h1: HeadingRenderer, h2: HeadingRenderer, h3: HeadingRenderer, h4: HeadingRenderer, h5: HeadingRenderer, h6: HeadingRenderer }}
              >
                {content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Editor;
