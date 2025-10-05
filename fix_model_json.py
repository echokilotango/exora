#!/usr/bin/env python3
"""
Fix TensorFlow.js model.json for Keras 3 compatibility issues
"""
import json

print("🔧 Fixing model.json for TensorFlow.js compatibility...")

# Read the model
with open('public/models/exoplanet_classifier/model.json', 'r') as f:
    model = json.load(f)

# Get the layers
layers = model['modelTopology']['model_config']['config']['layers']

# Fix 1: Remove InputLayer if present
if layers[0]['class_name'] == 'InputLayer':
    layers.pop(0)
    print("  ✓ Removed incompatible InputLayer")

# Fix 2: Add batch_input_shape to first Dense layer
if layers[0]['class_name'] == 'Dense':
    if 'batch_input_shape' not in layers[0]['config']:
        layers[0]['config']['batch_input_shape'] = [None, 13]
        print("  ✓ Added batch_input_shape to first Dense layer")

# Fix 3: Remove 'sequential/' prefix from weight names (Keras 3 issue)
weights = model['weightsManifest'][0]['weights']
fixed_count = 0
for weight in weights:
    if weight['name'].startswith('sequential/'):
        weight['name'] = weight['name'].replace('sequential/', '')
        fixed_count += 1

if fixed_count > 0:
    print(f"  ✓ Fixed {fixed_count} weight names (removed 'sequential/' prefix)")

# Fix 4: Convert dtype objects to strings (Keras 3 -> TF.js compatibility)
def fix_dtype(config):
    if isinstance(config, dict):
        if 'dtype' in config and isinstance(config['dtype'], dict):
            if 'config' in config['dtype'] and 'name' in config['dtype']['config']:
                config['dtype'] = config['dtype']['config']['name']
        for key, value in config.items():
            if isinstance(value, dict):
                fix_dtype(value)
            elif isinstance(value, list):
                for item in value:
                    if isinstance(item, dict):
                        fix_dtype(item)

fix_dtype(model['modelTopology'])
print("  ✓ Fixed dtype fields (object -> string)")

# Save back
with open('public/models/exoplanet_classifier/model.json', 'w') as f:
    json.dump(model, f)

print("✅ Model JSON fixed and ready for TensorFlow.js!")
