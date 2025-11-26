const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const sharp = require('sharp');
const { promisify } = require('util');
const { FileError } = require('./enhancedErrorHandler');

// File type configurations
const FILE_TYPES = {
  IMAGE: {
    extensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    maxSize: 5 * 1024 * 1024, // 5MB
    directory: 'images'
  },
  DOCUMENT: {
    extensions: ['.pdf', '.doc', '.docx', '.txt'],
    mimeTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
    maxSize: 10 * 1024 * 1024, // 10MB
    directory: 'documents'
  },
  AVATAR: {
    extensions: ['.jpg', '.jpeg', '.png', '.webp'],
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxSize: 2 * 1024 * 1024, // 2MB
    directory: 'avatars'
  }
};

// Virus scanning simulation (replace with actual antivirus integration)
const scanForVirus = async (filePath) => {
  // Simulate virus scanning
  return new Promise((resolve) => {
    setTimeout(() => {
      // In production, integrate with ClamAV or similar
      resolve({ isClean: true, threats: [] });
    }, 100);
  });
};

// File validation utilities
const fileValidators = {
  // Check file extension
  validateExtension: (filename, allowedExtensions) => {
    const ext = path.extname(filename).toLowerCase();
    return allowedExtensions.includes(ext);
  },

  // Check MIME type
  validateMimeType: (mimetype, allowedMimeTypes) => {
    return allowedMimeTypes.includes(mimetype);
  },

  // Check file size
  validateSize: (size, maxSize) => {
    return size <= maxSize;
  },

  // Validate filename for security
  validateFilename: (filename) => {
    // Check for dangerous patterns
    const dangerousPatterns = [
      /\.\./,     // Parent directory traversal
      /[\/\\]/,   // Path separators
      /[<>:"|?*]/, // Invalid filename characters
      /^\./,      // Hidden files
      /\.$|\.$/,  // Files ending with dot
      /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i // Windows reserved names
    ];

    return !dangerousPatterns.some(pattern => pattern.test(filename));
  },

  // Check file header (magic numbers) to verify actual file type
  validateFileHeader: async (filePath, expectedMimeType) => {
    try {
      const buffer = await fs.readFile(filePath, { start: 0, end: 10 });
      const header = buffer.toString('hex').toUpperCase();

      const signatures = {
        'image/jpeg': ['FFD8FF'],
        'image/png': ['89504E47'],
        'image/gif': ['474946'],
        'image/webp': ['52494646'],
        'application/pdf': ['255044462D']
      };

      const expectedSignatures = signatures[expectedMimeType];
      if (!expectedSignatures) return true; // Skip validation for unknown types

      return expectedSignatures.some(sig => header.startsWith(sig));
    } catch (error) {
      console.error('File header validation error:', error);
      return false;
    }
  }
};

// Secure filename generator
const generateSecureFilename = (originalFilename, userId = null) => {
  const ext = path.extname(originalFilename).toLowerCase();
  const timestamp = Date.now();
  const randomBytes = crypto.randomBytes(8).toString('hex');
  const userPrefix = userId ? `${userId}_` : '';
  
  return `${userPrefix}${timestamp}_${randomBytes}${ext}`;
};

// Create upload directory if it doesn't exist
const ensureUploadDirectory = async (directory) => {
  const uploadPath = path.join(__dirname, '../uploads', directory);
  try {
    await fs.access(uploadPath);
  } catch (error) {
    await fs.mkdir(uploadPath, { recursive: true });
  }
  return uploadPath;
};

// Enhanced multer storage configuration
const createStorage = (fileType) => {
  return multer.diskStorage({
    destination: async (req, file, cb) => {
      try {
        const uploadDir = await ensureUploadDirectory(FILE_TYPES[fileType].directory);
        cb(null, uploadDir);
      } catch (error) {
        cb(new FileError('Failed to create upload directory'));
      }
    },
    filename: (req, file, cb) => {
      try {
        // Validate original filename
        if (!fileValidators.validateFilename(file.originalname)) {
          return cb(new FileError('Invalid filename'));
        }

        const secureFilename = generateSecureFilename(file.originalname, req.user?.id);
        cb(null, secureFilename);
      } catch (error) {
        cb(new FileError('Failed to generate filename'));
      }
    }
  });
};

// Enhanced file filter
const createFileFilter = (fileType) => {
  return async (req, file, cb) => {
    try {
      const config = FILE_TYPES[fileType];
      
      // Validate MIME type
      if (!fileValidators.validateMimeType(file.mimetype, config.mimeTypes)) {
        return cb(new FileError(`Invalid file type. Allowed: ${config.mimeTypes.join(', ')}`));
      }

      // Validate file extension
      if (!fileValidators.validateExtension(file.originalname, config.extensions)) {
        return cb(new FileError(`Invalid file extension. Allowed: ${config.extensions.join(', ')}`));
      }

      // Validate filename
      if (!fileValidators.validateFilename(file.originalname)) {
        return cb(new FileError('Filename contains invalid characters'));
      }

      cb(null, true);
    } catch (error) {
      cb(new FileError('File validation failed'));
    }
  };
};

// Create multer upload middleware
const createUploadMiddleware = (fileType, fieldName = 'file', maxFiles = 1) => {
  const config = FILE_TYPES[fileType];
  
  const upload = multer({
    storage: createStorage(fileType),
    fileFilter: createFileFilter(fileType),
    limits: {
      fileSize: config.maxSize,
      files: maxFiles,
      fields: 10,
      fieldNameSize: 100,
      fieldSize: 1024 * 1024 // 1MB for field values
    }
  });

  return maxFiles === 1 ? upload.single(fieldName) : upload.array(fieldName, maxFiles);
};

// Post-upload processing middleware
const processUploadedFile = (options = {}) => {
  const {
    virusScan = true,
    validateHeader = true,
    generateThumbnail = false,
    thumbnailSizes = [{ width: 150, height: 150 }, { width: 300, height: 300 }]
  } = options;

  return async (req, res, next) => {
    if (!req.file && !req.files) {
      return next();
    }

    const files = req.files || [req.file];
    
    try {
      for (const file of files) {
        // Virus scanning
        if (virusScan) {
          const scanResult = await scanForVirus(file.path);
          if (!scanResult.isClean) {
            await fs.unlink(file.path); // Delete infected file
            throw new FileError('File contains malicious content');
          }
        }

        // Validate file header
        if (validateHeader) {
          const isValidHeader = await fileValidators.validateFileHeader(file.path, file.mimetype);
          if (!isValidHeader) {
            await fs.unlink(file.path); // Delete invalid file
            throw new FileError('File header does not match declared type');
          }
        }

        // Generate thumbnails for images
        if (generateThumbnail && file.mimetype.startsWith('image/')) {
          await generateThumbnails(file.path, thumbnailSizes);
        }

        // Add secure URL to file object
        file.secureUrl = `/uploads/${path.basename(path.dirname(file.path))}/${file.filename}`;
        
        // Add file metadata
        file.uploadedAt = new Date().toISOString();
        file.uploadedBy = req.user?.id;
      }

      next();
    } catch (error) {
      // Clean up files on error
      const cleanupPromises = files.map(file => 
        fs.unlink(file.path).catch(() => {}) // Ignore cleanup errors
      );
      await Promise.all(cleanupPromises);
      
      next(error);
    }
  };
};

// Generate image thumbnails
const generateThumbnails = async (imagePath, sizes) => {
  const ext = path.extname(imagePath);
  const baseName = path.basename(imagePath, ext);
  const dir = path.dirname(imagePath);

  const thumbnailPromises = sizes.map(async (size) => {
    const thumbnailPath = path.join(dir, `${baseName}_${size.width}x${size.height}${ext}`);
    
    await sharp(imagePath)
      .resize(size.width, size.height, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 80 })
      .toFile(thumbnailPath);
    
    return thumbnailPath;
  });

  return Promise.all(thumbnailPromises);
};

