import os
import json
from PIL import Image
from PIL.ExifTags import TAGS
import datetime
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderUnavailable

# Initialize Nominatim API
geolocator = Nominatim(user_agent="image_location_extractor")

# Helper to serialize data that is not JSON-serializable by default
def json_serial(obj):
    """JSON serializer for objects not serializable by default json code"""
    if isinstance(obj, (datetime.datetime, datetime.date)):
        return obj.isoformat()
    # For bytes, attempt to decode, otherwise get a string representation
    if isinstance(obj, bytes):
        try:
            return obj.decode('utf-8')
        except UnicodeDecodeError:
            return repr(obj)
    # Handle PIL's IFDRational type by converting it to a float
    if hasattr(obj, 'numerator') and hasattr(obj, 'denominator'):
        return obj.numerator / obj.denominator
    raise TypeError(f"Type {type(obj)} not serializable")

def get_location_name(gps_info):
    """Converts GPS info to a location name."""
    def to_degrees(value):
        d = value[0]
        m = value[1]
        s = value[2]
        return d + (m / 60.0) + (s / 3600.0)

    try:
        lat_value = to_degrees(gps_info[2])
        if gps_info[1] != 'N':
            lat_value *= -1

        lon_value = to_degrees(gps_info[4])
        if gps_info[3] != 'E':
            lon_value *= -1
            
        location = geolocator.reverse((lat_value, lon_value), exactly_one=True, timeout=10)
        if location:
            # Extract city/place and country from the address
            address_parts = location.raw.get('address', {})
            
            # Try to get city, town, or other locality
            place = (address_parts.get('city') or 
                    address_parts.get('town') or 
                    address_parts.get('municipality') or 
                    address_parts.get('county') or 
                    address_parts.get('state') or 
                    address_parts.get('suburb') or 
                    'Unknown Place')
            
            # Get country
            country = address_parts.get('country', 'Unknown Country')
            
            return f"{place}, {country}"
        else:
            return "Location not found"
    except (GeocoderTimedOut, GeocoderUnavailable) as e:
        print(f"Geocoding service error: {e}")
        return "Geocoding service unavailable"
    except (KeyError, IndexError) as e:
        print(f"GPS data error: {e}")
        return "Invalid GPS data"

def get_exif_data(image_path):
    """Extracts EXIF data from an image file."""
    exif_data = {}
    location_name = "No GPS info"
    try:
        image = Image.open(image_path)
        info = image._getexif()
        if info:
            for tag, value in info.items():
                decoded = TAGS.get(tag, tag)
                if decoded == "GPSInfo":
                    exif_data[decoded] = {TAGS.get(t, t): v for t, v in value.items()}
                    location_name = get_location_name(value)
                else:
                    exif_data[decoded] = value
        
        exif_data['location_name'] = location_name

    except Exception as e:
        print(f"Error reading EXIF data from {image_path}: {e}")
    return exif_data

def create_exif_json():
    """
    Scans the current directory for images, extracts their EXIF data,
    and saves it to a JSON file.
    """
    # Use the directory of the script as the target directory
    script_dir = os.path.dirname(os.path.abspath(__file__))
    print(f"Scanning for images in: {script_dir}")

    image_extensions = {'.png', '.jpg', '.jpeg', '.tiff', '.bmp', '.gif'}
    image_files = [f for f in os.listdir(script_dir) if os.path.splitext(f)[1].lower() in image_extensions]
    
    if not image_files:
        print("No images found in the directory.")
        return

    all_exif_data = {}

    for image_file in image_files:
        image_path = os.path.join(script_dir, image_file)
        print(f"Processing {image_file}...")
        image_data = get_exif_data(image_path)
        all_exif_data[image_file] = image_data

    yml_filename = os.path.join(os.path.dirname(script_dir), '_data', 'photography.yml')
    try:
        with open(yml_filename, 'w') as f:
            # Create a list of dictionaries for the YAML file
            yml_data = []
            for filename, data in all_exif_data.items():
                year = data.get('DateTimeOriginal', 'N/A').split(':')[0] if data.get('DateTimeOriginal') else 'N/A'
                yml_data.append({
                    'filename': filename,
                    'location_name': data.get('location_name', 'Unknown'),
                    'year': year
                })
            
            # Use a simple custom YAML dump to avoid extra libraries
            for item in yml_data:
                f.write(f"- filename: \"{item['filename']}\"\n")
                f.write(f"  location_name: \"{item['location_name']}\"\n")
                f.write(f"  year: \"{item['year']}\"\n")

        print(f"Successfully created {yml_filename}")
    except Exception as e:
        print(f"An error occurred while writing the YML file: {e}")


if __name__ == "__main__":
    create_exif_json() 