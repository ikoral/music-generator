import boto3
import os
import uuid
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# ==============================================================================
# Step 1: Configuration
# Replace these placeholder values with your actual MinIO and zrok credentials.
# The endpoint_url is the public URL provided by zrok.
# ==============================================================================
# <-- REPLACE WITH YOUR ZROK URL
MINIO_ENDPOINT_URL = os.environ["MINIO_ENDPOINT_URL"]
# <-- REPLACE WITH YOUR ACCESS KEY
MINIO_ACCESS_KEY = os.environ["MINIO_ACCESS_KEY"]
# <-- REPLACE WITH YOUR SECRET KEY
MINIO_SECRET_KEY = os.environ["MINIO_SECRET_KEY"]
# <-- REPLACE WITH YOUR BUCKET NAME
MINIO_BUCKET_NAME = os.environ["MINIO_BUCKET_NAME"]

# The region_name can be a dummy value for MinIO.
MINIO_REGION = os.environ["MINIO_REGION"]

# ==============================================================================
# Step 2: Initialize the S3 client
# ==============================================================================
try:
    s3_client = boto3.client(
        "s3",
        endpoint_url=MINIO_ENDPOINT_URL,
        aws_access_key_id=MINIO_ACCESS_KEY,
        aws_secret_access_key=MINIO_SECRET_KEY,
        region_name=MINIO_REGION
    )
    print("Successfully initialized MinIO S3 client.")
except Exception as e:
    print(f"Error initializing S3 client: {e}")
    exit()

# ==============================================================================
# Step 3: Create a dummy file for upload
# ==============================================================================
test_file_name = f"test-{uuid.uuid4()}.txt"
local_file_path = os.path.join("/tmp", test_file_name)
object_s3_key = f"test_uploads/{test_file_name}"

with open(local_file_path, "w") as f:
    f.write("This is a test file for MinIO connectivity.")
    print(f"Created dummy file at: {local_file_path}")

# ==============================================================================
# Step 4: Upload the file to MinIO
# ==============================================================================
try:
    print(
        f"Uploading '{test_file_name}' to bucket '{MINIO_BUCKET_NAME}' with key '{object_s3_key}'...")
    s3_client.upload_file(local_file_path, MINIO_BUCKET_NAME, object_s3_key)
    print("Upload successful!")
except Exception as e:
    print(f"Error uploading file: {e}")
    os.remove(local_file_path)
    exit()

# ==============================================================================
# Step 5: Verify the file exists in the bucket
# ==============================================================================
try:
    print(f"\nListing objects in bucket '{MINIO_BUCKET_NAME}'...")
    response = s3_client.list_objects_v2(
        Bucket=MINIO_BUCKET_NAME, Prefix=object_s3_key)
    if 'Contents' in response:
        print(f"Found object: {response['Contents'][0]['Key']}")
        print("Verification successful!")
    else:
        print("Verification failed. File not found in the bucket.")
except Exception as e:
    print(f"Error listing objects: {e}")

# ==============================================================================
# Step 6: Download the file to verify integrity
# ==============================================================================
download_path = os.path.join("/tmp", f"downloaded-{test_file_name}")
try:
    print(f"\nDownloading object '{object_s3_key}' to '{download_path}'...")
    s3_client.download_file(MINIO_BUCKET_NAME, object_s3_key, download_path)
    print("Download successful!")
    # Optionally, read the downloaded file to confirm content
    with open(download_path, "r") as f:
        content = f.read()
        print(f"Downloaded file content: '{content}'")
except Exception as e:
    print(f"Error downloading file: {e}")

# ==============================================================================
# Step 7: Clean up (delete the uploaded file)
# ==============================================================================
try:
    print(f"\nCleaning up. Deleting object '{object_s3_key}'...")
    s3_client.delete_object(Bucket=MINIO_BUCKET_NAME, Key=object_s3_key)
    print("Object deleted successfully.")
except Exception as e:
    print(f"Error deleting object: {e}")

# ==============================================================================
# Step 8: Clean up local files
# ==============================================================================
if os.path.exists(local_file_path):
    os.remove(local_file_path)
if os.path.exists(download_path):
    os.remove(download_path)
print("\nLocal files cleaned up. Test complete.")
