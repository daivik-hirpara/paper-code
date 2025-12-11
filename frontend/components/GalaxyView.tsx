"use client";
import React, { useRef, useEffect, useState } from 'react';
import { Network, Loader2, Upload, ExternalLink } from 'lucide-react';

interface Paper {
    id: number;
    title: string;
    year: string;
    relevance: string;
    x?: number;
    y?: number;
}

export const GalaxyView = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [papers, setPapers] = useState<Paper[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasData, setHasData] = useState(false);
    const [hoveredNode, setHoveredNode] = useState<number | null>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', e.target.files[0]);

            const res = await fetch('http://localhost:8000/api/universe/references', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();

            const newPapers: Paper[] = [
                { id: 0, title: "Your Paper (Center)", year: "2024", relevance: "Source" }
            ];

            (data.references || []).forEach((ref: any, i: number) => {
                newPapers.push({
                    id: i + 1,
                    title: ref.title,
                    year: ref.year || "N/A",
                    relevance: ref.relevance || "Low"
                });
            });

            setPapers(newPapers);
            setHasData(true);
        } catch (error) {
            console.error("Reference extraction error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleNodeClick = (paper: Paper) => {
        if (paper.id === 0) return;
        const query = encodeURIComponent(paper.title);
        window.open(`https://scholar.google.com/scholar?q=${query}`, '_blank');
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || papers.length === 0) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(canvas.width, canvas.height) * 0.35;

        papers[0].x = centerX;
        papers[0].y = centerY;

        const angleStep = (2 * Math.PI) / (papers.length - 1);
        papers.slice(1).forEach((paper, i) => {
            const angle = i * angleStep;
            const randomRadius = radius * (0.8 + Math.random() * 0.4);
            const randomAngle = angle + (Math.random() - 0.5) * 0.35;
            paper.x = centerX + randomRadius * Math.cos(randomAngle);
            paper.y = centerY + randomRadius * Math.sin(randomAngle);
        });

        const render = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;

            const newCenterX = canvas.width / 2;
            const newCenterY = canvas.height / 2;
            const newRadius = Math.min(canvas.width, canvas.height) * 0.35;

            papers[0].x = newCenterX;
            papers[0].y = newCenterY;

            papers.slice(1).forEach((paper, i) => {
                const angle = i * angleStep;
                paper.x = newCenterX + newRadius * Math.cos(angle);
                paper.y = newCenterY + newRadius * Math.sin(angle);
            });

            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)';
            ctx.lineWidth = 2;
            papers.slice(1).forEach(paper => {
                ctx.beginPath();
                ctx.moveTo(papers[0].x!, papers[0].y!);
                ctx.lineTo(paper.x!, paper.y!);
                ctx.stroke();
            });

            papers.forEach((paper, index) => {
                const isCenter = index === 0;
                const isHovered = hoveredNode === index;
                const size = isCenter ? 20 : isHovered ? 15 : 12;
                const color = isCenter ? '#bd00ff' :
                    paper.relevance === 'High' ? '#00ffff' :
                        paper.relevance === 'Medium' ? '#0099ff' : '#006699';

                const gradient = ctx.createRadialGradient(paper.x!, paper.y!, 0, paper.x!, paper.y!, size * 3);
                gradient.addColorStop(0, color + (isHovered ? 'ff' : '80'));
                gradient.addColorStop(1, 'transparent');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(paper.x!, paper.y!, size * 3, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(paper.x!, paper.y!, size, 0, Math.PI * 2);
                ctx.fill();

                if (isHovered) {
                    ctx.strokeStyle = '#fff';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }

                if (isCenter || isHovered) {
                    ctx.fillStyle = '#fff';
                    ctx.font = isCenter ? 'bold 14px sans-serif' : '12px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(
                        paper.title.substring(0, 30) + (paper.title.length > 30 ? '...' : ''),
                        paper.x!,
                        paper.y! + size + 20
                    );
                }
            });
        };

        render();

        const handleMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            let foundHover = null;
            papers.forEach((paper, index) => {
                const dist = Math.sqrt((mouseX - paper.x!) ** 2 + (mouseY - paper.y!) ** 2);
                if (dist < (index === 0 ? 20 : 15)) {
                    foundHover = index;
                }
            });

            if (foundHover !== hoveredNode) {
                setHoveredNode(foundHover);
            }

            canvas.style.cursor = foundHover !== null && foundHover !== 0 ? 'pointer' : 'default';
        };

        const handleClick = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            papers.forEach((paper, index) => {
                const dist = Math.sqrt((mouseX - paper.x!) ** 2 + (mouseY - paper.y!) ** 2);
                if (dist < (index === 0 ? 20 : 15)) {
                    handleNodeClick(paper);
                }
            });
        };

        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('click', handleClick);

        const resizeObserver = new ResizeObserver(render);
        resizeObserver.observe(canvas);

        return () => {
            canvas.removeEventListener('mousemove', handleMouseMove);
            canvas.removeEventListener('click', handleClick);
            resizeObserver.disconnect();
        };
    }, [papers, hoveredNode]);

    if (!hasData) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center bg-black/40 backdrop-blur-md rounded-xl p-6 relative gap-6">
                <div className="text-center">
                    <Network className="w-12 h-12 text-neon-blue mx-auto mb-4 animate-pulse" />
                    <h2 className="text-2xl font-bold text-white mb-2">Connected Papers</h2>
                    <p className="text-gray-400">Visualize citation networks. Click nodes to explore.</p>
                </div>

                <div className="flex flex-col items-center justify-center gap-4">
                    <label className="cursor-pointer px-8 py-3 bg-neon-blue/10 text-neon-blue border border-neon-blue/50 font-bold rounded-full hover:bg-neon-blue hover:text-black transition-all shadow-[0_0_20px_rgba(0,255,255,0.2)] flex items-center gap-2">
                        {loading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                        {loading ? "Mapping Citations..." : "Upload Paper to Map"}
                        <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} />
                    </label>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-full relative bg-black overflow-hidden rounded-xl border border-white/10">
            <div className="absolute top-4 left-4 z-10 pointer-events-none">
                <div className="text-white/50 text-xs tracking-widest uppercase mb-1">Connected Papers</div>
                <h3 className="text-xl font-bold text-white">{papers[0]?.title || "Unknown System"}</h3>
            </div>
            <canvas ref={canvasRef} className="w-full h-full" />

            <div className="absolute bottom-4 right-4 flex flex-col gap-2 pointer-events-none text-right">
                <div className="text-xs text-neon-blue">References: {papers.length - 1}</div>
                <div className="text-xs text-gray-500 flex items-center gap-1 justify-end">
                    <ExternalLink size={12} />
                    Click nodes to search
                </div>
            </div>

            <button
                onClick={() => setHasData(false)}
                className="absolute top-4 right-4 z-20 text-xs text-gray-500 hover:text-white bg-black/50 px-3 py-1 rounded border border-white/10"
            >
                Reset
            </button>
        </div>
    );
};
