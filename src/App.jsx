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

      // input file
      await ffmpeg.writeFile(
        "input.mp4",
        await fetchFile(video)
      );

      // convert video -> mp3
      await ffmpeg.exec([
        "-i",
        "input.mp4",
        "-q:a",
        "0",
        "-map",
        "a",
        "output.mp3",
      ]);

      // read output
      const data = await ffmpeg.readFile("output.mp3");

      const url = URL.createObjectURL(
        new Blob([data.buffer], { type: "audio/mp3" })
      );

      setAudioUrl(url);
    } catch (err) {
      console.error(err);
      alert("Conversion failed");
    }

    setLoading(false);
  };

  return (
    <div className="p-6 max-w-md mx-auto border rounded-xl shadow">
      <h1 className="text-2xl font-bold mb-4">
        Video to MP3 Converter
      </h1>

      <input
        type="file"
        accept="video/*"
        onChange={(e) => setVideo(e.target.files[0])}
      />

      <button
        onClick={handleConvert}
        className="bg-blue-500 text-white px-4 py-2 rounded mt-4"
      >
        {loading ? "Converting..." : "Convert"}
      </button>

      {audioUrl && (
        <div className="mt-4">
          <audio controls src={audioUrl}></audio>

          <a
            href={audioUrl}
            download="converted.mp3"
            className="block mt-2 text-blue-600 underline"
          >
            Download MP3
          </a>
        </div>
      )}
    </div>
  );
}