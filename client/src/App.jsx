import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Toaster, toast } from 'sonner';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import Login from './components/Login';
import { CreateModal, UploadModal } from './components/Modal';
import { getTree, getFile, saveFile, createFile, deleteFile, renameFile, uploadFile, getDownloadUrl, logout } from './api';
import { translations } from './translations';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [tree, setTree] = useState({ children: [] });
  const [selectedFile, setSelectedFile] = useState(null);
  const [content, setContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isMounted = useRef(true);

  // Theme State
  const [theme, setTheme] = useState('light');

  // Language State
  const [lang, setLang] = useState('en');

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      logout();
      setIsAuthenticated(false);
      setSelectedFile(null);
      setContent('');
      setUnsavedChanges(false);
      setIsLoggingOut(false);
    }, 500);
  };

  // Upload related state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadTarget, setUploadTarget] = useState(null);

  // Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createParent, setCreateParent] = useState(null);

  // Initialize theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'zh' : 'en'));
  };

  const t = useCallback(
    (key, params = {}) => {
      let str = translations[lang][key] || key;
      Object.keys(params).forEach((k) => {
        str = str.replace(`{${k}}`, params[k]);
      });
      return str;
    },
    [lang]
  );

  const loadTree = useCallback(async () => {
    try {
      const data = await getTree();
      if (isMounted.current) {
        setTree(data);
      }
    } catch (err) {
      console.error('Failed to load tree:', err);
    }
  }, [isMounted]);

  useEffect(() => {
    if (isAuthenticated) {
      setTimeout(() => loadTree(), 0);
    }
  }, [isAuthenticated, loadTree]);

  const handleSelectFile = async (file) => {
    if (unsavedChanges) {
      if (!confirm(t('unsavedChanges'))) return;
    }
    try {
      const data = await getFile(file.path);
      setSelectedFile(file);
      setContent(data.content);
      setOriginalContent(data.content);
      setUnsavedChanges(false);
    } catch (err) {
      alert(t('errorLoading') + (err.response?.data?.error || err.message));
    }
  };

  const handleContentChange = useCallback(
    (val) => {
      setContent(val);
      setUnsavedChanges(val !== originalContent);
    },
    [originalContent]
  );

  const handleSave = async () => {
    if (!selectedFile) return;
    try {
      await saveFile(selectedFile.path, content);
      setOriginalContent(content);
      setUnsavedChanges(false);
      toast.success(t('saveSuccess'));
    } catch (err) {
      toast.error(t('errorSaving') + (err.response?.data?.error || err.message));
    }
  };

  const handleAdd = (parent) => {
    setCreateParent(parent);
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async (name, type, selectedPath) => {
    // If selectedPath is provided (from the new dropdown), use it. Otherwise fallback to parentPath logic.
    const parentPath = selectedPath !== undefined ? selectedPath : createParent ? createParent.path : '';
    const newPath = parentPath ? `${parentPath}/${name}` : name;
    // Auto-append .md for files if not present
    const finalPath = type === 'file' && !name.includes('.') ? `${newPath}.md` : newPath;

    try {
      await createFile(finalPath, type);
      await loadTree();
    } catch (err) {
      alert(t('errorCreating') + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (item) => {
    if (!confirm(t('deleteConfirm', { name: item.name }))) return;
    try {
      await deleteFile(item.path);
      if (selectedFile && selectedFile.path === item.path) {
        setSelectedFile(null);
        setContent('');
        setUnsavedChanges(false);
      }
      await loadTree();
    } catch (err) {
      alert(t('errorDeleting') + (err.response?.data?.error || err.message));
    }
  };

  const handleRename = async (item, newName) => {
    if (!newName || newName === item.name) return;

    const parentPath = item.path.split('/').slice(0, -1).join('/');
    const newPath = parentPath ? `${parentPath}/${newName}` : newName;

    try {
      await renameFile(item.path, newPath);
      if (selectedFile && selectedFile.path === item.path) {
        setSelectedFile({ ...selectedFile, path: newPath, name: newName });
      }
      await loadTree();
    } catch (err) {
      alert(t('errorRenaming') + (err.response?.data?.error || err.message));
    }
  };

  const handleUploadRequest = (item) => {
    setUploadTarget(item);
    setUploadModalOpen(true);
  };

  const handleUploadSubmit = async (file, selectedPath) => {
    // If selectedPath is provided, use it. Otherwise fallback to uploadTarget logic.
    const targetPath = selectedPath !== undefined ? selectedPath : uploadTarget ? uploadTarget.path : '';

    try {
      await uploadFile(targetPath, file);
      await loadTree();
    } catch (err) {
      alert(t('errorUploading') + (err.response?.data?.error || err.message));
    }
  };

  const handleDownload = () => {
    if (selectedFile) {
      // Create a temporary link element
      const link = document.createElement('a');
      link.href = getDownloadUrl(selectedFile.path);
      link.download = selectedFile.name; // This attribute triggers download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div
      className={`app-container ${isLoggingOut ? 'fade-out' : ''}`}
      style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
    >
      <Toaster position="top-right" richColors closeButton theme={theme} />
      <Sidebar
        tree={tree}
        onSelect={handleSelectFile}
        selectedPath={selectedFile ? selectedFile.path : null}
        onAdd={handleAdd}
        onDelete={handleDelete}
        onRename={handleRename}
        onRefresh={loadTree}
        onUpload={handleUploadRequest}
        theme={theme}
        toggleTheme={toggleTheme}
        lang={lang}
        toggleLang={toggleLang}
        t={t}
        onLogout={handleLogout}
      />
      <div style={{ flex: 1, height: '100%', overflow: 'hidden' }}>
        {selectedFile ? (
          <Editor
            key={selectedFile.path}
            fileName={selectedFile.name}
            content={content}
            onChange={handleContentChange}
            onSave={handleSave}
            onDownload={handleDownload}
            theme={theme}
            t={t}
          />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>{t('selectFile')}</div>
        )}
      </div>

      <CreateModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateSubmit}
        parentPath={createParent ? createParent.path : ''}
        tree={tree}
        t={t}
      />

      <UploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onSubmit={handleUploadSubmit}
        parentPath={uploadTarget ? uploadTarget.path : ''}
        tree={tree}
        t={t}
      />
    </div>
  );
}

export default App;
