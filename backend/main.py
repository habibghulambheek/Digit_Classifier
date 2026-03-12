from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from pydantic import BaseModel
import base64
# import torch
from PIL import Image
import io

from model.inference import predict_digit

# ── Model loaded once at startup ──────────────────────────
ml = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    ml["model_path"] = "model/weights.pth"
    print("Model ready")
    yield
    ml.clear()

app = FastAPI(lifespan=lifespan)

# ── CORS ──────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Lock this down to your frontend URL after deploying
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request Schema ────────────────────────────────────────
class PredictRequest(BaseModel):
    image: str  # base64 encoded PNG from canvas

# ── Routes ───────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict")
def predict(req: PredictRequest):
    # print("Received image for prediction")
    try:
        # Decode base64 → PIL Image
        image_bytes = base64.b64decode(req.image)
        image = Image.open(io.BytesIO(image_bytes)).convert("L")  # Grayscale
        image = image.resize((28, 28))  # MNIST expects 28x28

        # Run inference
        digit, probs = predict_digit(image, ml["model_path"])

        probs_list = probs.squeeze().tolist()  # tensor → plain list

        return {
            "digit":         digit,
            "confidence":    probs_list[digit],
            "probabilities": probs_list,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Serve frontend (for HF Spaces single-URL deploy) ──────
app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")
# ```

# ---

# ### The flow end-to-end
# ```
# Canvas (JS)
#   → toDataURL() → base64 PNG
#     → POST /predict { image: "..." }
#       → base64 decode → PIL Image
#         → grayscale + resize to 28x28
#           → inference.py → CNN forward pass
#             → { digit, confidence, probabilities[10] }
#               → JS renders result + bars