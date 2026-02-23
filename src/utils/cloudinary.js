const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadToCloudinary = (fileBuffer, mimeType = 'image/png') => {
  const base64 = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
  return cloudinary.uploader.upload(base64, { folder: 'employee_photos' });
};

module.exports = { cloudinary, uploadToCloudinary };
