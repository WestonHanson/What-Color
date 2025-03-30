## S3 IMAGE RETRIEVAL

When using S3 retrieval, the client sends a JSON payload containing a `user_email` (a string), an `s3_key` (a string referring to the image file stored in the S3 bucket under the "pictures" folder), and `coordinates` (an array of up to ten coordinate objects for detect colors, and up to five for compare colors, each with numeric x and y values). The output is a JSON object with a `statusCode` and a `body` containing the results.

### Example for detecting colors (POST to `/detect-colors`):

**Request:**

```json
{
  "user_email": "user@example.com",
  "s3_key": "sample.jpg",
  "coordinates": [
    {
      "x": 200,
      "y": 600
    },
    {
      "x": 400,
      "y": 600
    },
    {
      "x": 700,
      "y": 600
    }
  ]
}
```

**Response:**

```json
{
  "statusCode": 200,
  "body": [
    {
      "label": "Color-1",
      "coordinate": {
        "x": 200,
        "y": 600
      },
      "rgb": [
        28,
        35,
        63
      ],
      "hex": "#1c233f",
      "color_name": "midnightblue"
    },
    {
      "label": "Color-2",
      "coordinate": {
        "x": 400,
        "y": 600
      },
      "rgb": [
        223,
        236,
        253
      ],
      "hex": "#dfecfd",
      "color_name": "lavender"
    },
    {
      "label": "Color-3",
      "coordinate": {
        "x": 700,
        "y": 600
      },
      "rgb": [
        165,
        179,
        206
      ],
      "hex": "#a5b3ce",
      "color_name": "lightsteelblue"
    }
  ]
}
```

### Example for comparing colors (POST to `/compare-colors`):

**Request:**

```json
{
  "user_email": "user@example.com",
  "s3_key": "sample.jpg",
  "coordinates": [
    {
      "x": 200,
      "y": 600
    },
    {
      "x": 400,
      "y": 600
    },
    {
      "x": 700,
      "y": 600
    }
  ]
}
```

**Response:**

```json
{
  "statusCode": 200,
  "body": [
    {
      "detected_colors": [
        {
          "label": "Color-1",
          "coordinate": {
            "x": 200,
            "y": 600
          },
          "rgb": [
            28,
            35,
            63
          ],
          "hex": "#1c233f",
          "color_name": "midnightblue"
        },
        {
          "label": "Color-2",
          "coordinate": {
            "x": 400,
            "y": 600
          },
          "rgb": [
            223,
            236,
            253
          ],
          "hex": "#dfecfd",
          "color_name": "lavender"
        },
        {
          "label": "Color-3",
          "coordinate": {
            "x": 700,
            "y": 600
          },
          "rgb": [
            165,
            179,
            206
          ],
          "hex": "#a5b3ce",
          "color_name": "lightsteelblue"
        }
      ],
      "comparisons": {
        "color1-color2": {
          "Complementary": false,
          "Triadic": false,
          "Analogous": true,
          "Monochromatic": false,
          "Black": false,
          "White": false
        },
        "color1-color3": {
          "Complementary": false,
          "Triadic": false,
          "Analogous": true,
          "Monochromatic": false,
          "Black": false,
          "White": false
        },
        "color2-color3": {
          "Complementary": false,
          "Triadic": false,
          "Analogous": true,
          "Monochromatic": false,
          "Black": false,
          "White": false
        }
      }
    }
  ]
}
```

---

## IMAGE UPLOAD (MULTIPART/FORM-DATA)

When uploading an image, the client submits a multipart/form-data POST request with two parts. The `coordinates` field is a JSON string containing an array of up to ten coordinate objects for detect colors and up to five coordinate objects for compare colors (each with numeric x and y values), and the `image` field contains the binary data of the image (for example, the raw contents of `sample.jpg`). The response is the same as for S3 retrieval.

### Example for detecting colors (POST to `/detect-colors`):

**Request (multipart/form-data represented as JSON for clarity):**

```json
{
  "coordinates": [
    {
      "x": 10,
      "y": 20
    },
    {
      "x": 30,
      "y": 40
    },
    {
      "x": 50,
      "y": 60
    }
  ],
  "image": "binary contents of sample.jpg"
}
```

**Response:**

```json
{
  "statusCode": 200,
  "body": [
    {
      "label": "Color-1",
      "coordinate": {
        "x": 10,
        "y": 20
      },
      "rgb": [
        255,
        0,
        0
      ],
      "hex": "#ff0000",
      "color_name": "red"
    },
    {
      "label": "Color-2",
      "coordinate": {
        "x": 30,
        "y": 40
      },
      "rgb": [
        0,
        255,
        0
      ],
      "hex": "#00ff00",
      "color_name": "green"
    },
    {
      "label": "Color-3",
      "coordinate": {
        "x": 50,
        "y": 60
      },
      "rgb": [
        0,
        0,
        255
      ],
      "hex": "#0000ff",
      "color_name": "blue"
    }
  ]
}
```

### Example for comparing colors (POST to `/compare-colors`):

**Request (multipart/form-data represented as JSON for clarity):**

```json
{
  "coordinates": [
    {
      "x": 10,
      "y": 20
    },
    {
      "x": 30,
      "y": 40
    },
    {
      "x": 50,
      "y": 60
    }
  ],
  "image": "binary contents of sample.jpg"
}
```


**Response:**

```json
{
  "statusCode": 200,
  "body": [
    {
      "detected_colors": [
        {
          "label": "Color-1",
          "coordinate": {
            "x": 10,
            "y": 20
          },
          "rgb": [
            255,
            0,
            0
          ],
          "hex": "#ff0000",
          "color_name": "red"
        },
        {
          "label": "Color-2",
          "coordinate": {
            "x": 30,
            "y": 40
          },
          "rgb": [
            0,
            255,
            0
          ],
          "hex": "#00ff00",
          "color_name": "green"
        },
        {
          "label": "Color-3",
          "coordinate": {
            "x": 50,
            "y": 60
          },
          "rgb": [
            0,
            0,
            255
          ],
          "hex": "#0000ff",
          "color_name": "blue"
        }
      ],
      "comparisons": {
        "color1-color2": {
          "Complementary": false,
          "Triadic": true,
          "Analogous": false,
          "Monochromatic": false,
          "Black": false,
          "White": false
        },
        "color1-color3": {
          "Complementary": true,
          "Triadic": false,
          "Analogous": false,
          "Monochromatic": false,
          "Black": false,
          "White": false
        },
        "color2-color3": {
          "Complementary": false,
          "Triadic": false,
          "Analogous": true,
          "Monochromatic": false,
          "Black": false,
          "White": false
        }
      }
    }
  ]
}
```
