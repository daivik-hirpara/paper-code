"use client";
import React, { useState } from 'react';
import { ArrowLeftRight, Swords } from 'lucide-react';

export const ComparisonView = () => {
    const [fileA, setFileA] = useState<File | null>(null);
    const [fileB, setFileB] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<any>(null);

    const handleCompare = async () => {
        if (!fileA || !fileB) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('fileA', fileA);
            formData.append('fileB', fileB);

            const res = await fetch('http://localhost:8000/api/universe/compare', {
                method: 'POST',
                body: formData
            });
            const result = await res.json();
            setData(result);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (!data && !loading) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center bg-black/40 backdrop-blur-md rounded-xl p-6 relative gap-8">
                <div className="text-center">
                    <Swords className="w-12 h-12 text-neon-purple mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Versus Archive</h2>
                    <p className="text-gray-400">Upload two research papers to analyze their differences.</p>
                </div>

                <div className="flex gap-8 items-center w-full max-w-4xl justify-center">
                    <div className="flex-1 bg-zinc-900/50 p-6 rounded-xl border border-dashed border-white/20 hover:border-neon-blue/50 transition-colors flex flex-col items-center gap-4">
                        <span className="text-neon-blue font-bold">Paper A</span>
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => e.target.files && setFileA(e.target.files[0])}
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-neon-blue/10 file:text-neon-blue hover:file:bg-neon-blue/20"
                        />
                    </div>

                    <div className="text-2xl text-gray-600 font-bold">VS</div>

                    <div className="flex-1 bg-zinc-900/50 p-6 rounded-xl border border-dashed border-white/20 hover:border-neon-purple/50 transition-colors flex flex-col items-center gap-4">
                        <span className="text-neon-purple font-bold">Paper B</span>
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => e.target.files && setFileB(e.target.files[0])}
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-neon-purple/10 file:text-neon-purple hover:file:bg-neon-purple/20"
                        />
                    </div>
                </div>

                <button
                    onClick={handleCompare}
                    disabled={!fileA || !fileB}
                    className="px-8 py-3 bg-gradient-to-r from-neon-blue to-neon-purple text-white font-bold rounded-full hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(189,0,255,0.3)]"
                >
                    Initialize Conflict
                </button>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-black/40 backdrop-blur-md rounded-xl">
                <div className="flex flex-col items-center gap-4 animate-pulse">
                    <Swords className="w-12 h-12 text-white animate-spin-slow" />
                    <span className="text-neon-blue font-mono tracking-widest">ANALYZING CONFLICT VECTORS...</span>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full h-full flex flex-col bg-black/40 backdrop-blur-md rounded-xl p-6 relative">
            <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                <Swords className="text-neon-purple" />
                <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-blue to-neon-purple">
                    Analysis Result
                </h2>
                <button
                    onClick={() => setData(null)}
                    className="ml-auto text-xs text-gray-500 hover:text-white"
                >
                    New Comparison
                </button>
            </div>

            <div className="flex-1 flex gap-4 overflow-hidden min-h-[150px]">
                <div className="flex-1 bg-black/40 border border-neon-blue/20 rounded-lg p-4 flex flex-col gap-2">
                    <div className="h-2 w-20 bg-neon-blue rounded-full mb-2" />
                    <h3 className="text-lg font-bold text-white line-clamp-2">{data.paper_a_title}</h3>
                </div>

                <div className="w-12 flex flex-col items-center justify-center gap-2">
                    <div className="w-[1px] h-full bg-gradient-to-b from-transparent via-white/20 to-transparent" />
                    <div className="bg-black border border-white/20 rounded-full p-2 z-10">
                        <ArrowLeftRight size={16} className="text-white" />
                    </div>
                    <div className="w-[1px] h-full bg-gradient-to-b from-transparent via-white/20 to-transparent" />
                </div>

                <div className="flex-1 bg-black/40 border border-neon-purple/20 rounded-lg p-4 flex flex-col gap-2">
                    <div className="h-2 w-20 bg-neon-purple rounded-full mb-2" />
                    <h3 className="text-lg font-bold text-white line-clamp-2">{data.paper_b_title}</h3>
                </div>
            </div>

            <div className="my-4 p-4 bg-white/5 rounded-lg border border-white/5 text-gray-300 italic text-sm">
                "{data.summary_comparison}"
            </div>

            <div className="flex-1 bg-zinc-900/50 rounded-lg border border-white/5 overflow-y-auto custom-scrollbar">
                <table className="w-full text-left text-sm">
                    <thead className="bg-white/5 text-gray-300 sticky top-0 backdrop-blur-md z-10">
                        <tr>
                            <th className="p-4 font-semibold">Feature</th>
                            <th className="p-4 text-neon-blue font-semibold w-[40%]">Paper A</th>
                            <th className="p-4 text-neon-purple font-semibold w-[40%]">Paper B</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {data.diffs?.map((diff: any, i: number) => (
                            <tr key={i} className="hover:bg-white/5 transition-colors">
                                <td className="p-4 font-medium text-gray-300 align-top whitespace-normal">{diff.category}</td>
                                <td className="p-4 text-gray-400 align-top whitespace-normal">{diff.a}</td>
                                <td className="p-4 text-gray-400 align-top whitespace-normal">{diff.b}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
