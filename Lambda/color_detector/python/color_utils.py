# File: color_detector_cloud/python/color_utils.py

import colorsys
from typing import Tuple, Dict, List, Any, Optional
from PIL import Image
import webcolors
from itertools import combinations


def get_exact_color_name(rgb_tuple: Tuple[int, int, int]) -> Optional[str]:
    try:
        name = webcolors.rgb_to_name(rgb_tuple, spec='css3')
    except ValueError:
        return None
    return name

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
    hex_code = webcolors.rgb_to_hex(rgb_tuple)
    return hex_code

def detect_color(image: Image.Image, x: int, y: int) -> Dict[str, Any]:
    width, height = image.size


    if x < 0 or x >= width or y < 0 or y >= height:
        raise Exception(f"Coordinate ({x}, {y}) is out of image bounds.")


    pixel = image.getpixel((x, y))


    if isinstance(pixel, int):
        r = g = b = pixel
    elif len(pixel) == 3:
        r, g, b = pixel
    elif len(pixel) == 4:
        r, g, b, _ = pixel

    rgb_tuple = (r, g, b)


    exact_name = get_exact_color_name(rgb_tuple)
    closest_name = get_closest_color_name(rgb_tuple)
    hex_code = rgb_to_hex(rgb_tuple)


    color_name = exact_name if exact_name else closest_name

    result = {
        "rgb": list(rgb_tuple),
        "hex": hex_code,
        "color_name": color_name
    }

    return result

def compare_colors_logic(color1: Dict[str, Any], color2: Dict[str, Any]) -> Dict[str, bool]:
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


    is_black = color1['hex'].lower() == "#000000" or color2['hex'].lower() == "#000000"
    is_white = color1['hex'].lower() == "#ffffff" or color2['hex'].lower() == "#ffffff"

    comparison = {
        'Complementary': is_complementary,
        'Triadic': is_triadic,
        'Analogous': is_analogous,
        'Monochromatic': is_monochromatic,
        'Black': is_black,
        'White': is_white
    }

    return comparison

def compare_multiple_colors_logic(colors: List[Dict[str, Any]]) -> Dict[str, Dict[str, bool]]:
    relationships = {}
    for (i, color1), (j, color2) in combinations(enumerate(colors), 2):
        pair_key = f"color{i+1}-color{j+1}"
        relationships[pair_key] = compare_colors_logic(color1, color2)
    return relationships
