import {methodFor} from './recipe-film.js'
const motions={
 stir:'A spoon sweeps ingredients through a copper pan. Food softens and the sauce thickens and gently bubbles.',
 pour:'A steady stream flows from the tilted pot into a glass. The level rises with natural ripples and a fine foam.',
 brush:'The brush makes overlapping strokes across the food. The surface turns golden brown as it cooks.',
 finish:'The chef sprinkles the listed ingredients. Each piece falls under gravity, bounces and settles on the plate.'
}
const code=source=>({cell_type:'code',execution_count:null,metadata:{},outputs:[],source:[source]})
export function notebook(dish,frames){
 const data={name:dish.name,ingredients:dish.ingredients,action:motions[methodFor(dish)],frames}
 // Dish text and images are data only, never Python statements.
 const payload=btoa(unescape(encodeURIComponent(JSON.stringify(data))))
 return {nbformat:4,nbformat_minor:4,metadata:{accelerator:'GPU',kernelspec:{display_name:'Python 3',name:'python3',language:'python'}},
 cells:[{cell_type:'markdown',metadata:{},source:['# KesarBell · miniature chef\nThis notebook contains five dish frames and the public recipe names. Keep it private. Opening it in a hosted notebook shares these with that provider. Use a GPU runtime with at least 30 GB of free disk. Review the [model terms](https://huggingface.co/Lightricks/LTX-Video-0.9.5) before use. Run each cell, inspect the result and download the silent MP4. Food changes are illustrative. Verify every ingredient before using the clip.']},
 code('%pip -q install diffusers==0.35.2 "transformers>=4.48,<4.57" "accelerate>=1.2,<2" sentencepiece imageio-ffmpeg safetensors'),
 code(`import base64, json, io
from PIL import Image
data = json.loads(base64.b64decode("${payload}"))
frames = [Image.open(io.BytesIO(base64.b64decode(x.split(",",1)[1]))).convert("RGB") for x in data["frames"]]
assert len(frames) == 5 and all(x.size == (768,336) for x in frames)
prompt = ("Fixed macro camera, realistic miniature kitchen. A small chef on the right in a white toque and red scarf cooks " + data["name"] + ". " + data["action"] + " Ingredients: " + ", ".join(data["ingredients"]) + ". Preserve the same chef and finished dish. Warm studio lighting, contact shadows, continuous physically plausible hand motion.")
print(prompt)`),
 code(`import torch, shutil
from diffusers import LTXConditionPipeline
from diffusers.pipelines.ltx.pipeline_ltx_condition import LTXVideoCondition
assert torch.cuda.is_available(), "Choose a GPU runtime before downloading the model."
assert shutil.disk_usage(".").free > 28 * 1024**3, "Free at least 30 GB first."
dtype = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16
pipe = LTXConditionPipeline.from_pretrained("Lightricks/LTX-Video-0.9.5", torch_dtype=dtype, use_safetensors=True)
pipe.enable_model_cpu_offload()
pipe.vae.enable_tiling()
keys = [LTXVideoCondition(image=image, frame_index=i*16, strength=weight) for i,(image,weight) in enumerate(zip(frames,[.92,.58,.60,.64,.97]))]
with torch.inference_mode():
    generated = pipe(conditions=keys, prompt=prompt, negative_prompt="camera cuts, extra hands, floating tools, changing hats, text, logos, distorted face", width=576, height=256, num_frames=65, frame_rate=16, num_inference_steps=30, guidance_scale=3, generator=torch.Generator("cpu").manual_seed(2969)).frames[0]`),
 code(`from diffusers.utils import export_to_video
from IPython.display import Video, display
path = export_to_video(generated, "kesarbell.mp4", fps=16)
display(Video(path, embed=True))
try:
    from google.colab import files
    files.download(path)
except ImportError:
    print("Saved", path)`)]}
}
