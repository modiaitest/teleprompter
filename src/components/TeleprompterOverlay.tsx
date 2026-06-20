import { useEffect, useRef, useState, type FC } from 'react';
import type { Script } from '../data/scripts';

interface TeleprompterOverlayProps {
  script: Script | null;
  isRecording: boolean;
  fontSize: number;
}

export const TeleprompterOverlay: FC<TeleprompterOverlayProps> = ({ script, isRecording, fontSize }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(1.5); // pixels per frame

  // Auto-start scrolling when recording starts
  useEffect(() => {
    if (isRecording) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      // Reset scroll position when recording stops
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
    }
  }, [isRecording]);

  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const scrollText = (time: number) => {
      if (isPlaying && scrollRef.current) {
        // Use delta time to ensure smooth scrolling regardless of framerate
        const deltaTime = time - lastTime;
        const scrollAmount = (scrollSpeed * 60 * deltaTime) / 1000;
        scrollRef.current.scrollTop += scrollAmount;
      }
      lastTime = time;
      animationFrameId = requestAnimationFrame(scrollText);
    };

    if (isPlaying) {
      animationFrameId = requestAnimationFrame(scrollText);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, scrollSpeed]);

  if (!script) return null;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
      {/* 
        We use a glass-panel overlay with pointer-events-auto so the user can scroll manually if needed.
        The text is very large and readable.
      */}
      <div 
        className="w-full max-w-4xl h-[70vh] px-8 relative pointer-events-auto"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)'
        }}
      >
        <div 
          ref={scrollRef}
          className="h-full overflow-y-auto no-scrollbar pb-[50vh] pt-[30vh]"
          style={{ scrollBehavior: 'smooth' }}
        >
          <div 
            className="text-center text-white drop-shadow-2xl font-semibold leading-relaxed"
            style={{ 
              fontSize: `${fontSize}px`,
              textShadow: '0px 4px 12px rgba(0,0,0,0.8), 0px 0px 4px rgba(0,0,0,0.5)'
            }}
          >
            {script.content}
          </div>
        </div>
      </div>
      
      {/* Scroll controls - visible only when script is selected */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 pointer-events-auto glass-panel p-4">
         <button 
          className="btn btn-secondary w-12 h-12 !p-0 !rounded-full text-xl"
          onClick={() => setScrollSpeed(s => Math.min(s + 0.5, 5))}
          title="Faster"
         >
           +
         </button>
         <button 
          className="btn btn-secondary w-12 h-12 !p-0 !rounded-full flex items-center justify-center"
          onClick={() => setIsPlaying(!isPlaying)}
          title={isPlaying ? "Pause Scroll" : "Play Scroll"}
         >
           {isPlaying ? (
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
           ) : (
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
           )}
         </button>
         <button 
          className="btn btn-secondary w-12 h-12 !p-0 !rounded-full text-xl"
          onClick={() => setScrollSpeed(s => Math.max(s - 0.5, 0.5))}
          title="Slower"
         >
           -
         </button>
      </div>
    </div>
  );
};
