#!/usr/bin/env python3
"""
NASA Exoplanet Model Hyperparameter Tuning
Uses Keras Tuner to optimize model architecture and training parameters
"""

import pandas as pd
import numpy as np
import json
import os
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.utils.class_weight import compute_class_weight
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import keras_tuner as kt

print("🔍 NASA Exoplanet Hyperparameter Tuning")
print("=" * 60)

config_path = 'config/hyperparameters.json'
with open(config_path, 'r') as f:
    config = json.load(f)

print(f"✓ Loaded configuration: {config['model_name']} v{config['version']}")
print(f"  Search method: {config['optimization']['search_method']}")
print(f"  Max trials: {config['optimization']['max_trials']}")

print("\n📊 Loading dataset...")
df = pd.read_csv('public/data/train_clean.csv', comment='#', low_memory=False)
print(f"✓ Loaded {len(df)} records")

FEATURES = [
    'pl_orbper', 'pl_orbsmax', 'pl_rade', 'pl_bmasse',
    'pl_orbeccen', 'pl_insol', 'pl_eqt', 'st_teff',
    'st_rad', 'st_mass', 'st_logg', 'st_met'
]

df['transit_depth'] = (df['pl_rade'] / (df['st_rad'] * 109.076)) ** 2
FEATURES.append('transit_depth')

valid_dispositions = ['CONFIRMED', 'CANDIDATE', 'FALSE POSITIVE']
df_filtered = df[df['disposition'].isin(valid_dispositions)].copy()
print(f"✓ Filtered to {len(df_filtered)} records")

print("\n🔧 Preprocessing...")
df_clean = df_filtered[FEATURES + ['disposition']].copy()

for feature in FEATURES:
    if df_clean[feature].isna().any():
        median_val = df_clean[feature].median()
        df_clean[feature].fillna(median_val, inplace=True)

df_clean = df_clean.dropna()

X = df_clean[FEATURES].values
y_raw = df_clean['disposition'].values

label_encoder = LabelEncoder()
y = label_encoder.fit_transform(y_raw)
class_names = label_encoder.classes_.tolist()
num_classes = len(class_names)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

class_weights_array = compute_class_weight(
    'balanced',
    classes=np.unique(y_train),
    y=y_train
)
class_weights = {i: weight for i, weight in enumerate(class_weights_array)}

print(f"✓ Training: {len(X_train)}, Test: {len(X_test)}")
print(f"✓ Class weights: {class_weights}")


