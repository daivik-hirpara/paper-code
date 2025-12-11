"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileCode, Loader2, Copy, Check } from 'lucide-react';
import Editor from "@monaco-editor/react";

interface LatexSnippet {
    section: string;
    latex_code: string;
}

export const LatexView = () => {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [snippets, setSnippets] = useState<LatexSnippet[]>([]);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const generateLatex = async () => {
        if (!file) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);

            const res = await fetch('http://localhost:8000/api/universe/latex', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            setSnippets(data.snippets || []);
        } catch (e) {
            console.error(e);
            setSnippets([{ section: "Error", latex_code: `% Error generating LaTeX: ${e}` }]);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (code: string, index: number) => {
        navigator.clipboard.writeText(code);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div className="flex flex-col h-full bg-black/40 backdrop-blur-md rounded-xl p-6 relative overflow-hidden">
            <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-neon-blue/20 flex items-center justify-center">
                        <span className="font-serif italic font-bold text-neon-blue">TeX</span>
                    </div>
                    <h2 className="text-xl font-bold text-white">LaTeX Snippet Extractor</h2>
                </div>
            </div>

            {snippets.length === 0 && !loading && (
                <div className="flex-1 flex flex-col items-center justify-center gap-6">
                    <div className="flex flex-col gap-2 w-full max-w-md">
                        <label className="text-sm text-gray-400">Upload Paper PDF</label>
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={handleFileChange}
                            className="bg-zinc-900 border border-white/10 rounded p-2 text-sm text-gray-300 file:bg-gray-800 file:text-white file:border-none file:mr-4 file:px-4 file:py-1 file:rounded-sm cursor-pointer"
                        />
                    </div>
                    <button
                        onClick={generateLatex}
                        disabled={!file || loading}
                        className="px-8 py-3 bg-neon-blue text-black font-bold rounded hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {loading && <Loader2 className="animate-spin" size={18} />}
                        {loading ? "Extracting Equations..." : "Extract LaTeX Code"}
                    </button>
                </div>
            )}

            {loading && (
                <div className="flex-1 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4 animate-pulse">
                        <Loader2 className="w-12 h-12 text-neon-blue animate-spin" />
                        <span className="text-gray-400">Analyzing mathematics...</span>
                    </div>
                </div>
            )}

            {snippets.length > 0 && !loading && (
                <div className="flex-1 flex flex-col gap-4 overflow-auto custom-scrollbar">
                    {snippets.map((snippet, index) => (
                        <div key={index} className="bg-zinc-900/50 rounded-lg border border-white/10 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                            <div className="flex justify-between items-center bg-black/50 p-3 border-b border-white/10">
                                <span className="text-sm text-neon-blue font-semibold">{snippet.section}</span>
                                <button
                                    onClick={() => copyToClipboard(snippet.latex_code, index)}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-black hover:bg-white/10 rounded text-xs text-neon-blue transition-colors border border-neon-blue/20"
                                >
                                    {copiedIndex === index ? <Check size={14} /> : <Copy size={14} />}
                                    {copiedIndex === index ? "Copied!" : "Copy"}
                                </button>
                            </div>
                            <div className="max-h-60 overflow-auto">
                                <Editor
                                    height="240px"
                                    defaultLanguage="latex"
                                    value={snippet.latex_code}
                                    theme="vs-dark"
                                    options={{
                                        minimap: { enabled: false },
                                        fontSize: 12,
                                        readOnly: true,
                                        fontFamily: "'JetBrains Mono', monospace",
                                        wordWrap: "on",
                                        scrollBeyondLastLine: false
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                    <button
                        onClick={() => setSnippets([])}
                        className="self-center text-sm text-gray-500 hover:text-white mt-2 mb-4"
                    >
                        ← Extract Another Paper
                    </button>
                </div>
            )}
        </div>
    );
};
