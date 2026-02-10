import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Folder, File, Plus, Trash2, Edit2, ChevronRight, ChevronDown, RefreshCw, Upload, LogOut } from 'lucide-react';

const SunIcon = ({ size = 20 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const MoonIcon = ({ size = 20 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

export const IconButton = ({ icon, onClick, title, color, tooltipPos = 'top', size = 16 }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [coords, setCoords] = useState({ left: 0, top: 0 });
  const ref = useRef(null);
  const IconComponent = icon;

  const isCustomComponent = typeof icon !== 'function' && typeof icon !== 'string' && React.isValidElement(icon);

  const handleMouseEnter = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const left = rect.left + rect.width / 2;
      let top;
      if (tooltipPos === 'bottom') {
        top = rect.bottom + 6;
      } else {
        top = rect.top - 6;
      }
      setCoords({ left, top });
      setShowTooltip(true);
    }
  };

  return (
    <>
      <div
        ref={ref}
        className="icon-btn"
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setShowTooltip(false)}
        style={{ cursor: 'pointer', color: color || 'var(--text-primary)' }}
      >
        {isCustomComponent ? (
          icon
        ) : typeof icon === 'string' ? (
          <span style={{ fontSize: `${size}px`, fontWeight: 'bold', lineHeight: 1 }}>{icon}</span>
        ) : (
          <IconComponent size={size} />
        )}
      </div>
      {showTooltip &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              left: coords.left,
              top: coords.top,
              transform: `translate(-50%, ${tooltipPos === 'bottom' ? '0' : '-100%'})`,
              backgroundColor: 'var(--bg-tooltip)',
              color: '#fff',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '12px',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              zIndex: 9999,
              border: '1px solid var(--border-color-light)',
              animation: 'fadeIn 0.2s',
              boxShadow: '0 2px 8px var(--shadow-modal)',
            }}
          >
            {title}
          </div>,
          document.body
        )}
    </>
  );
};

