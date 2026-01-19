
import os
import glob
import re

# Configurations
TARGET_DIR = "/Users/sasika/my_projects/sasikaa073.github.io/assets/img/skills_logos"
FILES = glob.glob(os.path.join(TARGET_DIR, "*.svg"))

# Colors
COLOR_LIGHT_MODE = "#000000" # Icon is black on light bg (Wait, user said "light", usually means "for light mode")
COLOR_DARK_MODE = "#ffffff"  # Icon is white on dark bg
COLOR_RED = "#BE2D2D"        # Hover red (Swiss Primary Light)

# Helper to check if color is "white-ish"
def is_white(hex_code):
    hex_code = hex_code.lstrip('#')
    if len(hex_code) == 3:
        hex_code = ''.join([c*2 for c in hex_code])
    try:
        r, g, b = tuple(int(hex_code[i:i+2], 16) for i in (0, 2, 4))
        return r > 240 and g > 240 and b > 240
    except:
        return False

def replace_colors(content, target_color):
    # Find all hex codes
    hexes = set(re.findall(r'#(?:[0-9a-fA-F]{3}){1,2}', content))
    
    new_content = content
    for h in hexes:
        if not is_white(h):
            # Replace colored part with target
            new_content = new_content.replace(h, target_color)
        else:
            # It's white.
            # If target is White (Dark Mode Icon), white-on-white is invisible.
            # So if target is White, we might need to make the White parts Transparent or Dark.
            if target_color.lower() == "#ffffff":
                # For Dark Mode (White Icon), usually we want the "Shape" -> White, "Content" -> Transparent
                # replacing 'fill="#fff"' with 'fill-opacity="0"' or 'fill="none"'?
                # Using a dark grey for now to simulate transparency/cutout
                new_content = new_content.replace(h, "#1e1e1e") 
            pass
            
            # If target is Red or Black, White contrasts well. Keep it.

    return new_content

for file_path in FILES:
    filename = os.path.basename(file_path)
    if any(x in filename for x in ['-light', '-dark', '-red']):
        continue
    
    name_base = os.path.splitext(filename)[0]
    
    with open(file_path, 'r') as f:
        original_content = f.read()

    # Generate RED (Red Icon)
    # Strategy: Non-white -> Red. White -> White.
    red_content = replace_colors(original_content, COLOR_RED)
    with open(os.path.join(TARGET_DIR, f"{name_base}-red.svg"), 'w') as f:
        f.write(red_content)
        
    # Generate LIGHT (For Light Theme -> Dark Icon)
    # Strategy: Non-white -> Black. White -> White.
    light_content = replace_colors(original_content, COLOR_LIGHT_MODE)
    with open(os.path.join(TARGET_DIR, f"{name_base}-light.svg"), 'w') as f:
        f.write(light_content)

    # Generate DARK (For Dark Theme -> Light Icon)
    # Strategy: Non-white -> White. White -> Dark Grey (Pseudo-transparent).
    dark_content = replace_colors(original_content, COLOR_DARK_MODE)
    with open(os.path.join(TARGET_DIR, f"{name_base}-dark.svg"), 'w') as f:
        f.write(dark_content)

print("Icons generated.")
