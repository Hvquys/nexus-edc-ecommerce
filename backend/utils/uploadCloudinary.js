import cloudinary from '../config/cloudinary.js';

export const streamUpload = async (fileBuffer, folderName = 'nexus_edc') => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: folderName,
                transformation: [{ width: 800, height: 800, crop: 'limit' }]
            },
            (error, result) => {
                if (result) resolve(result);
                else reject(error);
            }
        );
        // Bơm luồng dữ liệu (buffer) vào Cloudinary
        uploadStream.end(fileBuffer);
    });
};