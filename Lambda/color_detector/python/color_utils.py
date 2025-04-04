# File: color_detector/python/color_utils.py

import colorsys
from typing import Tuple, Dict, List, Any, Optional
from PIL import Image
import webcolors
from itertools import combinations
from collections import Counter

def get_exact_color_name(rgb_tuple: Tuple[int, int, int]) -> Optional[str]:
    try:
        return webcolors.rgb_to_name(rgb_tuple, spec='css3')
    except ValueError:
        return None

def get_closest_color_name(rgb_tuple: Tuple[int, int, int]) -> str:
    min_distance = float('inf')
    closest_name = None
    css3_names = webcolors.names(spec='css3')
    for name in css3_names:
        reference_rgb = webcolors.name_to_rgb(name, spec='css3')
        distance = sum((c1 - c2) ** 2 for c1, c2 in zip(rgb_tuple, reference_rgb))
        if distance < min_distance:
            min_distance = distance
            closest_name = name
    return closest_name

def rgb_to_hex(rgb_tuple: Tuple[int, int, int]) -> str:
    return webcolors.rgb_to_hex(rgb_tuple)

def get_closest_roygbiv_color(rgb_tuple: Tuple[int, int, int]) -> str:
    r, g, b = rgb_tuple
    # Define thresholds for leeway:
    # black_threshold: maximum value for each channel to be considered black
    # white_threshold: minimum value for each channel to be considered white
    # gray_tolerance: maximum difference between channels to be considered gray
    black_threshold = 30
    white_threshold = 225
    gray_tolerance = 15

    if r <= black_threshold and g <= black_threshold and b <= black_threshold:
        return "black"
    elif r >= white_threshold and g >= white_threshold and b >= white_threshold:
        return "white"
    elif max(r, g, b) - min(r, g, b) <= gray_tolerance:
        return "gray"
    roygbiv_colors = {
        "Red": (255, 0, 0),
        "Orange": (255, 165, 0),
        "Yellow": (255, 255, 0),
        "Green": (0, 128, 0),
        "Blue": (0, 0, 255),
        "Indigo": (75, 0, 130),
        "Violet": (238, 130, 238)
    }
    min_distance = float('inf')
    closest_color = None
    for color_name, ref_rgb in roygbiv_colors.items():
        distance = sum((c1 - c2) ** 2 for c1, c2 in zip(rgb_tuple, ref_rgb))
        if distance < min_distance:
            min_distance = distance
            closest_color = color_name
    return closest_color

def get_palette_color_info(rgb_tuple: Tuple[int, int, int]) -> Dict[str, Any]:
    exact_name = get_exact_color_name(rgb_tuple)
    closest_name = get_closest_color_name(rgb_tuple)
    color_name = exact_name if exact_name else closest_name
    roygbiv_color = get_closest_roygbiv_color(rgb_tuple)
    return {
        "color_name": color_name,
        "roygbiv": roygbiv_color,
        "rgb": list(rgb_tuple),
        "hex": rgb_to_hex(rgb_tuple)
    }

def get_adjusted_rgb(rgb_tuple: Tuple[int, int, int], hue_offset: float) -> Tuple[int, int, int]:
    r, g, b = rgb_tuple
    hsv = colorsys.rgb_to_hsv(r/255.0, g/255.0, b/255.0)
    new_h = (hsv[0] + hue_offset) % 1.0
    return tuple(round(c * 255) for c in colorsys.hsv_to_rgb(new_h, hsv[1], hsv[2]))

def get_adjusted_value(rgb_tuple: Tuple[int, int, int], delta_v: float) -> Tuple[int, int, int]:
    r, g, b = rgb_tuple
    hsv = colorsys.rgb_to_hsv(r/255.0, g/255.0, b/255.0)
    new_v = max(min(hsv[2] + delta_v, 1), 0)
    return tuple(round(c * 255) for c in colorsys.hsv_to_rgb(hsv[0], hsv[1], new_v))

def get_triadic_palette(rgb_tuple: Tuple[int, int, int]) -> List[Dict[str, Any]]:
    rgb1 = get_adjusted_rgb(rgb_tuple, 1/3)
    rgb2 = get_adjusted_rgb(rgb_tuple, 2/3)
    return [get_palette_color_info(rgb1), get_palette_color_info(rgb2)]

def get_analogous_palette(rgb_tuple: Tuple[int, int, int]) -> List[Dict[str, Any]]:
    r, g, b = rgb_tuple
    hsv = colorsys.rgb_to_hsv(r/255.0, g/255.0, b/255.0)
    h1 = (hsv[0] - 30/360.0) % 1.0
    h2 = (hsv[0] + 30/360.0) % 1.0
    rgb1 = tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h1, hsv[1], hsv[2]))
    rgb2 = tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h2, hsv[1], hsv[2]))
    info1 = get_palette_color_info(rgb1)
    info2 = get_palette_color_info(rgb2)
    return [info2, info1] if h1 > h2 else [info1, info2]

