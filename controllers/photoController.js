const { 
  s3, 
  PutObjectCommand, 
  GetObjectCommand, 
  DeleteObjectCommand, 
  ListObjectsV2Command, 
  getSignedUrl, 
  BUCKET 
} = require('../utils/s3');
const mime = require('mime-types');

const signedExpiry = parseInt(process.env.SIGNED_URL_EXPIRATION_SECONDS || '900', 10);

// List all photos with signed URLs
async function listPhotos(req, res) {
  try {
    const cmd = new ListObjectsV2Command({ Bucket: BUCKET });
    const data = await s3.send(cmd);

    const items = await Promise.all(
      (data.Contents || []).map(async (obj) => {
        const getCmd = new GetObjectCommand({ Bucket: BUCKET, Key: obj.Key });
        const url = await getSignedUrl(s3, getCmd, { expiresIn: signedExpiry });

        return {
          key: obj.Key,
          size: obj.Size,
          lastModified: obj.LastModified,
          url
        };
      })
    );

    res.json({ items });
  } catch (err) {
    console.error("List error:", err);
    res.status(500).json({ error: "Failed to list photos" });
  }
}

// Stream a single photo directly from S3
async function getPhoto(req, res) {
  try {
    const key = req.params.key;
    const getCmd = new GetObjectCommand({ Bucket: BUCKET, Key: key });
    const data = await s3.send(getCmd);

    // Set headers
    res.setHeader("Content-Type", data.ContentType || "application/octet-stream");
    res.setHeader("Content-Length", data.ContentLength);
    res.setHeader("Last-Modified", data.LastModified);

    // Stream the object to response
    data.Body.pipe(res);
  } catch (err) {
    console.error("Get error:", err);
    res.status(500).json({ error: "Failed to fetch photo" });
  }
}

// Upload a new photo
async function uploadPhoto(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: "No file provided" });

    const key = req.file.originalname;
    const contentType = req.file.mimetype || mime.lookup(req.file.originalname) || 'application/octet-stream';

    const putCmd = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: req.file.buffer,
      ContentType: contentType
    });

    await s3.send(putCmd);
    res.status(201).json({ key, message: 'Photo uploaded' });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: 'Upload failed' });
  }
}

// Update an existing photo
async function updatePhoto(req, res) {
  try {
    const key = req.params.key;
    if (!req.file) return res.status(400).json({ error: "No file provided" });

    const contentType = req.file.mimetype || mime.lookup(req.file.originalname) || 'application/octet-stream';

    const putCmd = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: req.file.buffer,
      ContentType: contentType
    });

    await s3.send(putCmd);
    res.json({ key, message: 'Photo updated' });
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: 'Update failed' });
  }
}

// Delete a photo
async function deletePhoto(req, res) {
  try {
    const key = req.params.key;
    const delCmd = new DeleteObjectCommand({ Bucket: BUCKET, Key: key });
    await s3.send(delCmd);

    res.json({ key, message: 'Photo deleted' });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: 'Delete failed' });
  }
}

module.exports = { listPhotos, getPhoto, uploadPhoto, updatePhoto, deletePhoto };