const SidebarItem = ({ item, onSelect, selectedPath, onAdd, onDelete, onRename, onUpload, t }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(item.name);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isRenaming) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 0);
      return () => clearTimeout(timer);
    }
    // We don't necessarily need to reset on every render if not renaming.
    // We can reset when opening rename mode or finishing it.
  }, [isRenaming]);

  // Keep local state in sync when item.name changes from outside
  useEffect(() => {
    const timer = setTimeout(() => {
      setRenameValue(item.name);
    }, 0);
    return () => clearTimeout(timer);
  }, [item.name]);

  const handleClick = () => {
    if (item.type === 'directory') {
      setIsExpanded(!isExpanded);
    } else {
      onSelect(item);
    }
  };

  const handleRenameSubmit = () => {
    if (renameValue.trim() && renameValue !== item.name) {
      onRename(item, renameValue);
    }
    setIsRenaming(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleRenameSubmit();
    } else if (e.key === 'Escape') {
      setIsRenaming(false);
      setRenameValue(item.name);
    }
  };

  return (
    <div style={{ paddingLeft: '12px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          padding: '4px',
          backgroundColor: selectedPath === item.path ? 'var(--bg-selected)' : isHovered ? 'var(--bg-hover)' : 'transparent',
          color: selectedPath === item.path ? 'var(--text-primary)' : 'var(--text-secondary)',
          borderRadius: '4px',
          fontSize: '14px',
        }}
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <span style={{ marginRight: '6px', display: 'flex', alignItems: 'center', minWidth: '16px' }}>
          {item.type === 'directory' && (isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
        </span>
        <span style={{ marginRight: '6px', display: 'flex', alignItems: 'center' }}>
          {item.type === 'directory' ? <Folder size={16} color="var(--accent-folder)" /> : <File size={16} color="var(--accent-file)" />}
        </span>

        {isRenaming ? (
          <input
            ref={inputRef}
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={handleRenameSubmit}
            onKeyDown={handleKeyDown}
            onClick={(e) => e.stopPropagation()}
            style={{
              flex: 1,
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--accent-primary)',
              borderRadius: '2px',
              color: 'var(--text-primary)',
              fontSize: '14px',
              padding: '0 4px',
              outline: 'none',
              minWidth: 0,
            }}
          />
        ) : (
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
        )}

        {!isRenaming && isHovered && (
          <div style={{ display: 'flex', gap: '6px', paddingLeft: '8px' }}>
            {item.type === 'directory' && (
              <>
                <IconButton
                  icon={Plus}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAdd(item);
                  }}
                  title={t('add')}
                />
                <IconButton
                  icon={Upload}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpload(item);
                  }}
                  title={t('upload')}
                />
              </>
            )}
            <IconButton
              icon={Edit2}
              onClick={(e) => {
                e.stopPropagation();
                setIsRenaming(true);
              }}
              title={t('rename')}
            />
            <IconButton
              icon={Trash2}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item);
              }}
              title={t('delete')}
            />
          </div>
        )}
      </div>
      {item.type === 'directory' && isExpanded && item.children && (
        <div>
          {item.children.map((child) => (
            <SidebarItem
              key={child.path}
              item={child}
              onSelect={onSelect}
              selectedPath={selectedPath}
              onAdd={onAdd}
              onDelete={onDelete}
              onRename={onRename}
              onUpload={onUpload}
              t={t}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const Sidebar = ({ tree, onSelect, selectedPath, onAdd, onDelete, onRename, onRefresh, onUpload, theme, toggleTheme, lang, toggleLang, t, onLogout }) => {
  return (
    <div
      style={{
        width: '360px',
        height: '100%',
        overflow: 'auto',
        borderRight: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-sidebar)',
        padding: '10px 0',
        minWidth: '200px',
        maxWidth: '350px',
      }}
    >
      <div
        style={{
          padding: '0 10px 10px',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '10px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: 'var(--text-primary)',
          fontWeight: 'bold',
        }}
      >
        <span>{t('wiki')}</span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <IconButton
            icon={
              <div style={{ display: 'flex', alignItems: 'baseline', lineHeight: 1 }}>
                <span style={{ fontSize: lang === 'zh' ? '16px' : '12px', fontWeight: lang === 'zh' ? 'bold' : 'normal', marginRight: '2px' }}>汉</span>
                <span style={{ fontSize: '12px' }}>/</span>
                <span style={{ fontSize: lang === 'en' ? '16px' : '12px', fontWeight: lang === 'en' ? 'bold' : 'normal', marginLeft: '2px' }}>EN</span>
              </div>
            }
            onClick={toggleLang}
            title={lang === 'en' ? t('switchToZh') : t('switchToEn')}
            tooltipPos="bottom"
          />
          <IconButton
            icon={theme === 'dark' ? SunIcon : MoonIcon}
            onClick={toggleTheme}
            title={theme === 'dark' ? t('switchToLight') : t('switchToDark')}
            tooltipPos="bottom"
            size={18}
          />
          <IconButton icon={RefreshCw} onClick={onRefresh} title={t('refreshTree')} tooltipPos="bottom" />
          <IconButton icon={Upload} onClick={() => onUpload(null)} title={t('uploadToRoot')} tooltipPos="bottom" />
          <IconButton icon={Plus} onClick={() => onAdd(null)} title={t('addToRoot')} tooltipPos="bottom" />
          <IconButton icon={LogOut} onClick={onLogout} title={t('logout')} tooltipPos="bottom" />
        </div>
      </div>
      {tree.children &&
        tree.children.map((child) => (
          <SidebarItem
            key={child.path}
            item={child}
            onSelect={onSelect}
            selectedPath={selectedPath}
            onAdd={onAdd}
            onDelete={onDelete}
            onRename={onRename}
            onUpload={onUpload}
            t={t}
          />
        ))}
    </div>
  );
};

export default React.memo(Sidebar);
