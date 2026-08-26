import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Download, Chrome, FileCode, FileSpreadsheet, AlignLeft, Check, AlertCircle } from 'lucide-react';
import { getChromeBookmarksTree } from '../../services/chromeService';
import { getFaviconUrl } from '../../services/faviconService';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportBookmarks: (bookmarks: { title: string; url: string; description?: string }[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImportBookmarks,
}) => {
  const [activeTab, setActiveTab] = useState<'chrome' | 'html' | 'csv' | 'paste'>('chrome');
  const [parsedItems, setParsedItems] = useState<{ title: string; url: string; selected: boolean }[]>([]);
  const [error, setError] = useState('');
  const [pasteText, setPasteText] = useState('');

  // 1. Chrome Bookmarks Tree Fetcher
  const handleFetchChromeBookmarks = async () => {
    setError('');
    const tree = await getChromeBookmarksTree();
    if (!tree) {
      setError('Chrome Bookmarks API is unavailable or denied permissions in this browser environment.');
      return;
    }

    const items: { title: string; url: string; selected: boolean }[] = [];
    const traverse = (nodes: chrome.bookmarks.BookmarkTreeNode[]) => {
      for (const node of nodes) {
        if (node.url) {
          items.push({ title: node.title || node.url, url: node.url, selected: true });
        }
        if (node.children) {
          traverse(node.children);
        }
      }
    };
    traverse(tree);
    setParsedItems(items);
  };

  // 2. Parse HTML File
  const handleHtmlFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parser = new DOMParser();
      const doc = parser.parseFromString(content, 'text/html');
      const links = doc.querySelectorAll('a');

      const items: { title: string; url: string; selected: boolean }[] = [];
      links.forEach((a) => {
        const url = a.href;
        const title = a.textContent?.trim() || url;
        if (url && url.startsWith('http')) {
          items.push({ title, url, selected: true });
        }
      });

      if (items.length === 0) {
        setError('No valid bookmark links found in the HTML file.');
      } else {
        setParsedItems(items);
      }
    };
    reader.readAsText(file);
  };

  // 3. Parse CSV File
  const handleCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const lines = content.split(/\r?\n/);
      const items: { title: string; url: string; selected: boolean }[] = [];

      for (const line of lines) {
        if (!line.trim()) continue;
        const parts = line.split(',');
        let title = parts[0]?.trim().replace(/^"|"$/g, '');
        let url = parts[1]?.trim().replace(/^"|"$/g, '') || title;

        if (title && !title.startsWith('http') && url && url.startsWith('http')) {
          items.push({ title, url, selected: true });
        } else if (title && title.startsWith('http')) {
          items.push({ title: title, url: title, selected: true });
        }
      }

      setParsedItems(items);
    };
    reader.readAsText(file);
  };

  // 4. Parse Raw Links Text Box
  const handleParsePasteText = () => {
    setError('');
    const lines = pasteText.split('\n');
    const items: { title: string; url: string; selected: boolean }[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      let url = trimmed;
      if (!/^https?:\/\//i.test(url)) {
        url = `https://${url}`;
      }

      try {
        const parsedUrl = new URL(url);
        const domain = parsedUrl.hostname.replace(/^www\./, '');
        items.push({ title: domain, url: parsedUrl.href, selected: true });
      } catch {
        // ignore invalid URL lines
      }
    }

    if (items.length === 0) {
      setError('Could not extract any valid URLs from the pasted text.');
    } else {
      setParsedItems(items);
    }
  };

  const handleCommitImport = () => {
    const selected = parsedItems.filter((i) => i.selected);
    if (selected.length === 0) return;

    onImportBookmarks(selected.map((i) => ({ title: i.title, url: i.url })));
    setParsedItems([]);
    setPasteText('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Import Bookmarks & Links"
      icon={<Download className="w-5 h-5 text-cyan-400" />}
      maxWidth="max-w-xl"
    >
      <div className="space-y-4 text-xs font-medium">
        {/* Import Tabs */}
        <div className="flex items-center space-x-2 border-b border-white/10 pb-3">
          {[
            { id: 'chrome', label: 'Chrome Bookmarks', icon: <Chrome className="w-4 h-4" /> },
            { id: 'html', label: 'HTML File', icon: <FileCode className="w-4 h-4" /> },
            { id: 'csv', label: 'CSV File', icon: <FileSpreadsheet className="w-4 h-4" /> },
            { id: 'paste', label: 'Paste Links', icon: <AlignLeft className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setParsedItems([]);
                setError('');
              }}
              className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-colors ${
                activeTab === tab.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                  : 'glass-panel text-slate-400 hover:text-white'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Tab Contents */}
        {activeTab === 'chrome' && (
          <div className="p-6 text-center space-y-3 glass-panel rounded-2xl border border-white/10">
            <Chrome className="w-8 h-8 text-cyan-400 mx-auto" />
            <p className="text-slate-300">Import your native browser bookmarks directly into TabCraft.</p>
            <button
              onClick={handleFetchChromeBookmarks}
              className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-semibold shadow hover:bg-cyan-400"
            >
              Scan Chrome Bookmarks
            </button>
          </div>
        )}

        {activeTab === 'html' && (
          <div className="p-6 text-center space-y-3 glass-panel rounded-2xl border border-white/10">
            <FileCode className="w-8 h-8 text-teal-400 mx-auto" />
            <p className="text-slate-300">Upload a standard exported `.html` bookmarks file.</p>
            <input type="file" accept=".html,.htm" onChange={handleHtmlFile} className="text-slate-400" />
          </div>
        )}

        {activeTab === 'csv' && (
          <div className="p-6 text-center space-y-3 glass-panel rounded-2xl border border-white/10">
            <FileSpreadsheet className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="text-slate-300">Upload a `.csv` file with Title, URL columns.</p>
            <input type="file" accept=".csv" onChange={handleCsvFile} className="text-slate-400" />
          </div>
        )}

        {activeTab === 'paste' && (
          <div className="space-y-3">
            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste one URL per line... e.g.&#10;https://github.com&#10;https://youtube.com"
              className="w-full bg-slate-900/80 border border-white/10 rounded-xl p-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
            <button
              onClick={handleParsePasteText}
              className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30"
            >
              Parse Links
            </button>
          </div>
        )}

        {/* Parsed Preview List */}
        {parsedItems.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-white/10">
            <div className="flex items-center justify-between font-semibold text-slate-200">
              <span>Found {parsedItems.length} bookmarks</span>
              <span className="text-cyan-400">{parsedItems.filter((i) => i.selected).length} selected</span>
            </div>

            <div className="max-h-48 overflow-y-auto no-scrollbar space-y-1.5 p-2 glass-panel rounded-xl border border-white/10">
              {parsedItems.map((item, idx) => (
                <div key={idx} className="flex items-center space-x-3 p-2 rounded-lg bg-white/5 text-slate-200">
                  <input
                    type="checkbox"
                    checked={item.selected}
                    onChange={(e) => {
                      const updated = [...parsedItems];
                      updated[idx].selected = e.target.checked;
                      setParsedItems(updated);
                    }}
                    className="accent-cyan-400"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium truncate">{item.title}</div>
                    <div className="text-[10px] text-slate-400 truncate">{item.url}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3">
              <button onClick={() => setParsedItems([])} className="px-3 py-1.5 rounded-xl glass-button text-slate-300">
                Clear
              </button>
              <button
                onClick={handleCommitImport}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-semibold shadow-lg shadow-cyan-500/20"
              >
                Import {parsedItems.filter((i) => i.selected).length} Bookmarks
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
