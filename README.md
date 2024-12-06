# What-Color
Senior Software Engineering Project 2024-2025
test

To utilize the Color Detector Django API, from within the color_detector directory, run:
```
pip install -r requirements.txt
```

Start Django development server in separate terminal, run:
```
python manage.py runserver
```

Make a color detection request - provide an image to the API from disk, and then add a set of coordinates. Make a request to the API with the PowerShell command:
```
Invoke-RestMethod -Method Post `
-Uri http://localhost:8000/api/detect_color/ `
-ContentType 'application/json' `
-Body '{"image_path": "C:\\Users\\pauls\\Documents\\Seattle Pacific University\\Autumn 2024\\Software Engineering\\WhatColor\\images\\shirts.jpg", "coordinate": {"x": 900, "y": 330}}'
```

Make a color comparison request - Provide and image to the API from disk, and then add a set of coordinates. Make a request to the API with the PowerShell Command:
```
Invoke-RestMethod -Method Post `                                                                                                
>> -Uri http://localhost:8000/api/compare_color/ `
>> -ContentType 'application/json' `
>> -Body '{"image_path": "C:\\\\Users\\\\westo\\\\OneDrive\\\\Pictures\\\\Camera Roll\\\\shirts.jpg", "first_color_coordinates": {"x": "654", "y": "800"}, "second_color_coordinates": {"x": "654", "y": "800"}}'
```