# Color Detector API

## Overview

The Color Detector API is a serverless application that processes images either uploaded directly or referenced from S3. It offers three main endpoints:

- `/detect`: Detects the color(s) at one or more coordinates in an image.
- `/compare`: Compares detected colors from multiple coordinates and determines color relationships.
- `/history`: Retrieves a user's history of color detections and comparisons.

The API is built using AWS Lambda (Python) and Amazon API Gateway. The Lambda functions use Pillow for image processing, and a suite of utility functions defined in `color_utils.py` for color detection and comparisons.

## Prerequisites

- AWS account with appropriate IAM permissions
- Python 3.13
- AWS CDK installed and bootstrapped
- Required packages: `Pillow`, `webcolors`
- An existing S3 bucket (referenced using the `S3_BUCKET` environment variable)
- Postman

## Endpoints

### 1. POST `/detect`

Detects color information (RGB, HEX, name, palettes) at specified coordinates.

**URL**:  
`https://s7165uehng.execute-api.us-east-1.amazonaws.com/prod/detect`

**Request Format**:  
`multipart/form-data`

- `user_email`: Email address (required)
- `coordinates`: JSON object mapping image keys to arrays of coordinates  
  e.g. `{ "image-1": [{ "x": 100, "y": 150 }] }`
- `image-1`, `image-2`, etc.: Either a file upload or a string representing an S3 key

**Response Example**:

```json
{
  "action": "detect",
  "user_email": "example@example.com",
  "request_id": "...",
  "timestamp": "...",
  "results": {
    "images": [
      {
        "image_label": "image-1",
        "image_key": "shirts.jpg",
        "detections": [
          {
            "color-label": "image-1-color-1",
            "coordinate": { "x": 100, "y": 150 },
            "rgb": [123, 45, 67],
            "hex": "#7b2d43",
            "color_name": "dark red",
            "roygbiv": "Red",
            "triadic-palette": [...],
            "analogous-palette": [...],
            "complementary-palette": [...],
            "monochromatic-palette": [...]
          }
        ]
      }
    ]
  }
}
```

### 2. POST `/compare`

Compares detected colors across coordinates and optionally across multiple images.

**URL**:  
`https://s7165uehng.execute-api.us-east-1.amazonaws.com/prod/compare`

**Request Format**:  
Same as `/detect`

**Response Example**:

```json
{
  "action": "compare",
  "user_email": "example@example.com",
  "request_id": "...",
  "timestamp": "...",
  "results": {
    "images": [...],
    "comparisons": [
      {
        "pair": "image-1-color-1-image-2-color-1",
        "first_color": { ... },
        "second_color": { ... },
        "comparison": {
          "complementary": true,
          "triadic": false,
          "analogous": false,
          "monochromatic": false,
          "black": false,
          "white": false
        }
      }
    ]
  }
}
```

### 3. POST `/history`

Retrieves all color detection and comparison entries for a given user.

**URL**:  
`https://s7165uehng.execute-api.us-east-1.amazonaws.com/prod/history`

**Request Format**:  
`multipart/form-data`

- `user_email`: Email address

**Response Example**:

```json
{
  "action": "history",
  "user_email": "example@example.com",
  "request_id": "...",
  "timestamp": "...",
  "results": {
    "history": [
      {
        "user_email": "example@example.com",
        "color_id": "...",
        "request_id": "...",
        "timestamp": "...",
        "image_key": "shirts.jpg",
        ...
      }
    ]
  }
}
```

## Features

- Accepts mixed uploads (file + S3 key)
- Image validation and error handling
- Color naming (CSS3-based), HEX, RGB
- Color harmony classification: complementary, triadic, analogous, monochromatic
- ROYGBIV classification
- DynamoDB storage and history retrieval

## Testing

Postman collection: `Postman/test-5/Color Detector API Tests.postman_collection.json`  
Run the tests with a valid `user_email` and image files.

