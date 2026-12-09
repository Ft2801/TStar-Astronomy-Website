#!/usr/bin/env python3
"""
Convert images in the images/ directory to WebP format with transparency support
"""

import os
from pathlib import Path
from PIL import Image

# Supported image formats
SUPPORTED_FORMATS = {'.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.gif'}

def convert_to_webp(image_dir='images'):
    """Convert all images in the specified directory to WebP format"""
    
    image_path = Path(image_dir)
    
    if not image_path.exists():
        print(f"Error: Directory '{image_dir}' does not exist")
        return
    
    converted_count = 0
    
    for image_file in image_path.iterdir():
        if not image_file.is_file():
            continue
        
        # Check if file has a supported format
        if image_file.suffix.lower() not in SUPPORTED_FORMATS:
            continue
        
        # Skip if already a WebP
        if image_file.suffix.lower() == '.webp':
            continue
        
        try:
            webp_path = image_file.with_suffix('.webp')
            
            # Open and convert image
            print(f"Converting: {image_file.name} -> {webp_path.name}", end=' ... ')
            
            with Image.open(image_file) as img:
                # Save as WebP preserving transparency if present
                if img.mode in ('RGBA', 'LA', 'P'):
                    # Has transparency - save as RGBA WebP
                    img.save(webp_path, 'WEBP', quality=85, method=6)
                else:
                    # No transparency - convert to RGB for better compression
                    if img.mode != 'RGB':
                        img = img.convert('RGB')
                    img.save(webp_path, 'WEBP', quality=85, method=6)
                
            print("✓")
            converted_count += 1
            
        except Exception as e:
            print(f"✗ Error: {e}")
    
    print(f"\nConversion complete! {converted_count} images converted to WebP.")

if __name__ == '__main__':
    print("Starting WebP conversion...\n")
    convert_to_webp()
