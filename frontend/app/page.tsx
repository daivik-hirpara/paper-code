"use client";
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import CodeWorkspace from '@/components/CodeWorkspace';
import { Sparkles, Loader2, Download, Package } from 'lucide-react';

const PaperViewer = dynamic(() => import('@/components/PaperViewer'), {
  ssr: false,
  loading: () => <div className="glass-panel w-full h-full flex items-center justify-center text-gray-500">Loading Viewer...</div>
});

const API_Base = "http://localhost:8000/api";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const [generatedCode, setGeneratedCode] = useState<string>("");
  const [explanation, setExplanation] = useState<string>("");

  const [isLoading, setIsLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // Project State
  const [projectBlocks, setProjectBlocks] = useState<Array<{ filename: string, content: string }>>([]);
  const [lastRegion, setLastRegion] = useState<any>(null);

  const handleFileUpload = async (uploadedFile: File) => {
    setFile(uploadedFile);
    setStatusMsg("Analyzing PDF Structure...");
    setIsLoading(true);

    const formData = new FormData();
    formData.append("file", uploadedFile);

    try {
      const res = await fetch(`${API_Base}/upload`, { method: "POST", body: formData });
      const data = await res.json();
      setSessionId(data.session_id);
    } catch (e) {
      console.error("Upload failed", e);
    } finally {
      setIsLoading(false);
      setStatusMsg("");
    }
  };

  const handleRegionSelect = async (pageIndex: number, coords: any) => {
    if (!sessionId) return;
    setIsLoading(true);
    setStatusMsg("Analyzing Visual Region...");
    setLastRegion({ pageIndex, ...coords });

    try {
      const res = await fetch(`${API_Base}/analyze/region`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          page_index: pageIndex,
          ...coords
        })
      });
      const data = await res.json();
      setGeneratedCode(data.code_code || "# No code generated for this region");
      setExplanation(data.explanation || "No explanation available.");
    } catch (e) {
      console.error("Region analysis failed", e);
    } finally {
      setIsLoading(false);
      setStatusMsg("");
    }
  };

  const addToProject = () => {
    if (!generatedCode) return;
    setProjectBlocks([...projectBlocks, {
      filename: `module_${projectBlocks.length + 1}.py`,
      content: generatedCode
    }]);
    alert("Added to Project Bundle!");
  };

  const downloadProject = async () => {
    if (projectBlocks.length === 0) return;
    setStatusMsg("Bundling Project...");
    setIsLoading(true);
    try {
      const res = await fetch(`${API_Base}/project/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId || "demo",
          code_blocks: projectBlocks
        })
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = "paper2code_project.zip";
      a.click();
    } catch (e) {
      console.error("Download failed", e);
    } finally {
      setIsLoading(false);
      setStatusMsg("");
    }
  };

  return (
    <main className="h-screen w-full flex flex-col p-4 gap-4 overflow-hidden bg-black text-white">
      {/* Header */}
      <header className="flex justify-between items-center px-4 py-2 shrink-0 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neon-blue/10 rounded-lg shadow-[0_0_15px_rgba(0,243,255,0.2)]">
            <Sparkles className="text-neon-blue" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Paper2Code <span className="text-gradient">Studio</span></h1>
            <p className="text-xs text-gray-500">Research to Production Pipeline</p>
          </div>
        </div>

        <div className="flex gap-4 items-center">
          {isLoading && (
            <div className="flex items-center gap-2 text-neon-blue text-sm px-4 py-2 bg-neon-blue/5 rounded-full border border-neon-blue/10">
              <Loader2 className="animate-spin" size={14} /> {statusMsg}
            </div>
          )}

          <div className="h-8 w-px bg-white/10 mx-2" />

          <div className="flex gap-2">
            <div className="px-3 py-1.5 rounded bg-white/5 border border-white/10 text-xs text-gray-400 flex items-center gap-2">
              <Package size={14} /> {projectBlocks.length} Files
            </div>
            <button
              onClick={downloadProject}
              disabled={projectBlocks.length === 0}
              className="flex items-center gap-2 px-4 py-1.5 bg-neon-purple text-white text-sm font-medium rounded hover:bg-neon-purple/80 disabled:opacity-50 transition-all disabled:cursor-not-allowed"
            >
              <Download size={16} /> Export Project
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex gap-4 min-h-0">
        {/* Left: Paper Viewer */}
        <div className="w-[55%] h-full">
          <PaperViewer
            file={file}
            onFileSelect={handleFileUpload}
            onRegionSelect={handleRegionSelect}
            className="h-full border border-white/10"
          />
        </div>

        {/* Right: Code Workspace */}
        <div className="w-[45%] h-full">
          <CodeWorkspace
            code={generatedCode}
            explanation={explanation}
            onAddToProject={addToProject}
            sessionId={sessionId || undefined}
            regionData={lastRegion}
            className="h-full border border-white/10"
          />
        </div>
      </div>
    </main>
  );
}
