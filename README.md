# Digit Classifier

A convolutional neural network that recognizes handwritten digits, trained on the MNIST dataset and served through a full-stack web application. Two architectures were built and compared — a fully connected baseline and a custom CNN.

**Live Demo → [Try it on Hugging Face Spaces](https://huggingface.co/spaces/HabibGhulamBheek/digit-classifier)**

![Python](https://img.shields.io/badge/Python-3.11-blue?style=flat-square)
![PyTorch](https://img.shields.io/badge/PyTorch-2.x-EE4C2C?style=flat-square)
![FastAPI](https://img.shields.io/badge/FastAPI-0.135-009688?style=flat-square)
![Accuracy](https://img.shields.io/badge/Test%20Accuracy-98%2B%25-brightgreen?style=flat-square)
![Comet ML](https://img.shields.io/badge/Tracked%20with-Comet%20ML-blueviolet?style=flat-square)

---

## Overview

This project trains two neural networks from scratch on MNIST, compares their performance, and deploys the best one through a FastAPI backend with a canvas-based frontend. Users draw a digit and get a real-time prediction with confidence scores across all 10 classes.

---

## Model Architecture

Two architectures were trained and compared — a fully connected baseline and a custom CNN.

### Baseline — Fully Connected Network (FNN)

```
Input (784)
    │
    ├── Linear(784→256) → ReLU
    ├── Linear(256→128) → ReLU
    └── Linear(128→10)
```

### Final Model — CNN

```
Input (1×28×28)
    │
    ├── Conv2d(1→32,  3×3) → ReLU → MaxPool(2×2)
    ├── Conv2d(32→64, 3×3) → ReLU → MaxPool(2×2)
    ├── Conv2d(64→128,3×3) → ReLU → MaxPool(2×2)
    │
    └── Flatten → Linear(128→10)
```

| Property | Value |
|---|---|
| Test Accuracy | 98%+ |
| Dataset | MNIST (60K train / 10K test) |
| Loss Function | CrossEntropyLoss |
| Optimizer | Adam (lr=0.001) |
| Batch Size | 128 |
| Epochs | 10 |
| Training Environment | Google Colab (GPU) |
| Experiment Tracking | Comet ML |

---

## Project Structure

```
Digit_Classifier/
├── backend/
│   ├── model/
│   │   ├── model.py          # CNN architecture
│   │   ├── inference.py      # Preprocessing + prediction logic
│   │   └── weights.pth       # Trained model weights
│   ├── frontend/
│   │   ├── index.html
│   │   ├── css/style.css
│   │   └── js/app.js
│   ├── main.py               # FastAPI app
│   ├── requirements.txt
│   └── Dockerfile
```

---

## Stack

| Layer | Technology |
|---|---|
| Model | PyTorch (custom CNN) |
| Experiment Tracking | Comet ML |
| Training Environment | Google Colab |
| Backend | FastAPI + Uvicorn |
| Frontend | HTML · CSS · JS |
| Deployment | Hugging Face Spaces (Docker) |

---

## How It Works

1. User draws a digit on an HTML5 canvas
2. Canvas is exported as a base64 PNG and sent to `POST /predict`
3. Backend decodes the image, converts to grayscale, resizes to 28×28
4. Image is normalized using MNIST mean/std `(0.1307, 0.3081)` and passed through the CNN
5. Response returns the predicted digit, confidence score, and softmax probabilities for all 10 classes
6. Frontend renders the result with an animated probability bar chart

---

## Run Locally

**Prerequisites:** Python 3.11, Git

```bash
# Clone the repo
git clone https://github.com/habibghulambheek/Digit_Classifier.git
cd Digit_Classifier/backend

# Create and activate virtual environment
py -3.11 -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Start the backend
python -m uvicorn main:app --reload --port 8000
```

Open a second terminal for the frontend:
```bash
cd Digit_Classifier/frontend
python -m http.server 5500
```

Visit `http://localhost:5500` in your browser.

To run locally, change the second line to `const API_BASE = "http://localhost:8000";` in `frontend/js/app.js`

---

## API

### `GET /health`
```json
{ "status": "ok" }
```

### `POST /predict`
**Request:**
```json
{ "image": "<base64 encoded PNG>" }
```
**Response:**
```json
{
  "digit": 7,
  "confidence": 0.9987,
  "probabilities": [0.0001, 0.0002, ..., 0.9987, ...]
}
```

---

## Training

Full training process is documented in `notebook.ipynb` which you can see by clicking github link.

Two experiments were run and tracked with Comet ML:

**Experiment 1 — FNN baseline:** A fully connected network trained first to establish a baseline. Highlighted the limits of flattening image data and ignoring spatial structure.

**Experiment 2 — CNN:** A 3-block convolutional network that significantly outperformed the FNN by learning spatial features directly from the 2D image structure. This is the model powering the deployed app.

Key details:
- Trained on Google Colab with GPU acceleration
- Loss and accuracy tracked per epoch using Comet ML
- Inputs normalized with MNIST precomputed mean `0.1307` and std `0.3081`
- No data augmentation — clean baseline to validate architecture quality
- Weights exported as `weights.pth` and served directly by the backend

---

## Author

**Habib Ghulam Bheek**  
BS Computer Science — PUCIT (Punjab University College of Information Technology)  
[Comet](https://www.comet.com/habib-ghulam-bheek-habib/digit-classifier-cnn/view/new/panels)
[GitHub](https://github.com/habibghulambheek)
