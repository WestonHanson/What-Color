# Color Processing API

This repository provides a backend for color detection and comparison using AWS services. The service exposes two endpoints via API Gateway that allow clients to analyze image colors and compare them based on various relationships such as complementary, triadic, analogous, monochromatic, black, and white.

---

## Overview

**AWS Resources:**

- **Lambda Function ("ColorProcessingFunction")**  
  - Deployed as a Python Lambda using AWS CDK and the `python_lambda.PythonFunction`.  
  - Uses the Python layer "ColorLayer" (from the directory `color_detector/python`) that bundles dependencies (Pillow and webcolors).  
  - Receives the bucket name via an environment variable `S3_BUCKET`.

- **API Gateway ("ColorProcessingAPI")**  
  - Defines two endpoints (`/detect-colors` and `/compare-colors`) integrated with the Lambda function.
  - Configured with binary media types (to accept JPEG, PNG, GIF, BMP, SVG, WEBP, and multipart/form-data) and open CORS settings.

---

## Endpoints

### 1. POST /detect-colors

#### Purpose

Detect the color at one or more specified coordinates in an image.

#### Input Details

Clients must provide:
- **Coordinates:** An array of coordinate objects. Each object must include numeric keys: `"x"` and `"y"`.
- **Image Data:**  
  - Either as a Base64-encoded string provided in the field `"image_data"` (via JSON payload).
  - Or by uploading an image file (via multipart/form-data).
  - Alternatively, a reference to an image in S3 can be provided using the field `"s3_key"` (via JSON payload).

The endpoint accepts two content types:
- `application/json`
- `multipart/form-data`

#### Input Formats and Examples

**A. JSON Request**

*Example 1 – Using Base64 Image Data:*
```http
POST /detect-colors HTTP/1.1
Content-Type: application/json

{
  "coordinates": [ { "x": 50, "y": 100 }, { "x": 200, "y": 150 } ],
  "image_data": "iVBORw0KGgoAAAANSUhEUgAA..."
}
```

*Example 2 – Using an S3 Key:*
```http
POST /detect-colors HTTP/1.1
Content-Type: application/json

{
  "coordinates": [ { "x": 50, "y": 100 } ],
  "s3_key": "uploads/my-uploaded-image.png"
}
```

**B. Multipart/form-data Request**

*Example – Uploading an Image File:*
```http
POST /detect-colors HTTP/1.1
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="coordinates"

[{"x": 25, "y": 75}]
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="image"; filename="photo.jpg"
Content-Type: image/jpeg

(binary image data here)
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

#### Response Details

On success, the endpoint returns HTTP status **200** with a JSON array where each element includes:
- `label`: String label such as "Color-1", "Color-2", etc.
- `coordinate`: The coordinate object provided.
- `rgb`: List of three integers representing the RGB color, e.g., `[255, 0, 0]`.
- `hex`: Hexadecimal color code, e.g., `"#ff0000"`.
- `color_name`: The exact (if found) or closest CSS3 color name.

*Example Response:*
```json
HTTP/1.1 200 OK
Content-Type: application/json

[
  {
    "label": "Color-1",
    "coordinate": {"x": 50, "y": 100},
    "rgb": [255, 0, 0],
    "hex": "#ff0000",
    "color_name": "red"
  },
  {
    "label": "Color-2",
    "coordinate": {"x": 200, "y": 150},
    "rgb": [0, 255, 0],
    "hex": "#00ff00",
    "color_name": "lime"
  }
]
```

#### Error Responses

If required fields are missing or errors occur during image processing, the API will respond with:
- **HTTP Status:** 400
- **Response Body:** A JSON formatted error string describing the issue.

---

### 2. POST /compare-colors

#### Purpose

Detect colors at specified coordinates and compare each color with the others using standard heuristics, including complementary, triadic, analogous, monochromatic, as well as black/white checks.

#### Input Details

The input requirements are identical to those for `/detect-colors`. Clients must provide:
- **Coordinates:** An array of objects containing `"x"` and `"y"` values.
- **Image Data:**  
  - Either a Base64-encoded string ("image_data") or uploaded as a file (multipart/form-data).
  - Alternatively, a reference `s3_key` for retrieving the image from the S3 bucket.

Supported content types:
- `application/json`
- `multipart/form-data`

#### Input Formats and Examples

**A. JSON Request**

*Example:*
```http
POST /compare-colors HTTP/1.1
Content-Type: application/json

