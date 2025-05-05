
# File: color_detector/lambda/main.py

import json
import base64
import io
import os
import re
import logging
import uuid
import datetime
from typing import Any, Dict, Tuple, Optional, List
from decimal import Decimal
import boto3
from boto3.dynamodb.conditions import Key
from PIL import Image, UnidentifiedImageError
from itertools import combinations
from email import policy
from email.parser import BytesParser
from color_utils import detect_color, compare_colors
from botocore.exceptions import ClientError
import functools

logger = logging.getLogger()
logger.setLevel(logging.DEBUG)

# Precompile a regex to detect base64 strings (typical image binary)
BASE64_REGEX = re.compile(r'^[A-Za-z0-9+/=]+\Z')

def log_entry_exit(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        def mask_images(data):
            if isinstance(data, dict):
                masked = {}
                for k, v in data.items():
                    if k == "images":
                        masked[k] = "[IMAGE DATA OMITTED]"
                    elif k == "body":
                        masked[k] = "[BODY DATA OMITTED]"
                    else:
                        masked[k] = mask_images(v)
                return masked
            elif isinstance(data, list):
                return [mask_images(item) for item in data]
            elif isinstance(data, tuple):
                return tuple(mask_images(item) for item in data)
            elif isinstance(data, str):
                # If the string is long and looks like base64 data, mask it.
                if len(data) > 200 and BASE64_REGEX.fullmatch(data.strip()):
                    return "[BASE64 DATA OMITTED]"
                return data
            else:
                return data

        masked_args = mask_images(args)
        masked_kwargs = mask_images(kwargs)
        logger.debug(f"Entering {func.__name__} with args: {masked_args} kwargs: {masked_kwargs}")
        try:
            result = func(*args, **kwargs)
            masked_result = mask_images(result)
            logger.debug(f"Exiting {func.__name__} with result: {masked_result}")
            return result
        except Exception as e:
            logger.exception(f"Exception in {func.__name__}: {e}")
            raise
    return wrapper

dynamodb = boto3.resource("dynamodb")

@log_entry_exit
def decimal_default(obj):
    if isinstance(obj, Decimal):
        return int(obj)
    raise TypeError(f"Object of type {obj.__class__.__name__} is not JSON serializable")

@log_entry_exit
def get_colors_table():
    table_name = os.environ.get("COLORS_TABLE")
    if not table_name:
        logger.error("COLORS_TABLE environment variable not set.")
        raise ValueError("COLORS_TABLE environment variable is not set.")
    return dynamodb.Table(table_name)

@log_entry_exit
def parse_multipart(event: Dict[str, Any]) -> Dict[str, Any]:
    headers = event.get("headers", {})
    content_type = headers.get("Content-Type") or headers.get("content-type", "")
    body = event.get("body", "")
    if event.get("isBase64Encoded", False):
        body_bytes = base64.b64decode(body)
    else:
        body_bytes = body.encode("utf-8")
    raw_message = b"Content-Type: " + content_type.encode("utf-8") + b"\r\nMIME-Version: 1.0\r\n\r\n" + body_bytes
    message = BytesParser(policy=policy.HTTP).parsebytes(raw_message)
    result = {}
    images = {}
    result["image_keys"] = {}
    result["is_file"] = {}
    for part in message.iter_parts():
        name = part.get_param("name", header="content-disposition")
        if not name:
            continue
        content = part.get_payload(decode=True)
        if name == "coordinates":
            try:
                coordinates = json.loads(content.decode("utf-8"))
            except ValueError as e:
                logger.debug(f"Coordinates JSON parse error: {e}; attempting fix.")
                fixed = re.sub(r"},\s*\[", "}, {", content.decode("utf-8"))
                coordinates = json.loads(fixed)
            result["coordinates"] = coordinates
        elif name.lower().startswith("image"):
            filename = part.get_filename()
            if filename:
                logger.debug(f"Found filename: {filename}")
                sanitized_filename = os.path.basename(filename)
                result["image_keys"][name] = sanitized_filename
                result["is_file"][name] = True
                if content is not None and content.strip():
                    images[name] = base64.b64encode(content).decode("utf-8")
                else:
                    images[name] = ""
                    result["image_keys"][name] = "unknown file path"
            else:
                if part.get_content_type().startswith("text/"):
                    key_text = content.decode("utf-8", errors="ignore").strip() if content is not None else ""
                    images[name] = key_text
                    result["image_keys"][name] = key_text
                    result["is_file"][name] = False
                else:
                    logger.debug(f"Missing file path for file upload in field {name}.")
                    result["image_keys"][name] = "Missing file path"
                    result["is_file"][name] = True
                    images[name] = ""
        else:
            result[name] = content.decode("utf-8", errors="ignore").strip()
    result["images"] = images
    result["multi"] = True
    logger.debug("Parsed multipart payload successfully.")
    return result

@log_entry_exit
def load_image_from_s3(s3_key: str) -> bytes:
    s3_bucket = os.environ.get("S3_BUCKET")
    if not s3_bucket:
        raise ValueError("S3_BUCKET environment variable is not set.")
    if not s3_key:
        raise ValueError("S3 key is empty, cannot retrieve image.")
    client = boto3.client("s3")
    try:
        obj = client.get_object(Bucket=s3_bucket, Key=s3_key)
        return obj["Body"].read()
    except ClientError as e:
        error_msg = e.response.get('Error', {}).get('Message', str(e))
        logger.error(f"Error retrieving object from S3 bucket '{s3_bucket}' with key '{s3_key}': {error_msg}")
        raise RuntimeError(f"Error loading image from S3: {error_msg}")
    except KeyError as e:
        logger.error(f"Key error in S3 response: {e}")
        raise RuntimeError("Error loading image from S3: response missing necessary data")

@log_entry_exit
def get_payload(event: Dict[str, Any]) -> Dict[str, Any]:
    headers = event.get("headers", {})
    content_type = (headers.get("Content-Type") or headers.get("content-type", "")).lower()
    if "multipart/form-data" not in content_type:
        raise ValueError("Only multipart/form-data is accepted for API requests.")
    payload = parse_multipart(event)
    if not payload.get("user_email", "").strip():
        raise ValueError("Missing required 'user_email' in payload.")
    resource = event.get("resource", "")
    if resource.endswith("/history"):
        return payload
    if "coordinates" not in payload or not payload["coordinates"]:
        raise ValueError("Missing required 'coordinates' in payload for multi-image mode.")
    images = payload.get("images", {})
    if not images or not any(images.values()):
        raise ValueError("No image file data provided in payload. Please attach at least one valid image file or S3 key.")
    image_errors = {}
    for key in payload.get("coordinates", {}).keys():
        img_data = images.get(key, "")
        if not isinstance(img_data, str) or not img_data.strip():
            if payload.get("is_file", {}).get(key, True):
                image_errors[key] = "Image was not uploaded."
            else:
                provided_key = payload.get("image_keys", {}).get(key, img_data)
                image_errors[key] = f"S3 image with key '{provided_key}' was not provided."
    user_email = payload["user_email"]
    for img_label, img_val in images.items():
        if not payload.get("is_file", {}).get(img_label, True) and img_val.strip():
            provided_key = payload.get("image_keys", {}).get(img_label, img_val)
            full_s3_key_cap = f"{user_email}/Pictures/{provided_key}"
            full_s3_key_lower = f"{user_email}/pictures/{provided_key}"
            try:
                image_content = load_image_from_s3(full_s3_key_cap)
            except (ValueError, RuntimeError):
                try:
                    image_content = load_image_from_s3(full_s3_key_lower)
                except (ValueError, RuntimeError) as e2:
                    image_errors[img_label] = f"S3 image with key '{provided_key}' could not be loaded: {e2}"
                    continue
            payload["images"][img_label] = base64.b64encode(image_content).decode("utf-8")
            payload["image_keys"][img_label] = provided_key
    for img_label, img_data in payload.get("images", {}).items():
        if payload.get("is_file", {}).get(img_label, False) and img_data.strip():
            try:
                _ = load_image_from_data(img_data)
            except ValueError as e:
                image_errors[img_label] = f"File upload error: {e}"
    payload["image_errors"] = image_errors
    logger.debug("Multipart payload processed successfully.")
    return payload

@log_entry_exit
def load_image_from_data(image_data: str) -> Image.Image:
    image_content = base64.b64decode(image_data)
    if not image_content:
        raise ValueError("No image data found. Please check that the file upload contains valid image data.")
    try:
        image = Image.open(io.BytesIO(image_content))
        image.load()
    except UnidentifiedImageError as e:
        raise ValueError("Uploaded file is not a valid image: " + str(e))
    except OSError as e:
        raise ValueError("Error opening image: " + str(e))
    return image

@log_entry_exit
def store_color_record(user_email: str, color_id: str, request_id: str, timestamp: str,
                       image_key: str, image_label: str, color_label: str,
                       coordinate: Dict[str, Any], rgb: list, hex_code: str, color_name: str, roygbiv: str) -> None:
    table = get_colors_table()
    item = {
        "user_email": user_email,
        "color_id": color_id,
        "request_id": request_id,
        "timestamp": timestamp,
        "image_key": image_key,
        "image_label": image_label,
        "color_label": color_label,
        "coordinate": coordinate,
        "rgb": rgb,
        "hex": hex_code,
        "color_name": color_name,
        "roygbiv": roygbiv
    }
    table.put_item(Item=item)

@log_entry_exit
def store_compare_record(user_email: str, compare_id: str, request_id: str, timestamp: str,
                         image_key: str, image_label: str, comparisons: list) -> None:
    table = get_colors_table()
    item = {
        "user_email": user_email,
        "color_id": compare_id,
        "request_id": request_id,
        "timestamp": timestamp,
        "image_key": image_key,
        "image_label": image_label,
        "comparisons": comparisons,
    }
    table.put_item(Item=item)

@log_entry_exit
def build_response(action: str, request_info: dict, data: dict, statusCode: int = 200) -> Dict[str, Any]:
    response_body = {
         "action": action,
         "user_email": request_info.get("user_email"),
         "request_id": request_info.get("id"),
         "timestamp": request_info.get("timestamp"),
         "results": data
    }
    response_body = {k: v for k, v in response_body.items() if v is not None}
    return {"statusCode": statusCode, "body": json.dumps(response_body, default=decimal_default)}

@log_entry_exit
def choose_get_history(body: Dict[str, Any]) -> Dict[str, Any]:
    if not body.get("user_email", "").strip():
        return {"statusCode": 400, "body": json.dumps({"error": "Missing 'user_email' in request payload."})}
    table = get_colors_table()
    response = table.query(KeyConditionExpression=Key("user_email").eq(body["user_email"]))
    items = response.get("Items", [])
    logger.debug(f"Retrieved {len(items)} history records for {body['user_email']}.")
    request_info = {
         "id": str(uuid.uuid4()),
         "timestamp": datetime.datetime.utcnow().isoformat(),
         "user_email": body["user_email"]
    }
    data = {"history": items}
    return build_response("history", request_info, data)

@log_entry_exit
def validate_payload_labels(images: Dict[str, Any], coordinates: Dict[str, Any],
                              max_images: int, max_total_coords: int, operation: str) -> None:
    for key in coordinates.keys():
        if not re.match(r"^image-\d+$", key):
            raise ValueError(f"Invalid coordinates label '{key}'. Coordinates labels must be in the format 'image-<number>'.")
    if len(images) > max_images:
        raise ValueError(f"Maximum of {max_images} images are allowed.")
    total_coords = sum(len(v) for v in coordinates.values() if isinstance(v, list))
    if total_coords > max_total_coords:
        raise ValueError(f"Maximum of {max_total_coords} coordinates allowed for {operation} across all images.")
    for key in images.keys():
        if not re.match(r"^image-\d+$", key):
            raise ValueError(f"Invalid image label '{key}'. Image labels must be in the format 'image-<number>'.")

@log_entry_exit
def extract_common_info(body: Dict[str, Any]) -> Dict[str, Any]:
    image_keys = body.get("image_keys", {})
    combined_keys = ""
    if image_keys:
        try:
            combined_keys = "-".join(image_keys[k] for k in sorted(image_keys, key=lambda x: int(x.split('-')[1])))
        except (ValueError, IndexError) as e:
            logger.error(f"Error computing combined_keys: {e}")
            combined_keys = ""
    return {
        "request_id": str(uuid.uuid4()),
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "user_email": body["user_email"],
        "image_keys": image_keys,
        "combined_keys": combined_keys
    }

@log_entry_exit
def process_image_detections(image: Image.Image, img_label: str, coords: list, store_callback, include_image_label: bool = False) -> list:
    detections = []
    prefix = img_label
    for i, coord in enumerate(coords):
        color_label = f"{prefix}-color-{i+1}"
        if "x" not in coord or "y" not in coord:
            detections.append({
                "color-label": color_label,
                "coordinate": coord,
                "error": f"Coordinate missing 'x' or 'y' value for {color_label}."
            })
            continue
        try:
            detection = detect_color(image, coord["x"], coord["y"])
        except ValueError as e:
            detection = {"error": str(e)}
        det = {"color-label": color_label, "coordinate": coord, **detection}
        if include_image_label:
            det["image_label"] = img_label
        detections.append(det)
        if "error" not in detection:
            store_callback(color_label, coord, detection)
    return detections

@log_entry_exit
def create_store_callback(prefix: str, user_email: str, request_id: str, timestamp: str,
                          image_key: str, img_label: str, combined_keys: str):
    def callback(color_label: str, coord: Dict[str, Any], detection: Dict[str, Any]) -> None:
        store_color_record(
            user_email,
            f"{request_id}#{prefix}-{combined_keys}",
            request_id,
            timestamp,
            image_key,
            img_label,
            color_label,
            coord,
            detection.get("rgb"),
            detection.get("hex"),
            detection.get("color_name"),
            detection.get("roygbiv")
        )
    return callback

@log_entry_exit
def decode_image_from_payload(body: Dict[str, Any], img_label: str) -> Tuple[Optional[Image.Image], Optional[str]]:
    if body.get("image_errors", {}).get(img_label):
        return None, body["image_errors"][img_label]
    try:
        image = load_image_from_data(body["images"][img_label])
        return image, None
    except ValueError as e:
        return None, f"Error decoding image: {e}"

@log_entry_exit
def process_image_entry(body: Dict[str, Any], common_info: Dict[str, Any], img_label: str,
                        coordinates_by_image: Dict[str, Any], include_image_label: bool,
                        result_key: str) -> Tuple[Dict[str, Any], List[Dict[str, Any]]]:
    image_keys = common_info["image_keys"]
    image_key = image_keys.get(img_label, img_label)
    image, error = decode_image_from_payload(body, img_label)
    if error:
        return ({"image_label": img_label, "image_key": image_key, "error": error}, [])
    coords_list = coordinates_by_image.get(img_label, [])
    prefix = "detect" if result_key == "detections" else "compare"
    store_callback = create_store_callback(prefix, common_info["user_email"], common_info["request_id"],
                                           common_info["timestamp"], image_key, img_label, common_info["combined_keys"])
    detections = process_image_detections(image, img_label, coords_list, store_callback, include_image_label=include_image_label)
    valid_detections = [d for d in detections if "error" not in d]
    result = {"image_label": img_label, "image_key": image_key, result_key: detections}
    return (result, valid_detections)

@log_entry_exit
def choose_detect_colors(body: Dict[str, Any]) -> Dict[str, Any]:
    images = body.get("images", {})
    coordinates_by_image = body.get("coordinates", {})
    try:
        validate_payload_labels(images, coordinates_by_image, max_images=5, max_total_coords=10, operation="detect colors")
    except ValueError as e:
        return {"statusCode": 400, "body": json.dumps({"error": str(e)})}
    common_info = extract_common_info(body)
    request_id = common_info["request_id"]
    timestamp = common_info["timestamp"]
    user_email = common_info["user_email"]
    detect_results = []
    for img_label in images.keys():
        result, _ = process_image_entry(body, common_info, img_label, coordinates_by_image,
                                        include_image_label=False, result_key="detections")
        detect_results.append(result)
        logger.debug(f"Processed image {img_label}.")
    request_info = {
        "id": request_id,
        "timestamp": timestamp,
        "user_email": user_email
    }
    data = {"images": detect_results}
    return build_response("detect", request_info, data)

@log_entry_exit
def choose_compare_colors(body: Dict[str, Any]) -> Dict[str, Any]:
    images = body.get("images", {})
    coordinates_by_image = body.get("coordinates", {})
    try:
        validate_payload_labels(images, coordinates_by_image, max_images=5, max_total_coords=5, operation="compare colors")
    except ValueError as e:
        return {"statusCode": 400, "body": json.dumps({"error": str(e)})}
    common_info = extract_common_info(body)
    request_id = common_info["request_id"]
    timestamp = common_info["timestamp"]
    user_email = common_info["user_email"]
    images_results = []
    global_detections = []
    for img_label in images.keys():
        result, valid_detections = process_image_entry(body, common_info, img_label, coordinates_by_image,
                                                      include_image_label=True, result_key="colors")
        images_results.append(result)
        global_detections.extend(valid_detections)
        logger.debug(f"Processed image {img_label} for compare colors.")
    comparisons_list = []
    if len(global_detections) > 1:
        unique_images = {d.get("image_label") for d in global_detections}
        for first_color, second_color in combinations(global_detections, 2):
            if len(unique_images) > 1 and first_color.get("image_label") == second_color.get("image_label"):
                continue
            pair_label = f"{first_color['color-label']}-{second_color['color-label']}"
            try:
                comparison_result = compare_colors(first_color, second_color)
            except ValueError as e:
                comparison_result = {"error": str(e)}
            comparisons_list.append({
                "pair": pair_label,
                "first_color": first_color,
                "second_color": second_color,
                "comparison": comparison_result
            })
    data = {
        "images": images_results,
        "comparisons": comparisons_list
    }
    store_compare_record(user_email,
                         f"{request_id}#compare-{common_info['combined_keys']}",
                         request_id,
                         timestamp,
                         common_info["combined_keys"],
                         "all",
                         comparisons_list)
    request_info = {
        "id": request_id,
        "timestamp": timestamp,
        "user_email": user_email
    }
    return build_response("compare", request_info, data)

@log_entry_exit
def color_methods(event: Dict[str, Any], _context: Any) -> Dict[str, Any]:
    logger.info(f"API Request received: resource={event.get('resource')}, httpMethod={event.get('httpMethod')}, headers={event.get('headers')}, body_length={len(event.get('body', ''))}")
    try:
        payload = get_payload(event)
    except ValueError as e:
        logger.error(f"Error in get_payload: {e}")
        return {"statusCode": 400, "body": json.dumps({"error": f"Error processing payload: {e}"})}
    resource = event.get("resource", "")
    http_method = event.get("httpMethod", "")
    if resource.endswith("/detect") and http_method == "POST":
        return choose_detect_colors(payload)
    elif resource.endswith("/compare") and http_method == "POST":
        return choose_compare_colors(payload)
    elif resource.endswith("/history") and http_method == "POST":
        return choose_get_history(payload)
    return {"statusCode": 400, "body": json.dumps({"error": "Unsupported resource or method."})}
