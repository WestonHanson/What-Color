from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .detectColor import detect_color
import colorsys
import json
import os
import subprocess
import re

@csrf_exempt
def compare_color(request):
    if request.method == 'POST':
        data = json.loads(request.body)

        first_color_coordinates = data.get("first_color_coordinates")
        second_color_coordinates = data.get("second_color_coordinates")

        if not first_color_coordinates:
            return JsonResponse({'error': 'First color not provided in request'}, status=400)
        
        if not second_color_coordinates:
            return JsonResponse({'error': 'Second color not provided in request'}, status=400)
        
        # Get coordinates from JSON
        x_first_coordinate = first_color_coordinates.get('x')
        y_first_coordinate = first_color_coordinates.get('y')

        x_second_coordinate = second_color_coordinates.get('x')
        y_second_coordinate = second_color_coordinates.get('y')

        # Get URL from JSON
        url = data.get("image_path")

        # Construct the command to invoke the REST method to send Django server a method on first color
        command = [
            "powershell", "-Command",
            f"Invoke-RestMethod -Method Post -Uri http://localhost:8000/api/detect_color/ -ContentType 'application/json' -Body '{{\"image_path\": \"{url}\", \"coordinate\": {{\"x\": {x_first_coordinate}, \"y\": {y_first_coordinate}}}}}'"
        ]
        try:
            # Execute the command to call detectColor.py on the first coordinate
            result = subprocess.run(command, capture_output=True, text=True)
            response = result.stdout

            # Find all hex codes from subprocess
            start_of_origional_hex = response.find("#")
            first_color_origional_hex = response[start_of_origional_hex : start_of_origional_hex+7]
            
            start_of_complementary_hex = response.find("#", start_of_origional_hex+1) # First pound symbol is at 147
            first_color_complemtary_hex = response[start_of_complementary_hex : start_of_complementary_hex+7]

            start_of_triadic_colors = response.find("#", start_of_complementary_hex+1)
            first_color_triadic_hex = response[start_of_triadic_colors : start_of_triadic_colors+7]

            start_of_triadic_second_color = response.find("#", start_of_triadic_colors+1)
            first_color_second_triadic_hex = response[start_of_triadic_second_color : start_of_triadic_second_color+7]

            start_of_analogous_first_color = response.find("#", start_of_triadic_second_color+1) # Pound symbol is at 202
            first_color_first_analogous_hex = response[start_of_analogous_first_color : start_of_analogous_first_color+7]

            start_of_analogous_second_color = response.find("#", start_of_analogous_first_color+1)
            first_color_second_analogous_hex = response[start_of_analogous_second_color : start_of_analogous_second_color+7]

        except subprocess.CalledProcessError as e:
            return JsonResponse({'error': 'Subprocess one error', 'details': str(e)}, status=500)
        

        # Construct  command to invoke the REST method to send Django server a method for second color
        command = [
            "powershell", "-Command",
            f"Invoke-RestMethod -Method Post -Uri http://localhost:8000/api/detect_color/ -ContentType 'application/json' -Body '{{\"image_path\": \"{url}\", \"coordinate\": {{\"x\": {x_second_coordinate}, \"y\": {y_second_coordinate}}}}}'"
        ]
        try:
            # Execute the command to call detectColor.py on the second coordinate
            result = subprocess.run(command, capture_output=True, text=True)
            response = result.stdout
            
            # Find hex code of origional color from subprocess
            start_of_origional_hex = response.find("#")
            second_color_origional_hex = response[start_of_origional_hex : start_of_origional_hex+7]

        except subprocess.CalledProcessError as e:
            return JsonResponse({'error': 'Subprocess two error', 'details': str(e)}, status=500)

        # RGB for first color origional hex
        first_color_origional_r = int(first_color_origional_hex[1:3], 16)
        first_color_origional_g = int(first_color_origional_hex[3:5], 16)
        first_color_origional_b = int(first_color_origional_hex[5:7], 16)

        # RGB for first color complementary hex
        first_color_complementary_r = int(first_color_complemtary_hex[1:3], 16)
        first_color_complementary_g = int(first_color_complemtary_hex[3:5], 16)
        first_color_complementary_b = int(first_color_complemtary_hex[5:7], 16)

        # RGB for second origional hex
        second_color_origional_r = int(second_color_origional_hex[1:3], 16)
        second_color_origional_g = int(second_color_origional_hex[3:5], 16)
        second_color_origional_b = int(second_color_origional_hex[5:7], 16)

        # RGB for first color first triadic hex
        first_color_first_triadic_r = int(first_color_triadic_hex[1:3], 16)
        first_color_first_triadic_g = int(first_color_triadic_hex[3:5], 16)
        first_color_first_triadic_b = int(first_color_triadic_hex[5:7], 16)

        # RGB for first color second triadic hex
        first_color_second_triadic_r = int(first_color_second_triadic_hex[1:3], 16)
        first_color_second_triadic_g = int(first_color_second_triadic_hex[3:5], 16)
        first_color_second_triadic_b = int(first_color_second_triadic_hex[5:7], 16)

        # RGB for first color first analogous hex
        first_color_first_analogous_r = int(first_color_first_analogous_hex[1:3], 16)
        first_color_first_analogous_g = int(first_color_first_analogous_hex[3:5], 16)
        first_color_first_analogous_b = int(first_color_first_analogous_hex[5:7], 16)

        # RGB for first color second analogous hex
        first_color_second_analogous_r = int(first_color_second_analogous_hex[1:3], 16)
        first_color_second_analogous_g = int(first_color_second_analogous_hex[3:5], 16)
        first_color_second_analogous_b = int(first_color_second_analogous_hex[5:7], 16)

        def within_range(r1, r2, g1, g2, b1, b2):

            distance = ((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2) ** 0.5
        
            # Normalize by the maximum possible distance (between black and white)
            max_distance = (255 ** 2 + 255 ** 2 + 255 ** 2) ** 0.5

            # Calculate the percentage difference
            percent_difference = (distance / max_distance) * 100

            # Check if the difference is within 5%
            return percent_difference <= 5

        # Calculate if colors are monochromatic
        h1, _, _ = colorsys.rgb_to_hls(first_color_origional_r, first_color_origional_g, first_color_origional_b)
        h2, _, _ = colorsys.rgb_to_hls(second_color_origional_r, second_color_origional_g, second_color_origional_b)
        
        # Check if colors are complementary 
        if within_range(first_color_complementary_r, second_color_origional_r, first_color_complementary_g, second_color_origional_g, first_color_complementary_b, second_color_origional_b):
            complementary_color_status = "true"
        else:
            complementary_color_status = "false"

        # Check if colors are triadic
        if within_range(first_color_first_triadic_r, second_color_origional_r, first_color_first_triadic_g, second_color_origional_g, first_color_first_triadic_b, second_color_origional_b) or within_range(first_color_second_triadic_r, second_color_origional_r, first_color_second_triadic_g, second_color_origional_g, first_color_second_triadic_b, second_color_origional_b):
            triadic_color_status = "true"
        else:
            triadic_color_status = "false"

        # Check if colors are analogous
        if within_range(first_color_first_analogous_r, second_color_origional_r, first_color_first_analogous_g, second_color_origional_g, first_color_first_analogous_b, second_color_origional_b) or within_range(first_color_second_analogous_r, second_color_origional_r, first_color_second_analogous_g, second_color_origional_g, first_color_second_analogous_b, second_color_origional_b):
            analogous_color_status = "true"
        else:
            analogous_color_status = "false"

        # Check if colors are in monochormatic error bar
        if abs(h1 - h2) <= 0.01:
            monochoromatic_color_status = "true"
        else:
            monochoromatic_color_status = "false"

        # Check if any origional colors are white
        if first_color_origional_hex == "#FFFFFF" or second_color_origional_hex == "#FFFFFF":
            black_color_status = "true"
        else:
            black_color_status = "false"

        # Check if any origional colors are black
        if first_color_origional_hex == "#000000" or second_color_origional_hex == "#000000":
            white_color_status = "true"
        else:
            white_color_status = "false"


        result = {
            'Complementary': complementary_color_status,
            'Triadic': triadic_color_status,
            'Analogous': analogous_color_status,
            'Monochromatic': monochoromatic_color_status,
            'Black': black_color_status,
            'White': white_color_status
        }

        return JsonResponse(result)








