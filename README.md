# Sketch2Shape AI — 2D sketch to 3D asset

Draw a sketch in the browser (or upload one), optionally add a text prompt, and get a
textured 3D mesh you can preview, rotate and download as **.obj** and **.glb**.

## Pipeline

```
sketch (draw / upload)
  -> preprocess (alpha->white, contrast, denoise, crop, square pad, 512px)
  -> Stable Diffusion 1.5 + ControlNet (scribble), optional prompt
  -> rembg background removal, centred RGBA cut-out
  -> TripoSR image-to-3D           (CPU fallback: "inflate" silhouette volume)
  -> clean (largest component, centre, unit scale) -> export .obj + .glb -> reload to validate
```

| File | Purpose |
|---|---|
| `app.py` | Gradio UI: canvas, upload, prompt, 3D preview, downloads |
| `pipeline.py` | All pipeline stages + CLI |
| `make_sample.py` | Generates example sketches in `samples/` |
| `setup.sh` | Creates venv, installs PyTorch, clones TripoSR, installs requirements |

## Models and third-party components (disclosure)

| Component | Source | Use |
|---|---|---|
| Stable Diffusion 1.5 | `stable-diffusion-v1-5/stable-diffusion-v1-5` (Hugging Face) | image generation |
| ControlNet scribble v1.1 | `lllyasviel/control_v11p_sd15_scribble` | sketch conditioning |
| rembg (U²-Net) | github.com/danielgatis/rembg | background removal |
| TripoSR | `stabilityai/TripoSR`, github.com/VAST-AI-Research/TripoSR (MIT) | image-to-3D |
| diffusers, transformers, trimesh, scikit-image, scipy, Gradio | PyPI | supporting libraries |

No external paid APIs. Weights download from Hugging Face on first run (internet needed once).

## Setup

Requirements: Python 3.10+, git. NVIDIA GPU strongly recommended (about 8 GB VRAM for the full pipeline).

```bash
bash setup.sh                 # Linux/macOS/WSL; CUDA 12.1 PyTorch by default
# CPU-only PyTorch instead:
# TORCH_INDEX=https://download.pytorch.org/whl/cpu bash setup.sh
source .venv/bin/activate
```

`torchmcubes` compiles on install and needs a C++ compiler (and the CUDA toolkit for GPU builds).

## Run

Web app:

```bash
python app.py                 # open http://127.0.0.1:7860
```

Draw on the canvas (or open the Upload tab), optionally type a prompt, click **Generate 3D model**.
Rotate the preview with the mouse and download `.obj` or `.glb` below it.

Command line:

```bash
python make_sample.py
python pipeline.py --input samples/mug.png --prompt "a red ceramic coffee mug" --out outputs/mug
```

Useful options: `--backend {auto,triposr,inflate}`, `--no-generation` (skip Stable Diffusion),
`--steps`, `--seed`. Environment: `S2S_LOW_VRAM=1` (offload models to fit about 6 GB), `HOST`, `PORT`, `S2S_SHARE=1`.

## Inputs and outputs

- Input: drawn canvas, or png/jpg/webp upload (dark-on-light or light-on-dark both work); prompt optional.
- Output folder `outputs/run_<timestamp>/`: `model.obj`, `model.glb`, plus `1_preprocessed.png`,
  `2_generated.png`, `3_cutout.png` from the CLI.
- Colours are stored as vertex colours (OBJ as `v x y z r g b`, readable by MeshLab/Blender; GLB preserves them everywhere).
- Validation: both files are reloaded with trimesh and checked for non-empty geometry; vertex/face counts, watertightness and extents are shown in the UI.

## Backends

- **triposr** (default via `auto`): real image-to-3D, best quality.
- **inflate**: pure CPU fallback that inflates the silhouette into a smooth closed volume. Used automatically if TripoSR is unavailable. Real 3D geometry, but the hidden side is a simple guess.

## Performance (fill in from your machine)

Measured here (CPU only, `inflate` backend, no diffusion): about 3 s total, mug sample, 69k vertices.

TripoSR and Stable Diffusion timings were **not measured** in the development environment (no GPU). Please run
`python pipeline.py --input samples/mug.png` on your hardware and record:

| Hardware | Diffusion (25 steps) | TripoSR | Total |
|---|---|---|---|
| _your GPU_ | _ s | _ s | _ s |

## Limitations

- A single view cannot define unseen surfaces; the back and underside are plausible guesses.
- Very rough or ambiguous sketches may be misread by ControlNet; adding a prompt helps.
- The generated image may contain extra objects; the pipeline keeps the largest connected mesh part.
- Textures are vertex colours (no UV-mapped texture image).
- CPU-only generation with Stable Diffusion is slow (minutes); use `--no-generation` or a GPU.
- Not intended for manufacturing-grade 3D printing or production animation topology.

## Troubleshooting

| Problem | Fix |
|---|---|
| `TripoSR not found` note in the UI | run `bash setup.sh` (clones `third_party/TripoSR`) |
| `torchmcubes` build fails | install a C++ compiler and CUDA toolkit matching your PyTorch, or use `--backend inflate` |
| CUDA out of memory | `S2S_LOW_VRAM=1`, lower mesh resolution, fewer steps |
| Hugging Face download errors | check internet access; run `huggingface-cli login` if rate limited |
| Empty-sketch error | draw darker/thicker lines or upload a clearer image |
