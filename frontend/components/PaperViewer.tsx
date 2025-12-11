"use client";
import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Upload, Crop, MousePointer2 } from 'lucide-react';
import { clsx } from "clsx";
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import RegionOverlay from './RegionOverlay';

// Set worker source
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PaperViewerProps {
    file: File | null;
    onFileSelect: (file: File) => void;
    onRegionSelect: (pageIndex: number, coords: { x: number, y: number, w: number, h: number }) => void;
    className?: string;
}

export default function PaperViewer({ file, onFileSelect, onRegionSelect, className }: PaperViewerProps) {
    const [numPages, setNumPages] = useState<number>(0);
    const [scale, setScale] = useState(1.2);
    const [mode, setMode] = useState<'browse' | 'select'>('browse');

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
    }

    return (
        <div className={clsx("glass-panel rounded-2xl h-full flex flex-col overflow-hidden relative", className)}>
            {/* Toolbar */}
            {file && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black border border-white/20 px-4 py-2 rounded-full flex gap-3 items-center z-[100] shadow-xl">
                    <button
                        onClick={() => setMode('browse')}
                        className={clsx("p-2 rounded-full transition-all duration-300", mode === 'browse' ? "bg-neon-blue text-black shadow-[0_0_10px_rgba(0,243,255,0.4)]" : "text-zinc-400 hover:text-white hover:bg-white/10")}
                        title="Browse Mode"
                    >
                        <MousePointer2 size={18} />
                    </button>
                    <button
                        onClick={() => setMode('select')}
                        className={clsx("p-2 rounded-full transition-all duration-300", mode === 'select' ? "bg-neon-blue text-black shadow-[0_0_10px_rgba(0,243,255,0.4)]" : "text-zinc-400 hover:text-white hover:bg-white/10")}
                        title="Region Selection Mode"
                    >
                        <Crop size={18} />
                    </button>
                    <div className="w-px h-5 bg-zinc-700 mx-2" />
                    <button onClick={() => setScale(s => Math.max(0.6, s - 0.2))} className="px-3 text-zinc-400 hover:text-white font-medium hover:bg-white/10 rounded">-</button>
                    <span className="text-xs font-mono text-white w-10 text-center">{Math.round(scale * 100)}%</span>
                    <button onClick={() => setScale(s => Math.min(2.0, s + 0.2))} className="px-3 text-zinc-400 hover:text-white font-medium hover:bg-white/10 rounded">+</button>
                </div>
            )}

            {!file ? (
                <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-white/10 m-4 rounded-xl hover:border-neon-purple/50 transition-colors group cursor-pointer"
                    onClick={() => document.getElementById('file-input')?.click()}
                >
                    <div className="relative group-hover:scale-110 transition-transform duration-300">
                        <div className="absolute inset-0 bg-neon-purple blur-xl opacity-20" />
                        <Upload size={48} className="text-white/70 relative z-10" />
                    </div>
                    <p className="mt-4 text-lg font-medium text-white/50 group-hover:text-white transition-colors">
                        Drop Research Paper PDF
                    </p>
                    <input
                        type="file"
                        id="file-input"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])}
                    />
                </div>
            ) : (
                <div className="flex-1 overflow-auto p-4 flex justify-center bg-black/20 custom-scrollbar relative">
                    <Document
                        file={file}
                        onLoadSuccess={onDocumentLoadSuccess}
                        className="shadow-2xl"
                    >
                        {Array.from(new Array(numPages), (el, index) => (
                            <div key={`page_${index + 1}`} className="mb-4 relative group">
                                <Page
                                    pageNumber={index + 1}
                                    scale={scale}
                                    className="shadow-lg !bg-white"
                                    renderTextLayer={mode === 'browse'} // Disable text selection in region mode to be safe
                                    renderAnnotationLayer={false}
                                />
                                {mode === 'select' && (
                                    <RegionOverlay
                                        active={true}
                                        onSelectionComplete={(coords) => onRegionSelect(index, coords)}
                                    />
                                )}
                            </div>
                        ))}
                    </Document>
                </div>
            )}
        </div>
    );
}
