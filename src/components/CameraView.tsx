import { useEffect, useRef, type FC } from 'react';

interface CameraViewProps {
  stream: MediaStream | null;
}

export const CameraView: FC<CameraViewProps> = ({ stream }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="absolute inset-0 w-full h-full bg-black z-0 overflow-hidden">
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover transform scale-x-[-1]"
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-gray-500">
          <p>Please allow camera access to start recording.</p>
        </div>
      )}
      
      {/* Vignette overlay for a premium look */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: 'inset 0 0 150px rgba(0,0,0,0.8)'
        }}
      />
    </div>
  );
};