// File cleanup utilities
const fileCleanup = {
  // Delete file and its thumbnails
  deleteFile: async (filePath) => {
    try {
      await fs.unlink(filePath);
      
      // Delete thumbnails
      const ext = path.extname(filePath);
      const baseName = path.basename(filePath, ext);
      const dir = path.dirname(filePath);
      
      const thumbnailPattern = new RegExp(`${baseName}_\\d+x\\d+${ext}`);
      const files = await fs.readdir(dir);
      
      const thumbnailDeletions = files
        .filter(file => thumbnailPattern.test(file))
        .map(file => fs.unlink(path.join(dir, file)).catch(() => {}));
      
      await Promise.all(thumbnailDeletions);
      
      return true;
    } catch (error) {
      console.error('File deletion error:', error);
      return false;
    }
  },

  // Clean up old files (older than specified days)
  cleanupOldFiles: async (directory, daysOld = 30) => {
    try {
      const uploadDir = path.join(__dirname, '../uploads', directory);
      const files = await fs.readdir(uploadDir);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      let deletedCount = 0;
      
      for (const file of files) {
        const filePath = path.join(uploadDir, file);
        const stats = await fs.stat(filePath);
        
        if (stats.mtime < cutoffDate) {
          await fs.unlink(filePath);
          deletedCount++;
        }
      }
      
      console.log(`Cleaned up ${deletedCount} old files from ${directory}`);
      return deletedCount;
    } catch (error) {
      console.error('Cleanup error:', error);
      return 0;
    }
  },

  // Get directory size
  getDirectorySize: async (directory) => {
    try {
      const uploadDir = path.join(__dirname, '../uploads', directory);
      const files = await fs.readdir(uploadDir);
      
      let totalSize = 0;
      for (const file of files) {
        const filePath = path.join(uploadDir, file);
        const stats = await fs.stat(filePath);
        totalSize += stats.size;
      }
      
      return totalSize;
    } catch (error) {
      console.error('Directory size calculation error:', error);
      return 0;
    }
  }
};

