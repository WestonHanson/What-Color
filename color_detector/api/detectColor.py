# api/detectColor.py
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from PIL import Image
import colorsys
import json
import os

@csrf_exempt
def detect_color(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            image_path = data.get('image_path', 'image.jpg')  # Default to 'image.jpg' if not provided
            coordinate = data.get('coordinate')
            if not coordinate:
                return JsonResponse({'error': 'Coordinate not provided in request'}, status=400)

            x = coordinate.get('x')
            y = coordinate.get('y')
            if x is None or y is None:
                return JsonResponse({'error': 'Coordinate does not contain x and y'}, status=400)

            if not os.path.isfile(image_path):
                return JsonResponse({'error': f'Image file {image_path} not found'}, status=400)

            # Read image
            try:
                image = Image.open(image_path)
            except Exception as e:
                return JsonResponse({'error': f'Failed to open image: {str(e)}'}, status=500)

            # Get image dimensions
            width, height = image.size
            if x < 0 or x >= width or y < 0 or y >= height:
                return JsonResponse({'error': 'Coordinate is out of image bounds'}, status=400)

            # Get pixel color
            pixel = image.getpixel((x, y))

            # Handle different pixel formats
            if isinstance(pixel, int):
                # Grayscale image
                r = g = b = pixel
            elif len(pixel) == 3:
                r, g, b = pixel
            elif len(pixel) == 4:
                r, g, b, a = pixel
            else:
                return JsonResponse({'error': 'Unsupported pixel format'}, status=500)
            
            # Normalize rgb to [0, 1]
            r_norm = r / 255.0
            g_norm = g / 255.0
            b_norm = b / 255.0

            # Convert to HSV
            h, s, v = colorsys.rgb_to_hsv(r_norm, g_norm, b_norm)

            # Shift hue by 180 degrees and wrap
            complement_hue = (h + 0.5) % 1.0

            # Convert back to RGB
            comp_r, comp_g, comp_b = colorsys.hsv_to_rgb(complement_hue, s, v)

            # Denormalize back to 0-255 scale
            comp_r, comp_g, comp_b  = (int(comp_r * 255)), (int(comp_g * 255)), (int(comp_b * 255))

            # Convert RGB to HSV
            h, s, v = colorsys.rgb_to_hsv(r_norm, g_norm, b_norm)

            # Compute tertiary colors (rotate hue by +/-120 degrees)
            # Hue ranges from 0 to 1, so 120 degrees is 1/3
            tertiary_hues = [(h + 1/3) % 1, (h + 2/3) % 1]  # Rotations by 120 and 240 degrees

            tertiary_colors = []
            for th in tertiary_hues:
                r_ter, g_ter, b_ter = colorsys.hsv_to_rgb(th, s, v)
                r_ter = int(round(r_ter * 255))
                g_ter = int(round(g_ter * 255))
                b_ter = int(round(b_ter * 255))
                tertiary_colors.append('#{:02X}{:02X}{:02X}'.format(r_ter, g_ter, b_ter))

            # Computer analogous colors
            h, l, s = colorsys.rgb_to_hls(r_norm, g_norm, b_norm)
            h = h * 360

            h1 = (h + 30) % 360  # +30 degrees
            h2 = (h - 30 + 360) % 360  # -30 degrees

            # Find rgb from hsl
            def hsl_to_rgb(h, s, l):
                h = h / 360
                r, g, b = colorsys.hls_to_rgb(h, l, s)  # Note: colorsys uses HLS
                return int(round(r * 255)), int(round(g * 255)), int(round(b * 255))
            
            # Convert back to RGB
            analogous_one_r, analogous_one_g, analogous_one_b = hsl_to_rgb(h1, s, l)
            analogous_two_r, analogous_two_g, analogous_two_b = hsl_to_rgb(h2, s, l)

            analogous_colors = []
            analogous_colors.append('#{:02X}{:02X}{:02X}'.format(analogous_one_r, analogous_one_g, analogous_one_b))
            analogous_colors.append('#{:02X}{:02X}{:02X}'.format(analogous_two_r, analogous_two_g, analogous_two_b))

            print(analogous_colors)

            # Convert colors to hex
            original_hex = '#{:02X}{:02X}{:02X}'.format(r, g, b)
            comp_hex = '#{:02X}{:02X}{:02X}'.format(comp_r, comp_g, comp_b)

            result = {
                'original_color': original_hex,
                'complementary_color': comp_hex,
                'tertiary_colors': tertiary_colors,
                'analogous_colors': analogous_colors
            }
            return JsonResponse(result)
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON input'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    else:
        return JsonResponse({'error': 'Invalid HTTP method. Use POST.'}, status=405)
