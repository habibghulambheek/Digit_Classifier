# Step 1: Start with Python 3.11
FROM python:3.11-slim

# Step 2: Set the working directory inside the container
WORKDIR /app

# Step 3: Copy and install dependencies first
# (Docker caches this layer — speeds up future builds)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Step 4: Copy all your code into the container
COPY . .

# Step 5: Tell Docker which port the app runs on
# HuggingFace Spaces REQUIRES port 7860
EXPOSE 7860

# Step 6: The command to start the server
CMD ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]