// File serving middleware with security
const serveFile = (req, res, next) => {
  const { directory, filename } = req.params;
  
  // Validate directory
  const allowedDirectories = Object.values(FILE_TYPES).map(type => type.directory);
  if (!allowedDirectories.includes(directory)) {
    return res.status(404).json({
      success: false,
      message: 'Directory not found'
    });
  }

  // Validate filename
  if (!fileValidators.validateFilename(filename)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid filename'
    });
  }

  const filePath = path.join(__dirname, '../uploads', directory, filename);
  
  // Security check - ensure file is within uploads directory
  const uploadsDir = path.join(__dirname, '../uploads');
  if (!filePath.startsWith(uploadsDir)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Set appropriate headers
  res.set({
    'Cache-Control': 'public, max-age=31536000', // 1 year
    'X-Content-Type-Options': 'nosniff'
  });

  // Serve file
  res.sendFile(filePath, (err) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.status(404).json({
          success: false,
          message: 'File not found'
        });
      } else {
        next(err);
      }
    }
  });
};

// File upload endpoint
const uploadEndpoint = (fileType) => {
  return [
    createUploadMiddleware(fileType),
    processUploadedFile({
      virusScan: true,
      validateHeader: true,
      generateThumbnail: fileType === 'IMAGE' || fileType === 'AVATAR'
    }),
    (req, res) => {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      res.json({
        success: true,
        message: 'File uploaded successfully',
        data: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
          url: req.file.secureUrl,
          uploadedAt: req.file.uploadedAt
        }
      });
    }
  ];
};

// Scheduled cleanup job
const scheduleCleanup = () => {
  // Run cleanup every day at 2 AM
  setInterval(async () => {
    const now = new Date();
    if (now.getHours() === 2 && now.getMinutes() === 0) {
      console.log('Starting scheduled file cleanup...');
      
      for (const fileType of Object.values(FILE_TYPES)) {
        await fileCleanup.cleanupOldFiles(fileType.directory, 30);
      }
      
      console.log('Scheduled file cleanup completed');
    }
  }, 60000); // Check every minute
};

module.exports = {
  FILE_TYPES,
  createUploadMiddleware,
  processUploadedFile,
  generateThumbnails,
  fileCleanup,
  serveFile,
  uploadEndpoint,
  scheduleCleanup,
  fileValidators
};
