from torchvision import transforms
import torch
from model.model import CNN


transformer =  transforms.Compose(
    [
        transforms.ToTensor(),
        transforms.Normalize((0.1307,), (0.3081,)) # Already computed mean and std for MNIST dataset
    ]) 
def predict_digit(image, model_path):
    model = CNN()
    model.load_state_dict(torch.load(model_path, map_location="cpu"))
    model.eval()  # Set the model to evaluation mode

    # Preprocess the input image
    image = transformer(image).unsqueeze(0)  # Add batch dimension

    # Make prediction
    with torch.no_grad():
        output = model(image)
        predicted_digit = output.argmax(dim=1).item()  # Get the index of the max log-probability
        probabilities = torch.nn.functional.softmax(output, dim=1)
    return predicted_digit, probabilities

