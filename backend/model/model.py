import torch.nn as nn
class CNN(nn.Module):
  def __init__(self):
    super(CNN, self).__init__()
    self.conv1 = nn.Conv2d(1, 32,3,1)
    self.maxpool = nn.MaxPool2d(2,2)
    self.conv2 = nn.Conv2d(32,64,3,1)
    self.conv3 = nn.Conv2d(64,128,3,1)
    self.fc1 = nn.Flatten()
    self.fc2 = nn.Linear(128, 10)
    self.relu = nn.ReLU()
  def forward(self,x):
    x = self.conv1(x)
    x = self.relu(x)
    x = self.maxpool(x)

    x = self.conv2(x)
    x = self.relu(x)
    x = self.maxpool(x)

    x = self.conv3(x)
    x = self.relu(x)
    x = self.maxpool(x)

    x = self.fc1(x)
    x = self.fc2(x)
    return x