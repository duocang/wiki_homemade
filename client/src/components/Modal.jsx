import React, { useState, useEffect, useRef } from 'react';
import { X, FolderPlus, FilePlus, Edit2, ChevronRight, ChevronDown, Folder, Upload } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children }) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(2px)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'var(--bg-modal)',
          borderRadius: '8px',
          width: '400px',
          boxShadow: '0 4px 20px var(--shadow-modal)',
          border: '1px solid var(--border-color)',
          overflow: 'hidden',
          animation: 'modalFadeIn 0.2s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
        ref={modalRef}
      >
        <div
          style={{
            padding: '16px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--bg-modal-header)',
          }}
        >
          <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '16px', fontWeight: 600 }}>{title}</h3>
          <X size={20} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={onClose} />
        </div>
        <div style={{ padding: '20px' }}>{children}</div>
      </div>
      <style>
        {`
                    @keyframes modalFadeIn {
                        from { opacity: 0; transform: scale(0.95); }
                        to { opacity: 1; transform: scale(1); }
                    }
                `}
      </style>
    </div>
  );
};

export const CreateModal = ({ isOpen, onClose, onSubmit, parentPath, tree, t }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('file'); // 'file' or 'directory'
  const [selectedPath, setSelectedPath] = useState('');
  const [isPathSelectorOpen, setIsPathSelectorOpen] = useState(false);
  const inputRef = useRef(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setName('');
        setType('file');
        setSelectedPath(parentPath || '');
        setIsPathSelectorOpen(false);
        inputRef.current?.focus();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, parentPath]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(name, type, selectedPath);
    onClose();
  };

  // Recursive component for folder selection
  const FolderOption = ({ item, level = 0 }) => {
    if (item.type !== 'directory' && item.path !== '') return null; // Root is directory-like but has empty path

    return (
      <React.Fragment>
        <div
          onClick={() => {
            setSelectedPath(item.path || '');
            setIsPathSelectorOpen(false);
          }}
          style={{
            padding: '8px 12px',
            paddingLeft: `${level * 20 + 12}px`,
            cursor: 'pointer',
            backgroundColor: selectedPath === (item.path || '') ? '#007acc' : 'transparent',
            color: selectedPath === (item.path || '') ? '#fff' : '#ccc',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
          }}
          onMouseEnter={(e) => {
            if (selectedPath !== (item.path || '')) {
              e.currentTarget.style.backgroundColor = '#37373d';
            }
          }}
          onMouseLeave={(e) => {
            if (selectedPath !== (item.path || '')) {
              e.currentTarget.style.backgroundColor = 'transparent';
            }
          }}
        >
          <Folder size={14} color={selectedPath === (item.path || '') ? '#fff' : '#dcb67a'} />
          {item.name || t('root')}
        </div>
        {item.children && item.children.map((child) => <FolderOption key={child.path} item={child} level={level + 1} />)}
      </React.Fragment>
    );
  };

  // Prepare root for tree view
  const rootItem = { name: t('root'), path: '', type: 'directory', children: tree ? tree.children : [] };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('createNew')}>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
          <div
            onClick={() => setType('file')}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: type === 'file' ? 'var(--bg-selected)' : 'var(--bg-modal)',
              border: `1px solid ${type === 'file' ? 'var(--accent-primary)' : 'var(--border-color)'}`,
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s',
            }}
          >
            <FilePlus size={24} color={type === 'file' ? 'var(--accent-file)' : 'var(--text-muted)'} />
            <span style={{ fontSize: '13px', color: type === 'file' ? 'var(--text-primary)' : 'var(--text-muted)' }}>{t('file')}</span>
          </div>
          <div
            onClick={() => setType('directory')}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: type === 'directory' ? 'var(--bg-selected)' : 'var(--bg-modal)',
              border: `1px solid ${type === 'directory' ? 'var(--accent-primary)' : 'var(--border-color)'}`,
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s',
            }}
          >
            <FolderPlus size={24} color={type === 'directory' ? 'var(--accent-folder)' : 'var(--text-muted)'} />
            <span style={{ fontSize: '13px', color: type === 'directory' ? 'var(--text-primary)' : 'var(--text-muted)' }}>{t('directory')}</span>
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#ccc', fontSize: '13px' }}>{t('location')}</label>
          <div style={{ position: 'relative' }}>
            <div
              onClick={() => setIsPathSelectorOpen(!isPathSelectorOpen)}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                fontSize: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Folder size={16} color="var(--accent-folder)" />
                <span>{selectedPath || t('root')}</span>
              </div>
              <ChevronDown size={14} />
            </div>

            {isPathSelectorOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  maxHeight: '200px',
                  overflowY: 'auto',
                  backgroundColor: 'var(--bg-modal)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '4px',
                  zIndex: 10,
                  marginTop: '4px',
                  boxShadow: '0 4px 12px var(--shadow-modal)',
                }}
              >
                <FolderOption item={rootItem} />
              </div>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '13px' }}>{t('name')}</label>
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={type === 'file' ? t('fileNamePlaceholder') : t('folderNamePlaceholder')}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              borderRadius: '4px',
              color: 'var(--text-primary)',
              outline: 'none',
              fontSize: '14px',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              border: '1px solid var(--border-color-light)',
              borderRadius: '4px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            disabled={!name.trim()}
            style={{
              padding: '8px 16px',
              backgroundColor: 'var(--accent-primary)',
              border: 'none',
              borderRadius: '4px',
              color: '#fff',
              cursor: name.trim() ? 'pointer' : 'not-allowed',
              opacity: name.trim() ? 1 : 0.6,
            }}
          >
            {t('create')}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const UploadModal = ({ isOpen, onClose, onSubmit, parentPath, tree, t }) => {
  const [file, setFile] = useState(null);
  const [selectedPath, setSelectedPath] = useState('');
  const [isPathSelectorOpen, setIsPathSelectorOpen] = useState(false);
  const fileInputRef = useRef(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setFile(null);
        setSelectedPath(parentPath || '');
        setIsPathSelectorOpen(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, parentPath]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) return;
    onSubmit(file, selectedPath);
    onClose();
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.md')) {
        alert(t('onlyMdAllowed'));
        e.target.value = '';
        setFile(null);
        return;
      }
      setFile(selectedFile);
    }
  };

  // Recursive component for folder selection (reused logic could be extracted but keeping it simple here)
  const FolderOption = ({ item, level = 0 }) => {
    if (item.type !== 'directory' && item.path !== '') return null;

    return (
      <React.Fragment>
        <div
          onClick={() => {
            setSelectedPath(item.path || '');
            setIsPathSelectorOpen(false);
          }}
          style={{
            padding: '8px 12px',
            paddingLeft: `${level * 20 + 12}px`,
            cursor: 'pointer',
            backgroundColor: selectedPath === (item.path || '') ? '#007acc' : 'transparent',
            color: selectedPath === (item.path || '') ? '#fff' : '#ccc',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
          }}
          onMouseEnter={(e) => {
            if (selectedPath !== (item.path || '')) {
              e.currentTarget.style.backgroundColor = '#37373d';
            }
          }}
          onMouseLeave={(e) => {
            if (selectedPath !== (item.path || '')) {
              e.currentTarget.style.backgroundColor = 'transparent';
            }
          }}
        >
          <Folder size={14} color={selectedPath === (item.path || '') ? '#fff' : '#dcb67a'} />
          {item.name || t('root')}
        </div>
        {item.children && item.children.map((child) => <FolderOption key={child.path} item={child} level={level + 1} />)}
      </React.Fragment>
    );
  };

  const rootItem = { name: t('root'), path: '', type: 'directory', children: tree ? tree.children : [] };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('uploadMarkdown')}>
      <form onSubmit={handleSubmit}>
        <div
          style={{
            marginBottom: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            alignItems: 'center',
            padding: '20px',
            border: '2px dashed var(--border-color)',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-panel)',
          }}
        >
          <Upload size={32} color="var(--text-muted)" />
          <input type="file" ref={fileInputRef} accept=".md" onChange={handleFileChange} style={{ display: 'none' }} id="modal-file-upload" />
          <label
            htmlFor="modal-file-upload"
            style={{
              padding: '8px 16px',
              backgroundColor: 'var(--bg-button)',
              color: 'var(--text-secondary)',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            {file ? t('changeFile') : t('selectMdFile')}
          </label>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{file ? file.name : t('noFileSelected')}</span>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '13px' }}>{t('location')}</label>
          <div style={{ position: 'relative' }}>
            <div
              onClick={() => setIsPathSelectorOpen(!isPathSelectorOpen)}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                fontSize: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Folder size={16} color="var(--accent-folder)" />
                <span>{selectedPath || t('root')}</span>
              </div>
              <ChevronDown size={14} />
            </div>

            {isPathSelectorOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  maxHeight: '200px',
                  overflowY: 'auto',
                  backgroundColor: 'var(--bg-modal)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '4px',
                  zIndex: 10,
                  marginTop: '4px',
                  boxShadow: '0 4px 12px var(--shadow-modal)',
                }}
              >
                <FolderOption item={rootItem} />
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              border: '1px solid var(--border-color-light)',
              borderRadius: '4px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            disabled={!file}
            style={{
              padding: '8px 16px',
              backgroundColor: 'var(--accent-primary)',
              border: 'none',
              borderRadius: '4px',
              color: '#fff',
              cursor: file ? 'pointer' : 'not-allowed',
              opacity: file ? 1 : 0.6,
            }}
          >
            {t('uploadButton')}
          </button>
        </div>
      </form>
    </Modal>
  );
};
