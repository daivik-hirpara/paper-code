
import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

interface AudioPlayerProps {
    src: string;
    className?: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ src, className }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        if (src && audioRef.current) {
            audioRef.current.play().catch(e => console.log("Auto-play prevented", e));
            setIsPlaying(true);
        }
    }, [src]);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        if (!audioRef.current) return;
        const curr = audioRef.current.currentTime;
        const dur = audioRef.current.duration;
        setCurrentTime(curr);
        setDuration(dur);
        setProgress((curr / dur) * 100);
    };

    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!audioRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const width = rect.width;
        const newTime = (x / width) * audioRef.current.duration;
        audioRef.current.currentTime = newTime;
    };

    const formatTime = (time: number) => {
        if (isNaN(time)) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className={`flex items-center gap-3 bg-black/80 backdrop-blur border border-white/20 rounded-full px-4 py-2 mt-4 shadow-2xl ${className}`}>
            <audio
                ref={audioRef}
                src={src}
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => setIsPlaying(false)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            />

            <button
                onClick={togglePlay}
                className="text-neon-cyan hover:text-neon-blue transition-colors"
            >
                {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
            </button>

            {/* Progress Bar Container */}
            <div
                className="flex-1 h-8 flex items-center cursor-pointer group relative"
                onClick={handleSeek}
            >
                {/* Time Text */}
                <div className="absolute left-0 -top-4 text-[10px] text-gray-400 font-mono">
                    {formatTime(currentTime)} / {formatTime(duration)}
                </div>

                {/* Visual Waveform (Fake for aesthetic) */}
                <div className="w-full flex items-center justify-between gap-[2px] h-full opacity-50">
                    {Array.from({ length: 40 }).map((_, i) => (
                        <div
                            key={i}
                            className={`w-[3px] rounded-full transition-all duration-300 ${i / 40 * 100 < progress ? 'bg-neon-cyan h-[80%]' : 'bg-white/20 h-[30%]'}`}
                            style={{ height: i / 40 * 100 < progress ? `${Math.random() * 40 + 40}%` : '20%' }}
                        />
                    ))}
                </div>

                {/* Exact Progress Line overlay */}
                <div className="absolute top-1/2 left-0 h-[2px] bg-white/10 w-full -translate-y-1/2 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-neon-cyan shadow-[0_0_10px_#00f3ff]"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" title="Live Audio"></div>
        </div>
    );
};
