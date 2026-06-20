import { useState, useEffect, useRef, useCallback } from 'react';
import { CameraView } from './components/CameraView';
import { TeleprompterOverlay } from './components/TeleprompterOverlay';
import { RecorderControls } from './components/RecorderControls';
import { scripts, type Script } from './data/scripts';
import { Settings, X } from 'lucide-react';

function App() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [selectedScript, setSelectedScript] = useState<Script | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(64);
  const [isScriptMenuOpen, setIsScriptMenuOpen] = useState(true);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    // Request camera and microphone access
    async function setupMedia() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: true
        });
        setStream(mediaStream);
      } catch (err) {
        console.error("Error accessing media devices.", err);
        alert("Please grant camera and microphone permissions to use the teleprompter.");
      }
    }
    setupMedia();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDataAvailable = useCallback((event: BlobEvent) => {
    if (event.data.size > 0) {
      setRecordedChunks((prev) => prev.concat(event.data));
    }
  }, []);

  const startRecording = useCallback(() => {
    if (!stream) return;
    setRecordedChunks([]);
    setRecordedVideoUrl(null);
    
    // Choose the best supported mime type
    const options = { mimeType: 'video/webm;codecs=vp9,opus' };
    try {
      const mediaRecorder = new MediaRecorder(stream, MediaRecorder.isTypeSupported(options.mimeType) ? options : undefined);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.ondataavailable = handleDataAvailable;
      mediaRecorder.onstop = () => {
        // Will be handled in a useEffect to create the blob URL when chunks are ready
      };
      mediaRecorder.start();
      setIsRecording(true);
      setIsScriptMenuOpen(false); // Hide menu while recording
    } catch (e) {
      console.error("MediaRecorder setup failed:", e);
    }
  }, [stream, handleDataAvailable]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  useEffect(() => {
    if (!isRecording && recordedChunks.length > 0) {
      const blob = new Blob(recordedChunks, {
        type: 'video/webm'
      });
      const url = URL.createObjectURL(blob);
      setRecordedVideoUrl(url);
    }
  }, [isRecording, recordedChunks]);

  const downloadVideo = useCallback(() => {
    if (!recordedVideoUrl) return;
    const a = document.createElement('a');
    document.body.appendChild(a);
    a.style.display = 'none';
    a.href = recordedVideoUrl;
    a.download = `teleprompter-recording-${new Date().getTime()}.webm`;
    a.click();
    window.URL.revokeObjectURL(recordedVideoUrl);
  }, [recordedVideoUrl]);

  const retakeVideo = useCallback(() => {
    setRecordedChunks([]);
    setRecordedVideoUrl(null);
  }, []);

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden font-sans">
      <CameraView stream={stream} />

      {/* Teleprompter Text overlay */}
      <TeleprompterOverlay 
        script={selectedScript} 
        isRecording={isRecording} 
        fontSize={fontSize} 
      />

      {/* Script Menu Sidebar */}
      <div 
        className={`absolute top-0 left-0 h-full w-80 bg-[#1c1511]/95 backdrop-blur-xl border-r border-white/10 z-30 transition-transform duration-300 ease-in-out ${
          isScriptMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6 text-white">
            <h2 className="text-xl font-bold text-[#f59e0b]">Scripts</h2>
            <button 
              onClick={() => setIsScriptMenuOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
            {scripts.map(s => (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedScript(s);
                  if (window.innerWidth < 768) setIsScriptMenuOpen(false);
                }}
                className={`w-full text-left p-4 rounded-xl transition-all ${
                  selectedScript?.id === s.id 
                    ? 'bg-[#f59e0b] text-white shadow-lg' 
                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                <div className="font-medium">{s.title}</div>
                <div className="text-sm opacity-70 mt-1 line-clamp-2">{s.content}</div>
              </button>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-white/10">
            <label className="block text-sm text-gray-400 mb-2">Text Size</label>
            <input 
              type="range" 
              min="32" 
              max="120" 
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-[#f59e0b]"
            />
          </div>
        </div>
      </div>

      {/* Show Menu Button */}
      {!isScriptMenuOpen && !isRecording && !recordedVideoUrl && (
        <button 
          onClick={() => setIsScriptMenuOpen(true)}
          className="absolute top-6 left-6 z-20 btn btn-secondary !rounded-full !px-4 !py-3 shadow-lg"
        >
          <Settings size={20} />
          <span>Scripts</span>
        </button>
      )}

      {/* Video Preview Overlay after recording */}
      {recordedVideoUrl && (
        <div className="absolute inset-0 z-40 bg-black flex flex-col items-center justify-center">
          <video 
            src={recordedVideoUrl} 
            controls 
            className="max-h-[70vh] rounded-2xl shadow-2xl mb-8"
          />
        </div>
      )}

      {/* Controls */}
      <RecorderControls
        isRecording={isRecording}
        hasRecordedVideo={!!recordedVideoUrl}
        onStartRecording={startRecording}
        onStopRecording={stopRecording}
        onDownload={downloadVideo}
        onRetake={retakeVideo}
      />
    </div>
  );
}

export default App;
