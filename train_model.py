#!/usr/bin/env python3
"""
NASA Exoplanet Classification Model Training Script
Trains a neural network on Kepler/K2/TESS data to classify:
- CONFIRMED exoplanets
- CANDIDATE exoplanets  
- FALSE POSITIVE detections
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, roc_curve
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import json
import matplotlib.pyplot as plt
import seaborn as sns

print("🚀 NASA Exoplanet ML Training Pipeline")
print("=" * 60)

# Load and preprocess data
print("\n📊 Loading dataset...")
df = pd.read_csv('public/data/train_clean.csv', comment='#', low_memory=False)
print(f"✓ Loaded {len(df)} records")

# Select key features for classification
FEATURES = [
    'pl_orbper',      # Orbital Period (days)
    'pl_orbsmax',     # Semi-Major Axis (AU)
    'pl_rade',        # Planet Radius (Earth radii)
    'pl_bmasse',      # Planet Mass (Earth masses)
    'pl_orbeccen',    # Orbital Eccentricity
    'pl_insol',       # Insolation Flux (Earth flux)
    'pl_eqt',         # Equilibrium Temperature (K)
    'st_teff',        # Stellar Temperature (K)
    'st_rad',         # Stellar Radius (Solar radii)
    'st_mass',        # Stellar Mass (Solar masses)
    'st_logg',        # Stellar Surface Gravity
    'st_met',         # Stellar Metallicity
]

# Calculate transit depth as additional feature
df['transit_depth'] = (df['pl_rade'] / (df['st_rad'] * 109.076)) ** 2  # R_earth / R_sun = 109.076

# Add computed features
FEATURES.append('transit_depth')

print(f"\n🔬 Selected {len(FEATURES)} features for training:")
for i, feat in enumerate(FEATURES, 1):
    print(f"  {i:2d}. {feat}")

# Filter valid dispositions
print("\n🎯 Filtering target classes...")
valid_dispositions = ['CONFIRMED', 'CANDIDATE', 'FALSE POSITIVE']
df_filtered = df[df['disposition'].isin(valid_dispositions)].copy()
print(f"✓ Filtered to {len(df_filtered)} records with valid dispositions")

# Class distribution
print("\n📈 Class distribution:")
class_counts = df_filtered['disposition'].value_counts()
for disp, count in class_counts.items():
    percentage = (count / len(df_filtered)) * 100
    print(f"  {disp:15s}: {count:5d} ({percentage:5.2f}%)")

# Handle missing values
print("\n🔧 Handling missing values...")
df_clean = df_filtered[FEATURES + ['disposition']].copy()
initial_count = len(df_clean)

# Fill missing values with median for numerical features
for feature in FEATURES:
    if df_clean[feature].isna().any():
        median_val = df_clean[feature].median()
        missing_count = df_clean[feature].isna().sum()
        df_clean[feature].fillna(median_val, inplace=True)
        print(f"  ✓ Filled {missing_count} missing values in {feature}")

# Drop rows with remaining NaN values
df_clean = df_clean.dropna()
final_count = len(df_clean)
print(f"✓ Dataset: {initial_count} → {final_count} records ({final_count/initial_count*100:.1f}% retained)")

# Prepare features and labels
X = df_clean[FEATURES].values
y_raw = df_clean['disposition'].values

# Encode labels
print("\n🏷️  Encoding labels...")
label_encoder = LabelEncoder()
y = label_encoder.fit_transform(y_raw)
class_names = label_encoder.classes_.tolist()
print(f"✓ Classes: {class_names}")

# Save label mapping
label_mapping = {int(i): name for i, name in enumerate(class_names)}
with open('public/models/label_mapping.json', 'w') as f:
    json.dump(label_mapping, f, indent=2)
print("✓ Saved label mapping to public/models/label_mapping.json")

# Split data
print("\n✂️  Splitting dataset...")
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"✓ Training set: {len(X_train)} samples")
print(f"✓ Test set: {len(X_test)} samples")

# Normalize features
print("\n📏 Normalizing features...")
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
print("✓ Feature scaling complete")

# Save scaler parameters
scaler_params = {
    'mean': scaler.mean_.tolist(),
    'scale': scaler.scale_.tolist(),
    'features': FEATURES
}
with open('public/models/scaler_params.json', 'w') as f:
    json.dump(scaler_params, f, indent=2)
print("✓ Saved scaler parameters")

# Build neural network
print("\n🧠 Building neural network...")
num_classes = len(class_names)

model = keras.Sequential([
    layers.Dense(300, activation='relu', input_shape=(len(FEATURES),)),
    layers.Dropout(0.4),
    layers.Dense(200, activation='relu'),
    layers.Dropout(0.4),
    layers.Dense(200, activation='relu'),
    layers.Dropout(0.3),
    layers.Dense(100, activation='relu'),
    layers.Dropout(0.3),
    layers.Dense(100, activation='relu'),
    layers.Dense(num_classes, activation='softmax')
])

model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=0.001),
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)

print(model.summary())

# Train model
print("\n🎓 Training model...")
history = model.fit(
    X_train_scaled, y_train,
    validation_split=0.2,
    epochs=1000,
    batch_size=32,
    verbose=1,
    callbacks=[
        keras.callbacks.EarlyStopping(
            monitor='val_loss',
            patience=15,
            restore_best_weights=True
        ),
        keras.callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=0.00001
        )
    ]
)

# Evaluate model
print("\n📊 Evaluating model...")
test_loss, test_accuracy = model.evaluate(X_test_scaled, y_test, verbose=0)
print(f"✓ Test Accuracy: {test_accuracy*100:.2f}%")
print(f"✓ Test Loss: {test_loss:.4f}")

# Predictions
y_pred = model.predict(X_test_scaled)
y_pred_classes = np.argmax(y_pred, axis=1)

# Classification report
print("\n📈 Classification Report:")
print(classification_report(y_test, y_pred_classes, target_names=class_names))

# Confusion matrix
print("\n🎯 Confusion Matrix:")
cm = confusion_matrix(y_test, y_pred_classes)
print(cm)

# ROC AUC for multiclass
if num_classes == 2:
    roc_auc = roc_auc_score(y_test, y_pred[:, 1])
    print(f"\n✓ ROC AUC Score: {roc_auc:.4f}")
else:
    # One-vs-Rest ROC AUC
    y_test_binary = keras.utils.to_categorical(y_test, num_classes)
    roc_auc = roc_auc_score(y_test_binary, y_pred, average='macro', multi_class='ovr')
    print(f"\n✓ ROC AUC Score (macro): {roc_auc:.4f}")

# Save metrics
metrics = {
    'test_accuracy': float(test_accuracy),
    'test_loss': float(test_loss),
    'roc_auc_score': float(roc_auc),
    'confusion_matrix': cm.tolist(),
    'class_names': class_names,
    'num_features': len(FEATURES),
    'num_classes': num_classes,
    'training_samples': int(len(X_train)),
    'test_samples': int(len(X_test))
}

with open('public/models/model_metrics.json', 'w') as f:
    json.dump(metrics, f, indent=2)
print("✓ Saved model metrics")

# Save training history
history_dict = {
    'loss': [float(x) for x in history.history['loss']],
    'accuracy': [float(x) for x in history.history['accuracy']],
    'val_loss': [float(x) for x in history.history['val_loss']],
    'val_accuracy': [float(x) for x in history.history['val_accuracy']]
}

with open('public/models/training_history.json', 'w') as f:
    json.dump(history_dict, f, indent=2)
print("✓ Saved training history")

# Calculate feature importance (using permutation method approximation)
print("\n🔍 Calculating feature importance...")
baseline_score = test_accuracy
feature_importance = {}

for i, feature in enumerate(FEATURES):
    # Shuffle one feature at a time
    X_test_permuted = X_test_scaled.copy()
    np.random.shuffle(X_test_permuted[:, i])
    
    permuted_predictions = model.predict(X_test_permuted, verbose=0)
    permuted_classes = np.argmax(permuted_predictions, axis=1)
    permuted_accuracy = np.mean(permuted_classes == y_test)
    
    importance = baseline_score - permuted_accuracy
    feature_importance[feature] = float(importance)
    print(f"  {feature:20s}: {importance:+.4f}")

# Save feature importance
feature_importance_sorted = dict(sorted(feature_importance.items(), key=lambda x: x[1], reverse=True))
with open('public/models/feature_importance.json', 'w') as f:
    json.dump(feature_importance_sorted, f, indent=2)
print("✓ Saved feature importance")

# Save as HDF5 first (better compatibility)
print("\n💾 Saving model as HDF5...")
model.save('public/models/exoplanet_model.h5')
print("✓ Model saved as HDF5")

# Convert HDF5 to TensorFlow.js format
print("\n🔄 Converting to TensorFlow.js format...")
import subprocess
import shutil
import os

# Remove old model if exists
if os.path.exists('public/models/exoplanet_classifier'):
    shutil.rmtree('public/models/exoplanet_classifier')

# Convert using CLI tool (more reliable)
result = subprocess.run([
    'tensorflowjs_converter',
    '--input_format', 'keras',
    '--output_format', 'tfjs_layers_model',
    'public/models/exoplanet_model.h5',
    'public/models/exoplanet_classifier'
], capture_output=True, text=True)

if result.returncode == 0:
    print("✓ Model converted to TensorFlow.js")
else:
    print("⚠️ CLI conversion failed, trying Python API...")
    import tensorflowjs as tfjs
    tfjs.converters.save_keras_model(model, 'public/models/exoplanet_classifier')
    print("✓ Model saved via Python API")

# Fix model.json for TensorFlow.js compatibility
print("\n🔧 Fixing model.json for browser compatibility...")
subprocess.run(['python3', 'fix_model_json.py'], check=True)

# Generate visualizations
print("\n📊 Generating visualizations...")

# Training history plot
plt.figure(figsize=(12, 5))

plt.subplot(1, 2, 1)
plt.plot(history.history['accuracy'], label='Train Accuracy')
plt.plot(history.history['val_accuracy'], label='Val Accuracy')
plt.title('Model Accuracy')
plt.xlabel('Epoch')
plt.ylabel('Accuracy')
plt.legend()
plt.grid(True, alpha=0.3)

plt.subplot(1, 2, 2)
plt.plot(history.history['loss'], label='Train Loss')
plt.plot(history.history['val_loss'], label='Val Loss')
plt.title('Model Loss')
plt.xlabel('Epoch')
plt.ylabel('Loss')
plt.legend()
plt.grid(True, alpha=0.3)

plt.tight_layout()
plt.savefig('public/models/training_history.png', dpi=150, bbox_inches='tight')
print("✓ Saved training history plot")

# Confusion matrix heatmap
plt.figure(figsize=(8, 6))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
            xticklabels=class_names, yticklabels=class_names)
plt.title('Confusion Matrix')
plt.ylabel('True Label')
plt.xlabel('Predicted Label')
plt.tight_layout()
plt.savefig('public/models/confusion_matrix.png', dpi=150, bbox_inches='tight')
print("✓ Saved confusion matrix plot")

# Feature importance plot
plt.figure(figsize=(10, 8))
features_sorted = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)
features_names = [f[0] for f in features_sorted]
features_values = [f[1] for f in features_sorted]

plt.barh(features_names, features_values, color=['green' if v > 0 else 'red' for v in features_values])
plt.xlabel('Importance (Accuracy Drop)')
plt.title('Feature Importance')
plt.grid(True, alpha=0.3, axis='x')
plt.tight_layout()
plt.savefig('public/models/feature_importance.png', dpi=150, bbox_inches='tight')
print("✓ Saved feature importance plot")

print("\n" + "=" * 60)
print("✅ Training complete!")
print(f"📁 Model files saved to: public/models/")
print(f"🎯 Test Accuracy: {test_accuracy*100:.2f}%")
print(f"🎯 ROC AUC Score: {roc_auc:.4f}")
print("=" * 60)
