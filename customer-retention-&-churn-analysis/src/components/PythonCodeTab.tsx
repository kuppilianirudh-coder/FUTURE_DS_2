/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { pythonFiles } from '../data/pythonCodeRepo';
import { CodeFile } from '../types';
import { Folder, FileCode, Check, Copy, Terminal, Play, DownloadCloud, FileText } from 'lucide-react';

export default function PythonCodeTab() {
  const [activeFile, setActiveFile] = useState<CodeFile>(pythonFiles[0]);
  const [copying, setCopying] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopying(true);
      setTimeout(() => setCopying(false), 2000);
    } catch (err) {
      console.error('Clipboard copy failure', err);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col md:flex-row h-[550px] shadow-slate-100" id="python_code_tab_root">
      
      {/* 1. Repository Files sidebar tree */}
      <div className="w-full md:w-64 bg-slate-50 border-r border-slate-200 flex flex-col h-full shrink-0" id="repo_sidebar_container">
        
        {/* Repo title */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-slate-800">
            <Terminal className="h-4 w-4 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-wider font-mono">FUTURE_DS_02</span>
          </div>
          <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-500 font-mono font-bold rounded px-1.5 py-0.5">GIT</span>
        </div>

        {/* Tree listings */}
        <div className="p-3 flex-1 overflow-y-auto space-y-4" id="repo_files_tree">
          
          {/* Main dir header */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 px-2 py-1 text-slate-700 font-bold text-xs font-sans">
              <Folder className="h-4 w-4 text-blue-500 fill-blue-500/10" />
              <span>Project Files</span>
            </div>
            
            {/* File items list */}
            <div className="pl-4 space-y-1" id="file_list_elements">
              {pythonFiles.map((file) => {
                const isActive = activeFile.name === file.name;
                const isMarkdown = file.name.endsWith('.md');
                const isTxt = file.name.endsWith('.txt');
                
                return (
                  <button
                    key={file.name}
                    onClick={() => setActiveFile(file)}
                    className={`w-full text-left px-2.5 py-2 rounded-md text-xs font-mono flex items-center gap-2 hover:bg-slate-100 transition-colors cursor-pointer ${
                      isActive 
                        ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-600 font-bold' 
                        : 'text-slate-500 font-semibold hover:text-slate-800'
                    }`}
                    id={`file_item_${file.name.replace('.', '_')}`}
                  >
                    {isMarkdown ? (
                       <FileText className="h-3.5 w-3.5 text-slate-400" />
                    ) : isTxt ? (
                      <FileCode className="h-3.5 w-3.5 text-indigo-500" />
                    ) : (
                      <FileCode className="h-3.5 w-3.5 text-blue-500" />
                    )}
                    <span className="truncate">{file.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2" id="notebook_entry_item">
            <div className="flex items-center gap-1.5 px-2 py-1 text-slate-400 text-xs font-sans italic font-medium">
              <span>Interactive Notebook</span>
            </div>
            <div className="pl-4 mt-1">
              <a 
                href="#report"
                onClick={(e) => {
                   e.preventDefault();
                   // A cool virtual navigation trigger back to report
                   const recTab = document.getElementById('tab_trigger_recommendations');
                   if (recTab) recTab.click();
                }}
                className="px-2 py-1.5 rounded-md text-[11px] font-mono flex items-center gap-2 text-indigo-600 font-semibold hover:underline"
              >
                <Play className="h-3 w-3 fill-indigo-500/10" />
                <span>churn_analysis.ipynb</span>
              </a>
            </div>
          </div>
        </div>

        {/* Workspace instructions footer */}
        <div className="p-3 bg-slate-100/60 border-t border-slate-200 text-[10px] text-slate-500 space-y-1 font-sans">
          <p className="font-bold text-slate-700 flex items-center gap-1.5">
            <DownloadCloud className="h-3.5 w-3.5 text-blue-600" /> Local execution
          </p>
          <p className="leading-relaxed font-medium">
            These files are fully generated inside your offline workspace! Export your applet as a ZIP or to GitHub using raw menus to run models locally.
          </p>
        </div>
      </div>

      {/* 2. Central Editor Viewport */}
      <div className="flex-1 bg-slate-900 flex flex-col h-full overflow-hidden" id="editor_viewport">
        {/* Editor tab header */}
        <div className="p-4 bg-slate-950 border-b border-slate-900 py-3 flex justify-between items-center shrink-0">
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase text-slate-500 font-bold tracking-wider font-mono">Relative Path</span>
            <p className="text-xs font-mono text-indigo-400 font-semibold">{activeFile.path}</p>
          </div>
          <button
            onClick={handleCopyCode}
            className="cursor-pointer font-sans inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 transition-all border border-slate-800 rounded px-3 py-1.5 text-[11px] text-slate-200 font-semibold"
            id="copy_code_button"
          >
            {copying ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>

        {/* Raw code highlighting layout viewport */}
        <div className="flex-1 overflow-auto p-4 font-mono text-xs text-slate-300 leading-relaxed bg-slate-950 select-text" id="editor_code_area">
          <pre className="grid grid-cols-[30px_1fr] gap-4" id="formatted_code_pre">
            {/* Number bars */}
            <div className="text-right text-slate-600 select-none pr-1.5 border-r border-slate-900/80 font-mono" id="editor_line_numbers">
              {activeFile.content.split('\n').map((_, idx) => (
                <div key={idx} className="h-5">{idx + 1}</div>
              ))}
            </div>
            {/* Text blocks */}
            <div className="overflow-x-auto whitespace-pre font-mono text-slate-200" id="editor_code_lines">
              {activeFile.content.split('\n').map((line, idx) => (
                <div key={idx} className="h-5">{line || ' '}</div>
              ))}
            </div>
          </pre>
        </div>
      </div>

    </div>
  );
}