{
  "coordinates": [ { "x": 30, "y": 40 }, { "x": 100, "y": 200 } ],
  "image_data": "iVBORw0KGgoAAAANSUhEUg..."
}
```

**B. Multipart/form-data Request**

*Example:*
Similar to the `/detect-colors` multipart example, include both the `"coordinates"` and the `"image"` fields.

#### Response Details

On success, the API responds with HTTP status **200** and a JSON object containing two keys:

- **detected_colors:** An array of objects for each coordinate with:
  - `label`: e.g., "Color-1"
  - `coordinate`: the input coordinate
  - `rgb`: RGB color values
  - `hex`: Hexadecimal code
  - `color_name`: Name of the color (exact or closest)

- **comparisons:** An object with keys representing pairs (formatted as `"colorX-colorY"`) and values containing boolean flags for:
  - `Complementary`
  - `Triadic`
  - `Analogous`
  - `Monochromatic`
  - `Black`
  - `White`

*Example Response:*
```json
HTTP/1.1 200 OK
Content-Type: application/json

{
  "detected_colors": [
    {
      "label": "Color-1",
      "coordinate": {"x": 30, "y": 40},
      "rgb": [0, 0, 255],
      "hex": "#0000ff",
      "color_name": "blue"
    },
    {
      "label": "Color-2",
      "coordinate": {"x": 100, "y": 200},
      "rgb": [255, 255, 0],
      "hex": "#ffff00",
      "color_name": "yellow"
    }
  ],
  "comparisons": {
    "color1-color2": {
      "Complementary": true,
      "Triadic": false,
      "Analogous": false,
      "Monochromatic": false,
      "Black": false,
      "White": false
    }
  }
}
```

#### Error Responses

Similar to `/detect-colors`, any missing fields or processing errors will generate:
- **HTTP Status:** 400
- **Response Body:** A JSON formatted error message.

---

## AWS Resources References for Development

- **S3 Bucket ("ImagesBucket"):**  
  - Created to store image uploads.
  - Public access enabled via bucket policy for GET, PUT, and LIST operations.
  
- **Lambda Function ("ColorProcessingFunction"):**  
  - Deployed using AWS CDK with the `python_lambda.PythonFunction`.
  - Uses the Python layer ("ColorLayer") for image processing and color utilities.
  - Has an environment variable `S3_BUCKET` set to the name of "ImagesBucket".
  
- **API Gateway ("ColorProcessingAPI"):**  
  - Hosts `/detect-colors` and `/compare-colors`.
  - Configured with binary media types to accept various image formats and multipart/form-data.
  - Includes CORS preflight settings to allow all origins and required methods (POST, OPTIONS).

---

## Deployment Outputs

After deployment using AWS CDK, the following CloudFormation outputs are available:
- **APIGatewayURL:** URL for accessing the API endpoints.
- **S3BucketName:** Name of the ImagesBucket.
- **ColorProcessingLambdaFunctionName:** The Lambda function’s name used in processing.

---

## Summary

The Color Processing API enables clients to send images (directly encoded or referenced via S3) alongside coordinates specifying pixel locations. Based on the endpoint used, the service will:

- Detect colors at those coordinates (`/detect-colors`)
- Compare multiple colors to determine relationships such as complementary, triadic, analogous, and more (`/compare-colors`)

Both endpoints perform input validation and return appropriate error messages should issues arise.
