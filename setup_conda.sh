#!/bin/bash

echo "🚀 Setting up NASA Exoplanet ML with Conda"
echo "=================================================="

# Check if conda is installed
if ! command -v conda &> /dev/null; then
    echo "❌ Conda is not installed. Please install Anaconda or Miniconda first."
    echo "Download from: https://docs.conda.io/en/latest/miniconda.html"
    exit 1
fi

echo "✓ Conda found"

# Remove existing environment if it exists
echo ""
echo "🗑️  Removing old environment (if exists)..."
conda env remove -n exoplanet-ml -y 2>/dev/null || true

# Create new conda environment with Python 3.10
echo ""
echo "📦 Creating conda environment with Python 3.10..."
conda create -n exoplanet-ml python=3.10 -y

# Activate environment
echo ""
echo "✓ Activating environment..."
source $(conda info --base)/etc/profile.d/conda.sh
conda activate exoplanet-ml

# Install dependencies
echo ""
echo "📥 Installing Python packages..."
pip install --upgrade pip

# Install core packages
pip install pandas numpy scikit-learn matplotlib seaborn

# Install TensorFlow (compatible with Python 3.10)
pip install tensorflow>=2.16.0

# Install TensorFlow.js converter
pip install tensorflowjs

echo ""
echo "✅ Setup complete!"
echo ""
echo "To train the model, run:"
echo "  conda activate exoplanet-ml"
echo "  python3 train_model.py"
echo ""
