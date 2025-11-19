// src/utils/s3.js
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const crypto = require('crypto');

const REGION = process.env.AWS_REGION;
const BUCKET = process.env.S3_BUCKET;
const s3 = new S3Client({ region: REGION });

async function uploadToS3(file) {
  const ext = (file.originalname || 'file').split('.').pop();
  const key = `schemes/${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;

  const params = {
    Bucket: BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
    // ACL: 'public-read'  <-- REMOVE this line (buckets that block ACLs will reject requests with ACL)
  };

  const command = new PutObjectCommand(params);
  await s3.send(command);

  // public URL — this will work if bucket policy allows GetObject (see below)
  const url = `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
  return { Key: key, Location: url };
}

async function deleteFromS3(key) {
  if (!key) return;
  const command = new DeleteObjectCommand({ Bucket: BUCKET, Key: key });
  await s3.send(command);
}

module.exports = { uploadToS3, deleteFromS3 };
