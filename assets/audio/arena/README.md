# Arena matchup announcements

The short MP3 files here were synthesized offline with Piper Joe medium (US English).
The [model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/joe/medium/MODEL_CARD)
identifies the training dataset and base voice as CC0. The model repository lists MIT.
Only the resulting voice clips are included. The publisher uses FFmpeg and requires
neither Python nor the voice model.

To regenerate, install piper-tts==1.9.2 in a Python 3.12 virtual environment.
Download en_US-joe-medium.onnx and en_US-joe-medium.onnx.json from the
[model directory](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/joe/medium)
into the same temporary directory. From the repository root, run

```sh
python scripts/generate-arena-announcer.py /path/to/en_US-joe-medium.onnx
```

The generator checks both source hashes. Inference can vary between runs.
Listen to new clips before publishing. Names are shared between Battle and Racer.
