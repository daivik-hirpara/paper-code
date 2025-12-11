"use client";
import React, { useState, useRef, useEffect } from 'react';

interface Coords {
    x: number;
    y: number;
    w: number;
    h: number;
}

interface RegionOverlayProps {
    onSelectionComplete: (normalizedCoords: Coords) => void;
    active: boolean;
}

export default function RegionOverlay({ onSelectionComplete, active }: RegionOverlayProps) {
    const [start, setStart] = useState<{ x: number, y: number } | null>(null);
    const [current, setCurrent] = useState<{ x: number, y: number } | null>(null);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!active) {
            setStart(null);
            setCurrent(null);
        }
    }, [active]);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!active || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        setStart({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
        setCurrent({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!start || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        setCurrent({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    };

    const handleMouseUp = () => {
        if (!start || !current || !ref.current) return;

        // Calculate normalized coordinates
        const rect = ref.current.getBoundingClientRect();
        const x = Math.min(start.x, current.x);
        const y = Math.min(start.y, current.y);
        const w = Math.abs(current.x - start.x);
        const h = Math.abs(current.y - start.y);

        if (w > 10 && h > 10) { // Min threshold
            onSelectionComplete({
                x: x / rect.width,
                y: y / rect.height,
                w: w / rect.width,
                h: h / rect.height
            });
        }

        setStart(null);
        setCurrent(null);
    };

    if (!active) return null;

    return (
        <div
            ref={ref}
            className="absolute inset-0 z-50 cursor-crosshair select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => setStart(null)}
        >
            {/* Dimmed background */}
            <div className="absolute inset-0 bg-black/20 pointer-events-none" />

            {/* Selection Box */}
            {start && current && (
                <div
                    className="absolute border-2 border-neon-blue bg-neon-blue/10 pointer-events-none"
                    style={{
                        left: Math.min(start.x, current.x),
                        top: Math.min(start.y, current.y),
                        width: Math.abs(current.x - start.x),
                        height: Math.abs(current.y - start.y)
                    }}
                />
            )}
        </div>
    );
}
