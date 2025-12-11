"use client";
import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
    themeVariables: {
        primaryColor: '#00f3ff', // Neon Blue
        primaryTextColor: '#fff',
        primaryBorderColor: '#00f3ff',
        lineColor: '#bd00ff',    // Neon Purple
        secondaryColor: '#1a1a2e',
        tertiaryColor: '#1a1a2e',
    }
});

interface MermaidBlockProps {
    code: string;
}

export const MermaidBlock: React.FC<MermaidBlockProps> = ({ code }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [svg, setSvg] = useState<string>('');

    useEffect(() => {
        if (ref.current && code) {
            const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
            mermaid.render(id, code).then(result => {
                setSvg(result.svg);
            }).catch(e => {
                console.error("Mermaid Render Error", e);
                setSvg(`<div class="text-red-500 text-xs">Failed to render diagram</div>`);
            });
        }
    }, [code]);

    return (
        <div ref={ref} className="my-4 p-4 bg-black/40 border border-neon-blue/20 rounded-lg flex justify-center">
            <div dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
    );
};
