"use client";

// Reusable browser audio recorder + audio file uploader for Admin voice notes and recordings
import { useRef, useState } from "react";
import { Mic, Square, Upload } from "lucide-react";

interface AudioRecorderUploadProps {
  value: string;
  onChange: (url: string) => void;
  onError?: (msg: string) => void;
}

export function AudioRecorderUpload({
  value,
  onChange,
  onError,
}: AudioRecorderUploadProps) {
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function uploadAudioBlob(blob: Blob, filename: string) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", new File([blob], filename, { type: blob.type || "audio/webm" }));
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = await response.json();
      if (!response.ok) {
        onError?.(json.error || "Unable to upload recording.");
        return;
      }
      onChange(json.url as string);
    } catch {
      onError?.("Network error while uploading recording.");
    } finally {
      setUploading(false);
    }
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        await uploadAudioBlob(blob, `recording-${Date.now()}.webm`);
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      onError?.("Microphone access unavailable. You can still upload an audio file.");
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setRecording(false);
  }

  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700">
        Audio Recording (Record Live or Upload MP3/WAV/M4A/WebM)
      </label>
      <div className="mt-1 flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="/uploads/recording.webm or audio URL"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-[180px] flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
        />

        {!recording ? (
          <button
            type="button"
            disabled={uploading}
            onClick={startRecording}
            className="inline-flex items-center gap-1 rounded-md bg-[#F97316] px-3 py-2 text-xs font-semibold text-white hover:bg-[#EA580C] disabled:opacity-60"
          >
            <Mic className="h-3.5 w-3.5" />
            {uploading ? "Saving..." : "Record"}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            <Square className="h-3.5 w-3.5" />
            Stop
          </button>
        )}

        <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-slate-900">
          <Upload className="h-3.5 w-3.5" />
          Audio File
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              await uploadAudioBlob(file, file.name);
            }}
          />
        </label>
      </div>
    </div>
  );
}
