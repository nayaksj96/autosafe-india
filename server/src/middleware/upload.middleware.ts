
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Set up storage for uploaded files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', '..', 'uploads/');
    fs.mkdirSync(uploadPath, { recursive: true }); // Ensure directory exists
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

// Create the multer instance
const upload = multer({ storage });

export const uploadDriverFiles = upload.fields([
    { name: 'photograph', maxCount: 1 },
    { name: 'idProofFile', maxCount: 1 },
    { name: 'drivingLicenseFile', maxCount: 1 },
    { name: 'rcFile', maxCount: 1 },
    { name: 'pucFile', maxCount: 1 },
    { name: 'insuranceFile', maxCount: 1 },
    { name: 'policeVerificationFile', maxCount: 1 },
]);