def build_model(hp):
    """Build model with hyperparameter tuning"""
    model = keras.Sequential()
    
    num_layers = hp.Int('num_layers', min_value=3, max_value=6, step=1)
    
    for i in range(num_layers):
        if i == 0:
            model.add(layers.Dense(
                units=hp.Int(f'units_layer_{i}', min_value=64, max_value=512, step=64),
                activation='relu',
                input_shape=(len(FEATURES),),
                kernel_regularizer=keras.regularizers.l2(
                    hp.Float('l2_reg', min_value=0.0, max_value=0.01, sampling='log', default=0.001)
                )
            ))
        else:
            model.add(layers.Dense(
                units=hp.Int(f'units_layer_{i}', min_value=32, max_value=256, step=32),
                activation='relu',
                kernel_regularizer=keras.regularizers.l2(hp.get('l2_reg'))
            ))
        
        if hp.Boolean(f'batch_norm_{i}'):
            model.add(layers.BatchNormalization())
        
        model.add(layers.Dropout(
            rate=hp.Float(f'dropout_{i}', min_value=0.2, max_value=0.5, step=0.1)
        ))
    
    model.add(layers.Dense(num_classes, activation='softmax'))
    
    learning_rate = hp.Float(
        'learning_rate',
        min_value=1e-4,
        max_value=1e-2,
        sampling='log'
    )
    
    optimizer_name = hp.Choice('optimizer', values=['adam', 'adamw', 'rmsprop'])
    
    if optimizer_name == 'adam':
        optimizer = keras.optimizers.Adam(learning_rate=learning_rate)
    elif optimizer_name == 'adamw':
        optimizer = keras.optimizers.AdamW(
            learning_rate=learning_rate,
            weight_decay=hp.Float('weight_decay', min_value=0.0, max_value=0.01, sampling='log', default=0.001)
        )
    else:
        optimizer = keras.optimizers.RMSprop(learning_rate=learning_rate)
    
    model.compile(
        optimizer=optimizer,
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    
    return model


print("\n🎯 Initializing tuner...")
search_method = config['optimization']['search_method']

if search_method == 'bayesian':
    tuner = kt.BayesianOptimization(
        build_model,
        objective='val_accuracy',
        max_trials=config['optimization']['max_trials'],
        executions_per_trial=config['optimization']['executions_per_trial'],
        directory='tuning_results',
        project_name=config['model_name'],
        overwrite=True
    )
elif search_method == 'hyperband':
    tuner = kt.Hyperband(
        build_model,
        objective='val_accuracy',
        max_epochs=config['training']['epochs']['max'],
        factor=3,
        directory='tuning_results',
        project_name=config['model_name'],
        overwrite=True
    )
else:
    tuner = kt.RandomSearch(
        build_model,
        objective='val_accuracy',
        max_trials=config['optimization']['max_trials'],
        executions_per_trial=config['optimization']['executions_per_trial'],
        directory='tuning_results',
        project_name=config['model_name'],
        overwrite=True
    )

print(tuner.search_space_summary())

print("\n🚀 Starting hyperparameter search...")
print("   This may take a while depending on max_trials...")

early_stopping = keras.callbacks.EarlyStopping(
    monitor='val_loss',
    patience=15,
    restore_best_weights=True
)

tuner.search(
    X_train_scaled, y_train,
    validation_split=config['training']['validation_split'],
    epochs=config['training']['epochs']['default'],
    batch_size=32,
    class_weight=class_weights,
    callbacks=[early_stopping],
    verbose=1
)

print("\n✅ Search complete!")
print("\n🏆 Best hyperparameters:")
best_hps = tuner.get_best_hyperparameters(num_trials=1)[0]

best_params = {
    'num_layers': best_hps.get('num_layers'),
    'optimizer': best_hps.get('optimizer'),
    'learning_rate': best_hps.get('learning_rate'),
    'l2_regularization': best_hps.get('l2_reg'),
    'layers': []
}

for i in range(best_hps.get('num_layers')):
    layer_config = {
        'units': best_hps.get(f'units_layer_{i}'),
        'dropout': best_hps.get(f'dropout_{i}'),
        'batch_norm': best_hps.get(f'batch_norm_{i}')
    }
    best_params['layers'].append(layer_config)
    print(f"  Layer {i+1}: {layer_config['units']} units, "
          f"dropout={layer_config['dropout']:.2f}, "
          f"batch_norm={layer_config['batch_norm']}")

print(f"  Optimizer: {best_params['optimizer']}")
print(f"  Learning rate: {best_params['learning_rate']:.6f}")
print(f"  L2 regularization: {best_params['l2_regularization']:.6f}")

if best_params['optimizer'] == 'adamw':
    best_params['weight_decay'] = best_hps.get('weight_decay')
    print(f"  Weight decay: {best_params['weight_decay']:.6f}")

os.makedirs('public/models/tuning', exist_ok=True)
with open('public/models/tuning/best_hyperparameters.json', 'w') as f:
    json.dump(best_params, f, indent=2)
print("\n✓ Saved best hyperparameters to public/models/tuning/best_hyperparameters.json")

print("\n🧠 Building and training best model...")
best_model = tuner.hypermodel.build(best_hps)

best_batch_size = 32
best_epochs = 150

history = best_model.fit(
    X_train_scaled, y_train,
    validation_split=0.2,
    epochs=best_epochs,
    batch_size=best_batch_size,
    class_weight=class_weights,
    callbacks=[
        keras.callbacks.EarlyStopping(
            monitor='val_loss',
            patience=20,
            restore_best_weights=True
        ),
        keras.callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=7,
            min_lr=1e-6
        )
    ],
    verbose=1
)

print("\n📊 Evaluating tuned model...")
test_loss, test_accuracy = best_model.evaluate(X_test_scaled, y_test, verbose=0)
print(f"✓ Test Accuracy: {test_accuracy*100:.2f}%")
print(f"✓ Test Loss: {test_loss:.4f}")

y_pred = best_model.predict(X_test_scaled)
y_pred_classes = np.argmax(y_pred, axis=1)

from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score

print("\n📈 Classification Report:")
print(classification_report(y_test, y_pred_classes, target_names=class_names))

cm = confusion_matrix(y_test, y_pred_classes)
print("\n🎯 Confusion Matrix:")
print(cm)

y_test_binary = keras.utils.to_categorical(y_test, num_classes)
roc_auc = roc_auc_score(y_test_binary, y_pred, average='macro', multi_class='ovr')
print(f"\n✓ ROC AUC Score: {roc_auc:.4f}")

print("\n💾 Saving tuned model...")
best_model.save('public/models/exoplanet_model_tuned.h5')
print("✓ Saved as exoplanet_model_tuned.h5")

tuning_results = {
    'best_hyperparameters': best_params,
    'performance': {
        'test_accuracy': float(test_accuracy),
        'test_loss': float(test_loss),
        'roc_auc_score': float(roc_auc)
    },
    'confusion_matrix': cm.tolist(),
    'class_names': class_names,
    'search_trials': config['optimization']['max_trials'],
    'search_method': search_method
}

with open('public/models/tuning/tuning_results.json', 'w') as f:
    json.dump(tuning_results, f, indent=2)
print("✓ Saved tuning results")

print("\n" + "=" * 60)
print("✅ Hyperparameter tuning complete!")
print(f"📁 Results saved to: public/models/tuning/")
print(f"🎯 Tuned Accuracy: {test_accuracy*100:.2f}%")
print(f"🎯 ROC AUC: {roc_auc:.4f}")
print("=" * 60)
