import type { FC } from 'react';
import { Camera, Square, Download, RefreshCw } from 'lucide-react';

interface RecorderControlsProps {
  isRecording: boolean;
  hasRecordedVideo: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onDownload: () => void;
  onRetake: () => void;
}

export const RecorderControls: FC<RecorderControlsProps> = ({
  isRecording,
  hasRecordedVideo,
  onStartRecording,
  onStopRecording,
  onDownload,
  onRetake
}) => {
  return (
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 glass-panel px-8 py-4 z-20">
      {!hasRecordedVideo ? (
        <button
          className={`btn ${isRecording ? 'btn-danger recording' : 'btn-primary'} !rounded-full !w-16 !h-16 !p-0 flex items-center justify-center`}
          onClick={isRecording ? onStopRecording : onStartRecording}
          title={isRecording ? "Stop Recording" : "Start Recording"}
        >
          {isRecording ? <Square size={24} fill="currentColor" /> : <Camera size={28} />}
        </button>
      ) : (
        <>
          <button className="btn btn-secondary" onClick={onRetake}>
            <RefreshCw size={20} />
            Retake
          </button>
          <button className="btn btn-primary" onClick={onDownload}>
            <Download size={20} />
            Save Video
          </button>
        </>
      )}
    </div>
  );
};