def get_complementary_palette(rgb_tuple: Tuple[int, int, int]) -> List[Dict[str, Any]]:
    rgb_comp = get_adjusted_rgb(rgb_tuple, 0.5)
    return [get_palette_color_info(rgb_comp)]

def get_monochromatic_palette(rgb_tuple: Tuple[int, int, int]) -> List[Dict[str, Any]]:
    rgb_darker = get_adjusted_value(rgb_tuple, -0.2)
    rgb_lighter = get_adjusted_value(rgb_tuple, 0.2)
    return [get_palette_color_info(rgb_darker), get_palette_color_info(rgb_tuple), get_palette_color_info(rgb_lighter)]

def detect_color(image: Image.Image, x: int, y: int) -> Dict[str, Any]:
    width, height = image.size
    if x < 0 or x >= width or y < 0 or y >= height:
        raise ValueError(f"Coordinate ({x}, {y}) is out of image bounds.")
    radius = 10
    pixels = []
    for i in range(max(0, x - radius), min(width, x + radius + 1)):
        for j in range(max(0, y - radius), min(height, y + radius + 1)):
            if (i - x) ** 2 + (j - y) ** 2 <= radius * radius:
                pixel = image.getpixel((i, j))
                if isinstance(pixel, int):
                    rgb_tuple = (pixel, pixel, pixel)
                elif isinstance(pixel, tuple):
                    rgb_tuple = pixel[:3]
                else:
                    rgb_tuple = (pixel, pixel, pixel)
                pixels.append(rgb_tuple)
    if not pixels:
        raise ValueError(f"No pixels found in the specified radius at coordinate ({x}, {y}).")
    dominant_color = Counter(pixels).most_common(1)[0][0]
    base_info = get_palette_color_info(dominant_color)
    palettes = {
        "triadic-palette": get_triadic_palette(dominant_color),
        "analogous-palette": get_analogous_palette(dominant_color),
        "complementary-palette": get_complementary_palette(dominant_color),
        "monochromatic-palette": get_monochromatic_palette(dominant_color)
    }
    base_info.update(palettes)
    return base_info

def compare_colors(color1: Dict[str, Any], color2: Dict[str, Any]) -> Dict[str, Any]:
    rgb1 = color1['rgb']
    rgb2 = color2['rgb']
    hsv1 = colorsys.rgb_to_hsv(rgb1[0]/255.0, rgb1[1]/255.0, rgb1[2]/255.0)
    hsv2 = colorsys.rgb_to_hsv(rgb2[0]/255.0, rgb2[1]/255.0, rgb2[2]/255.0)
    complementary_hue = (hsv1[0] + 0.5) % 1.0
    is_complementary = abs(complementary_hue - hsv2[0]) < 0.05
    triadic1 = (hsv1[0] + 1/3) % 1.0
    triadic2 = (hsv1[0] + 2/3) % 1.0
    is_triadic = abs(triadic1 - hsv2[0]) < 0.05 or abs(triadic2 - hsv2[0]) < 0.05
    is_analogous = abs(hsv1[0] - hsv2[0]) < (30/360.0) or abs(hsv1[0] - hsv2[0] + 1) < (30/360.0)
    is_monochromatic = abs(hsv1[0] - hsv2[0]) < 0.01
    comparison = {}
    if is_complementary:
        comparison['complementary'] = True
        comparison['complementary-palette'] = get_complementary_palette(tuple(rgb1))
    else:
        comparison['complementary'] = False
    if is_triadic:
        comparison['triadic'] = True
        comparison['triadic-palette'] = get_triadic_palette(tuple(rgb1))
    else:
        comparison['triadic'] = False
    if is_analogous:
        comparison['analogous'] = True
        comparison['analogous-palette'] = get_analogous_palette(tuple(rgb1))
    else:
        comparison['analogous'] = False
    if is_monochromatic:
        comparison['monochromatic'] = True
        comparison['monochromatic-palette'] = get_monochromatic_palette(tuple(rgb1))
    else:
        comparison['monochromatic'] = False
    comparison['black'] = color1['hex'].lower() == "#000000" or color2['hex'].lower() == "#000000"
    comparison['white'] = color1['hex'].lower() == "#ffffff" or color2['hex'].lower() == "#ffffff"
    return comparison

def compare_multiple_colors_logic(colors: List[Dict[str, Any]]) -> Dict[str, Dict[str, bool]]:
    relationships = {}
    for (i, color1), (j, color2) in combinations(enumerate(colors), 2):
        pair_key = f"color{i+1}-color{j+1}"
        relationships[pair_key] = compare_colors(color1, color2)
    return relationships
