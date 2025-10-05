#!/bin/bash

echo "🚀 Setting up NASA Exoplanet ML Training Environment"
echo "=================================================="

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8 or higher."
    exit 1
fi

echo "✓ Python $(python3 --version) found"

# Create virtual environment
echo ""
echo "📦 Creating virtual environment..."
python3 -m venv venv

# Activate virtual environment
echo "✓ Activating virtual environment..."
source venv/bin/activate

# Upgrade pip
echo ""
echo "⬆️  Upgrading pip..."
pip install --upgrade pip

# Install requirements
echo ""
echo "📥 Installing Python dependencies..."
pip install -r requirements.txt

echo ""
echo "✅ Setup complete!"
echo ""
echo "To train the model, run:"
echo "  source venv/bin/activate"
echo "  python3 train_model.py"
echo ""
echo "This will:"
echo "  1. Load and preprocess the NASA exoplanet dataset"
echo "  2. Train a neural network classifier"
echo "  3. Convert the model to TensorFlow.js format"
echo "  4. Save all model files to public/models/"
echo ""
