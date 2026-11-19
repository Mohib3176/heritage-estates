// import express from 'express';
// import { v2 as cloudinary } from 'cloudinary';
// import upload from '../utils/upload.js';
// import dotenv from 'dotenv';

// dotenv.config();

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// const router = express.Router();

// router.post('/', upload.array('images', 6), async (req, res) => {
//   try {
//     const urls = [];
//     for (const file of req.files) {
//       const result = await cloudinary.uploader.upload(file.path, {
//         folder: 'mern-estate',
//       });
//       urls.push(result.secure_url);
//     }
//     res.status(200).json(urls);
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// export default router;

import express from 'express';
import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier'; // Import streamifier
import upload from '../utils/upload.js';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const router = express.Router();

router.post('/', upload.array('images', 6), async (req, res) => {
  try {
    const urls = [];
    for (const file of req.files) {
      // Stream the file buffer directly to Cloudinary
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: 'mern-estate' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        streamifier.createReadStream(file.buffer).pipe(uploadStream);
      });
      urls.push(result.secure_url);
    }
    res.status(200).json(urls);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;