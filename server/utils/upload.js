// import multer from 'multer';

// const storage = multer.diskStorage({
//   filename: (req, file, cb) => {
//     cb(null, `${Date.now()}-${file.originalname}`);
//   },
// });

// const upload = multer({ storage });
// export default upload;


import multer from 'multer';

// Use memory storage to prevent Vercel read-only file system crashes
const storage = multer.memoryStorage();
const upload = multer({ storage });

export default upload;