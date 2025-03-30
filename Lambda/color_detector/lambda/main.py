import json
import base64
import io
import os
import cgi
from typing import Any, Dict

import boto3
from PIL import Image
from color_utils import compare_multiple_colors_logic, detect_color

def parse_multipart(event: Dict[str, Any]) -> Dict[str, Any]:
    """
    Parse a multipart/form-data payload.
    Expected form fields:
      - coordinates: JSON string (e.g. '[{"x": 10, "y":20}, …]')
      - image: the file upload (binary)
    Returns a dictionary with keys:
       image_data (base64 string) and coordinates
    """
    headers = event.get("headers", {})
    # Some clients (like Postman) may send lower-case or mixed-case header keys:
    content_type = headers.get("Content-Type") or headers.get("content-type", "")
    body = event.get("body", "")
    # Decode the payload if necessary
    if event.get("isBase64Encoded", False):
        body_bytes = base64.b64decode(body)
    else:
        body_bytes = body.encode("utf-8")
    
    # Build an environment dict required by cgi.FieldStorage
    env = {
        "REQUEST_METHOD": "POST",
        "CONTENT_TYPE": content_type,
        "CONTENT_LENGTH": str(len(body_bytes))
    }
    # Use BytesIO for the fp parameter
    fp = io.BytesIO(body_bytes)
    fs = cgi.FieldStorage(fp=fp, environ=env, keep_blank_values=True)
    
    # Get the coordinates field (as a JSON string) and convert to object
    coords_raw = fs.getvalue("coordinates")
    if not coords_raw:
        raise Exception("Missing 'coordinates' field in multipart form data.")
    try:
        coordinates = json.loads(coords_raw)
    except Exception as e:
        raise Exception(f"Unable to parse coordinates JSON: {str(e)}")
    
    # Get the binary image file. The key must be named "image"
    if "image" not in fs:
        raise Exception("Missing 'image' form field for file upload.")
    image_file = fs["image"]
    image_content = image_file.file.read()
    
    # To reuse the downstream functions (which expect a base64 string)
    image_data_b64 = base64.b64encode(image_content).decode("utf-8")
    return {
        "image_data": image_data_b64,
        "coordinates": coordinates
    }

def load_image_from_s3(s3_key: str) -> bytes:
    """
    Load image content (as bytes) from the S3 bucket whose name is in the S3_BUCKET
    environment variable.
    """
    s3_bucket = os.environ.get("S3_BUCKET")
    if not s3_bucket:
        raise Exception("S3_BUCKET environment variable is not set.")
    client = boto3.client('s3')
    obj = client.get_object(Bucket=s3_bucket, Key=s3_key)
    return obj['Body'].read()

def get_payload(event: Dict[str, Any]) -> Dict[str, Any]:
    """
    Determine the incoming payload:
      - If the content-type is multipart/form-data, parse it.
      - Otherwise, assume a JSON payload.
         - If it includes 's3_key', load the image from S3.
           The S3 key will be reformatted to include the 'pictures' folder under the user email directory.
         - Otherwise, assume the image is provided as 'image_data'.
    Returns a dictionary with (at least) keys 'coordinates' and 'image_data' (a base64 string).
    """
    headers = event.get("headers", {})
    content_type = (headers.get("Content-Type") or headers.get("content-type", "")).lower()
    
    if "multipart/form-data" in content_type:
        return parse_multipart(event)
    
    # Else assume a JSON payload
    try:
        body = json.loads(event.get("body", "{}"))
    except Exception as e:
        raise Exception(f"Unable to parse JSON body: {str(e)}")
    
    # If an s3_key is provided then fetch the image from S3
    if "s3_key" in body:
        if "user_email" not in body:
            raise Exception("Missing 'user_email' field in payload for S3 image retrieval.")
        user_email = body["user_email"]
        image_key = body["s3_key"]
        # Construct the full S3 key with the 'pictures' folder included.
        full_s3_key = f"{user_email}/pictures/{image_key}"
        try:
            image_content = load_image_from_s3(full_s3_key)
        except Exception as e:
            raise Exception(f"Error loading image from S3: {str(e)}")
        # Repackage the image as a base64-encoded string for the existing functions.
        body["image_data"] = base64.b64encode(image_content).decode("utf-8")
    if "image_data" not in body:
        raise Exception("Neither 's3_key' nor 'image_data' field was provided.")
    if "coordinates" not in body:
        raise Exception("The payload is missing the 'coordinates' field.")
    return body

def color_methods(event: Dict[str, Any], _context: Any) -> Dict[str, Any]:
    """
    Main handler that uses the extracted payload. Dispatches based on the resource
    and HTTP method.
    """
    # The payload extraction supports multipart, JSON, and S3 references.
    try:
        payload = get_payload(event)
    except Exception as e:
        return {
            "statusCode": 400,
            "body": json.dumps(f"Error processing payload: {str(e)}")
        }
    
    resource = event.get("resource", "")
    http_method = event.get("httpMethod", "")
    
    if resource.endswith("/detect-colors") and http_method == "POST":
        return choose_detect_colors(payload)
    elif resource.endswith("/compare-colors") and http_method == "POST":
        return choose_compare_colors(payload)

    return {
        "statusCode": 400,
        "body": json.dumps("Unsupported resource or method.")
    }

def choose_detect_colors(body: Dict[str, Any]) -> Dict[str, Any]:
    image_data = body.get("image_data")
    coordinates = body.get("coordinates")
    if not image_data or not coordinates:
        return {
            "statusCode": 400,
            "body": json.dumps("Both image_data (or s3_key) and coordinates are required.")
        }
    try:
        # Decode the base64 image data (regardless of whether it came from an upload, S3, or JSON input)
        image_content = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_content))
    except Exception as e:
        return {
            "statusCode": 400,
            "body": json.dumps(f"Error decoding image: {str(e)}")
        }
    detection_results = []
    for i, coord in enumerate(coordinates):
        try:
            detection = detect_color(image, coord["x"], coord["y"])
        except Exception as e:
            detection = {"error": str(e)}
        detection_results.append({
            "label": f"Color-{i+1}",
            "coordinate": coord,
            **detection
        })
    return {
        "statusCode": 200,
        "body": json.dumps(detection_results)
    }

def choose_compare_colors(body: Dict[str, Any]) -> Dict[str, Any]:
    image_data = body.get("image_data")
    coordinates = body.get("coordinates")
    if not image_data or not coordinates:
        return {
            "statusCode": 400,
            "body": json.dumps("Both image_data (or s3_key) and coordinates are required.")
        }
    try:
        image_content = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_content))
    except Exception as e:
        return {
            "statusCode": 400,
            "body": json.dumps(f"Error decoding image: {str(e)}")
        }
    detected_colors = []
    for i, coord in enumerate(coordinates):
        try:
            color = detect_color(image, coord["x"], coord["y"])
        except Exception as e:
            color = {"error": str(e)}
        detected_colors.append({
            "label": f"Color-{i+1}",
            "coordinate": coord,
            **color
        })
    comparison_results = compare_multiple_colors_logic(detected_colors)
    result = {
         "detected_colors": detected_colors,
         "comparisons": comparison_results
    }
    return {
        "statusCode": 200,
        "body": json.dumps(result)
    }
