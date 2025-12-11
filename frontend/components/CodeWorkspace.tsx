"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileCode, BookOpen, Network, Package, Download, Sparkles, Headphones, Loader2, ArrowLeftRight } from 'lucide-react';
import { clsx } from 'clsx';
import Editor from "@monaco-editor/react";
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css'; // Import KaTeX styles

import { AudioPlayer } from './AudioPlayer';
// import { MermaidBlock } from './MermaidBlock';
import { ComparisonView } from './ComparisonView';
import { GalaxyView } from './GalaxyView';
import { ParticleBackground } from './ParticleBackground';
import { LatexView } from './LatexView';

interface CodeWorkspaceProps {
    code: string;
    explanation: string;
    className?: string;
    onAddToProject?: () => void;
    sessionId?: string;
    regionData?: any;
}

export default function CodeWorkspace({ code, explanation, className, onAddToProject, sessionId, regionData }: CodeWorkspaceProps) {
    const [activeTab, setActiveTab] = useState<'code' | 'explain' | 'galaxy' | 'compare' | 'latex'>('code');
    const [isAnnotating, setIsAnnotating] = useState(false);
    const [annotatedImage, setAnnotatedImage] = useState<string | null>(null);
    const [rawImage, setRawImage] = useState<string | null>(null);
    const [showAnnotation, setShowAnnotation] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);

    const handleMagicAnnotate = async () => {
        if (!sessionId || !regionData) return;
        setIsAnnotating(true);
        try {
            const res = await fetch('http://localhost:8000/api/analyze/annotate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: sessionId,
                    page_index: regionData.pageIndex,
                    x: regionData.x,
                    y: regionData.y,
                    w: regionData.w,
                    h: regionData.h
                })
            });
            const data = await res.json();
            console.log("Annotation Data:", data); // Debug log
            setAnnotatedImage(data.annotated_image);
            setRawImage(data.raw_image);
            setShowAnnotation(true);
        } catch (e) {
            console.error(e);
        } finally {
            setIsAnnotating(false);
        }
    };

    const handleTTS = async () => {
        if (!explanation) return;
        setIsPlaying(true);
        try {
            const res = await fetch('http://localhost:8000/api/tts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: "demo", text_content: explanation })
            });
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
        } catch (e) {
            console.error(e);
        } finally {
            setIsPlaying(false);
        }
    };

    return (
        <div className={clsx("glass-panel rounded-2xl flex flex-col overflow-hidden h-full relative z-10", className)}>
            <ParticleBackground />

            {/* Tabs */}
            <div className="flex border-b border-white/5 bg-black/40 backdrop-blur-md justify-between items-center pr-2 z-20 relative">
                <div className="flex">
                    <TabButton
                        active={activeTab === 'code'}
                        onClick={() => setActiveTab('code')}
                        icon={<FileCode size={18} />}
                        label="Code"
                    />
                    <TabButton
                        active={activeTab === 'explain'}
                        onClick={() => setActiveTab('explain')}
                        icon={<BookOpen size={18} />}
                        label="Explain"
                    />
                    <TabButton
                        active={activeTab === 'galaxy'}
                        onClick={() => setActiveTab('galaxy')}
                        icon={<Network size={18} />}
                        label="Galaxy"
                    />
                    <TabButton
                        active={activeTab === 'compare'}
                        onClick={() => setActiveTab('compare')}
                        icon={<ArrowLeftRight size={18} />}
                        label="Versus"
                    />
                    <TabButton
                        active={activeTab === 'latex'}
                        onClick={() => setActiveTab('latex')}
                        icon={<span className="font-serif italic font-bold">TeX</span>}
                        label="LaTeX"
                    />
                </div>
                {onAddToProject && (
                    <button
                        onClick={onAddToProject}
                        className="flex items-center gap-2 px-3 py-1.5 text-xs bg-neon-blue/10 text-neon-blue border border-neon-blue/20 rounded hover:bg-neon-blue/20 transition-colors"
                    >
                        <Package size={14} /> Add to Project
                    </button>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden h-full relative z-20">
                {activeTab === 'code' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full bg-black/60 backdrop-blur-sm">
                        <Editor
                            height="100%"
                            defaultLanguage="python"
                            value={code || "# Generated code will appear here..."}
                            theme="vs-dark"
                            options={{
                                minimap: { enabled: false },
                                fontSize: 13,
                                padding: { top: 16 },
                                scrollBeyondLastLine: false,
                                automaticLayout: true,
                                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                                renderValidationDecorations: "on"
                            }}
                        />
                    </motion.div>
                )}

                {activeTab === 'explain' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full overflow-auto p-6 custom-scrollbar flex flex-col gap-4 bg-black/60 backdrop-blur-sm">

                        {/* Action Bar */}
                        <div className="flex gap-2">
                            <button
                                onClick={handleMagicAnnotate}
                                disabled={isAnnotating || !explanation}
                                className="flex-1 bg-gradient-to-r from-neon-purple/20 to-neon-blue/20 border border-neon-blue/30 text-white rounded p-2 flex items-center justify-center gap-2 hover:brightness-125 transition-all text-sm font-medium shadow-[0_0_15px_rgba(189,0,255,0.2)]"
                            >
                                {isAnnotating ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} className="text-neon-purple" />}
                                Magic Annotate
                            </button>
                            <button
                                onClick={handleTTS}
                                disabled={isPlaying}
                                className="px-4 bg-zinc-800 border border-white/10 rounded text-white hover:bg-zinc-700 transition-colors flex items-center gap-2"
                            >
                                {isPlaying ? <Loader2 className="animate-spin" size={16} /> : <Headphones size={16} />}
                                Listen
                            </button>
                        </div>

                        {/* Audio Player (Hidden but active) */}
                        <AnimatePresence>
                            {audioUrl && (
                                <motion.div
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                >
                                    <AudioPlayer src={audioUrl} className="w-full mt-2" />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Annotation View */}
                        {annotatedImage && (
                            <div className="relative w-full flex justify-center bg-black/50 rounded-lg overflow-hidden border border-white/20 group min-h-[200px]">
                                <img
                                    src={`data:image/png;base64,${showAnnotation ? annotatedImage : rawImage}`}
                                    className="max-w-full h-auto max-h-[500px] object-contain"
                                />
                                <button
                                    onClick={() => setShowAnnotation(!showAnnotation)}
                                    className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded border border-white/20 hover:bg-neon-blue/20 transition-colors"
                                >
                                    {showAnnotation ? "Show Original" : "Show Annotation"}
                                </button>
                            </div>
                        )}

                        <div className="prose prose-invert prose-p:text-gray-300 prose-headings:text-white prose-strong:text-neon-blue prose-code:text-neon-purple max-w-none">
                            <ReactMarkdown
                                remarkPlugins={[remarkMath]}
                                rehypePlugins={[rehypeKatex]}
                                components={{
                                    code({ node, inline, className, children, ...props }: any) {
                                        return (
                                            <code className={className} {...props}>
                                                {children}
                                            </code>
                                        );
                                    }
                                }}
                            >
                                {explanation || "Select a section to generate explanation."}
                            </ReactMarkdown>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'galaxy' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full bg-black/60 backdrop-blur-sm relative z-20">
                        <GalaxyView />
                    </motion.div>
                )}

                {activeTab === 'compare' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full bg-black/60 backdrop-blur-sm relative z-20">
                        <ComparisonView />
                    </motion.div>
                )}

                {activeTab === 'latex' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full bg-black/60 backdrop-blur-sm relative z-20">
                        <LatexView />
                    </motion.div>
                )}
            </div>
        </div>
    );
}

function TabButton({ active, onClick, icon, label }: any) {
    return (
        <button
            onClick={onClick}
            className={clsx(
                "flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors border-r border-white/5",
                active ? "bg-white/5 text-neon-blue" : "text-gray-400 hover:text-white hover:bg-white/5"
            )}
        >
            {icon}
            {label}
        </button>
    );
}
