import React, { useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile } from "@ffmpeg/util";

export default function VideoToMp3() {
  const [video, setVideo] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const ffmpeg = new FFmpeg();

  const loadFFmpeg = async () => {
    if (!ffmpeg.loaded) {
      await ffmpeg.load();
    }
  };

  const handleConvert = async () => {
    if (!video) {
      alert("Upload video first");
      return;
    }

    setLoading(true);

    try {
      await loadFFmpeg();

      await ffmpeg.writeFile(
        "input.mp4",
        await fetchFile(video)
      );

      await ffmpeg.exec([
        "-i",
        "input.mp4",
        "-q:a",
        "0",
        "-map",
        "a",
        "output.mp3",
      ]);

      const data = await ffmpeg.readFile("output.mp3");

      const url = URL.createObjectURL(
        new Blob([data.buffer], {
          type: "audio/mp3",
        })
      );

      setAudioUrl(url);
    } catch (err) {
      console.error(err);
      alert("Conversion failed");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-8">
      
      <div className="w-full max-w-sm bg-gray-900 border border-gray-800 rounded-3xl shadow-2xl p-5 sm:p-6">

        {/* Top */}
        <div className="text-center">
          
          <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-500 flex items-center justify-center text-3xl shadow-lg shadow-indigo-500/30">
            🎵
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-4">
            Video to MP3
          </h1>

          <p className="text-gray-400 text-sm mt-2">
            Convert videos into audio easily
          </p>
        </div>

        {/* Upload Box */}
        <label className="mt-7 block cursor-pointer">
          
          <div className="border-2 border-dashed border-gray-700 hover:border-indigo-500 transition rounded-2xl p-6 text-center bg-gray-950">
            
            <div className="text-5xl mb-3">
              📁
            </div>

            <p className="text-white font-medium break-all">
              {video
                ? video.name
                : "Choose Video"}
            </p>

            <p className="text-gray-500 text-sm mt-2">
              MP4, MOV, AVI supported
            </p>
          </div>

          <input
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) =>
              setVideo(e.target.files[0])
            }
          />
        </label>

        {/* Button */}
        <button
          onClick={handleConvert}
          disabled={loading}
          className="w-full mt-6 bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] transition text-white font-semibold py-4 rounded-2xl"
        >
          {loading
            ? "Converting..."
            : "Convert to MP3"}
        </button>

        {/* Result */}
        {audioUrl && (
          <div className="mt-6 bg-gray-950 border border-gray-800 rounded-2xl p-4">
            
            <audio
              controls
              src={audioUrl}
              className="w-full"
            />

            <a
              href={audioUrl}
              download={
                video?.name.replace(
                  /\.[^/.]+$/,
                  ""
                ) + ".mp3"
              }
              className="mt-4 block text-center bg-green-500 hover:bg-green-600 transition text-white font-semibold py-3 rounded-xl"
            >
              Download MP3
            </a>
          </div>
        )}
      </div>
    </div>
  );
}