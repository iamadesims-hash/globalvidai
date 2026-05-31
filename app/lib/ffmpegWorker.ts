// lib/ffmpegWorker.ts
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';

const ffmpeg = new FFmpeg();

self.onmessage = async (event) => {
  const { videoBuffer, musicBuffer } = event.data;

  try {
    if (!ffmpeg.loaded) {
      await ffmpeg.load({
        corePath: await toBlobURL(
          'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.js',
          'text/javascript'
        ),
        wasmPath: await toBlobURL(
          'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.wasm',
          'application/wasm'
        ),
      });
    }

    // Clean previous files
    try { await ffmpeg.deleteFile('input.mp4'); } catch {}
    try { await ffmpeg.deleteFile('music.mp3'); } catch {}
    try { await ffmpeg.deleteFile('output.mp4'); } catch {}

    await ffmpeg.writeFile('input.mp4', new Uint8Array(videoBuffer));
    await ffmpeg.writeFile('music.mp3', new Uint8Array(musicBuffer));

    await ffmpeg.exec([
      '-i', 'input.mp4',
      '-i', 'music.mp3',
      '-c:v', 'copy',
      '-c:a', 'aac',
      '-map', '0:v:0',
      '-map', '1:a:0',
      '-shortest',
      'output.mp4'
    ]);

    const outputData = ffmpeg.readFile('output.mp4');

    self.postMessage({
      success: true,
      output: outputData.buffer
    });

  } catch (error: any) {
    self.postMessage({
      success: false,
      error: error.message || 'FFmpeg processing failed'
    });
  }
};