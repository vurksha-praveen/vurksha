const cloudinary = require('../utils/cloudinary');

exports.uploadImage = async (req, res, next) => {
  try {
    const { image, folder = 'vurksha/products' } = req.body;
    if (!image) {
      return res.status(400).json({ status: 'error', message: 'No image provided' });
    }

    const result = await cloudinary.uploader.upload(image, {
      folder,
      resource_type: 'image',
      transformation: [{ quality: 'auto', fetch_format: 'auto' }]
    });

    return res.status(201).json({
      status: 'success',
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
        format: result.format
      }
    });
  } catch (error) {
    next(error);
  }
};
