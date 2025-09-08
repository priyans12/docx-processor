const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const archiver = require('archiver');
const { v4: uuidv4 } = require('uuid');

// Import our custom processors
const DocxProcessor = require('./docxProcessor');
const FileWatcher = require('./fileWatcher');
const TemplateEngine = require('./templateEngine');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/processed', express.static(path.join(__dirname, '../processed')));
app.use('/templates', express.static(path.join(__dirname, '../templates')));

// Ensure directories exist
const ensureDirectories = async () => {
  try {
    await fs.ensureDir(path.join(__dirname, '../uploads'));
    await fs.ensureDir(path.join(__dirname, '../processed'));
    await fs.ensureDir(path.join(__dirname, '../templates'));
    await fs.ensureDir(path.join(__dirname, 'logs'));
    console.log('✅ All directories created/verified');
  } catch (error) {
    console.error('❌ Error creating directories:', error);
  }
};

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'logo') {
      cb(null, path.join(__dirname, '../templates'));
    } else {
      cb(null, path.join(__dirname, '../uploads'));
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    console.log('📁 File upload attempt:', {
      fieldname: file.fieldname,
      mimetype: file.mimetype,
      originalname: file.originalname
    });
    
    // Allow DOCX files for documents
    if (file.fieldname === 'files' && 
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      cb(null, true);
    }
    // Allow images for logos
    else if (file.fieldname === 'logo' && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      console.log('❌ File rejected:', file.mimetype);
      cb(new Error(`Invalid file type: ${file.mimetype}`), false);
    }
  },
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);
  
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`👤 User ${userId} joined room`);
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

// Initialize template engine
const templateEngine = new TemplateEngine();

// ==================== API ROUTES ====================

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'DOCX Processor Backend is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Upload DOCX files
app.post('/api/upload', upload.array('files'), async (req, res) => {
  try {
    console.log('📤 File upload request received');
    console.log('Files received:', req.files?.length || 0);
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const files = req.files.map(file => ({
      id: file.filename,
      name: file.originalname,
      size: file.size,
      path: file.path,
      mimetype: file.mimetype
    }));

    console.log('✅ Files processed:', files.map(f => f.name));

    res.json({
      success: true,
      files,
      message: `${files.length} files uploaded successfully`
    });
  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Upload failed'
    });
  }
});

// Upload logo
app.post('/api/upload-logo', upload.single('logo'), async (req, res) => {
  try {
    console.log('🖼️ Logo upload request received');
    console.log('File details:', {
      filename: req.file?.filename,
      mimetype: req.file?.mimetype,
      size: req.file?.size
    });
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No logo file uploaded'
      });
    }

    // Verify it's an image
    if (!req.file.mimetype.startsWith('image/')) {
      // Delete the uploaded file
      await fs.remove(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Only image files (PNG, JPG, JPEG, GIF) are allowed'
      });
    }

    const logoUrl = `/templates/${req.file.filename}`;
    console.log('✅ Logo saved successfully:', logoUrl);

    res.json({
      success: true,
      logoUrl: logoUrl,
      filename: req.file.filename,
      message: 'Logo uploaded successfully'
    });
  } catch (error) {
    console.error('❌ Logo upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload logo: ' + error.message
    });
  }
});

// Process files
app.post('/api/process', async (req, res) => {
  try {
    console.log('⚡ Process request received');
    const { files, template } = req.body;
    
    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files to process'
      });
    }

    if (!template) {
      return res.status(400).json({
        success: false,
        message: 'Template configuration is required'
      });
    }

    // Validate template
    const validationErrors = templateEngine.validateTemplate(template);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid template configuration',
        errors: validationErrors
      });
    }

    // Start processing in background
    const jobId = `job_${Date.now()}_${uuidv4().substr(0, 8)}`;
    console.log('🚀 Starting processing job:', jobId);
    
    // Don't await this - let it run in background
    processFilesAsync(files, template, jobId, io);

    res.json({
      success: true,
      jobId,
      message: 'Processing started',
      filesCount: files.length
    });
  } catch (error) {
    console.error('❌ Process error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Processing failed to start'
    });
  }
});

// Get processed files list
app.get('/api/processed', async (req, res) => {
  try {
    console.log('📋 Fetching processed files list');
    const processedDir = path.join(__dirname, '../processed');
    
    // Ensure directory exists
    await fs.ensureDir(processedDir);
    
    const files = await fs.readdir(processedDir);
    const fileList = await Promise.all(
      files
        .filter(file => file.endsWith('.docx')) // Only DOCX files
        .map(async (file) => {
          try {
            const filePath = path.join(processedDir, file);
            const stats = await fs.stat(filePath);
            return {
              name: file,
              size: stats.size,
              modified: stats.mtime,
              downloadUrl: `/processed/${file}`
            };
          } catch (error) {
            console.error('Error reading file stats:', error);
            return null;
          }
        })
    );

    // Filter out null entries
    const validFiles = fileList.filter(file => file !== null);
    
    console.log('✅ Found processed files:', validFiles.length);

    res.json({
      success: true,
      files: validFiles
    });
  } catch (error) {
    console.error('❌ Error fetching processed files:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch processed files: ' + error.message
    });
  }
});

// Download all processed files as ZIP
app.get('/api/download-all', async (req, res) => {
  try {
    console.log('📦 Creating ZIP download');
    const processedDir = path.join(__dirname, '../processed');
    
    // Check if directory exists and has files
    const files = await fs.readdir(processedDir);
    const docxFiles = files.filter(file => file.endsWith('.docx'));
    
    if (docxFiles.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No processed files found'
      });
    }

    // Set response headers for ZIP download
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="processed-documents-${Date.now()}.zip"`);

    // Create ZIP archive
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    archive.on('error', (err) => {
      console.error('❌ Archive error:', err);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Archive creation failed' });
      }
    });

    archive.on('end', () => {
      console.log('✅ ZIP download completed');
    });

    // Pipe archive to response
    archive.pipe(res);

    // Add files to archive
    for (const file of docxFiles) {
      const filePath = path.join(processedDir, file);
      archive.file(filePath, { name: file });
    }

    // Finalize archive
    await archive.finalize();
    
  } catch (error) {
    console.error('❌ Download all error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Failed to create download: ' + error.message
      });
    }
  }
});

// Save template
app.post('/api/templates', async (req, res) => {
  try {
    const { name, template } = req.body;
    
    if (!name || !template) {
      return res.status(400).json({
        success: false,
        message: 'Template name and configuration are required'
      });
    }

    const result = await templateEngine.saveTemplate(name, template);
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Template saved successfully',
        path: result.path
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    console.error('❌ Save template error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get templates list
app.get('/api/templates', async (req, res) => {
  try {
    const result = await templateEngine.listTemplates();
    
    if (result.success) {
      res.json({
        success: true,
        templates: result.templates
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    console.error('❌ Get templates error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete processed file
app.delete('/api/processed/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '../processed', filename);
    
    // Security check - ensure file is in processed directory
    const resolvedPath = path.resolve(filePath);
    const processedDir = path.resolve(path.join(__dirname, '../processed'));
    
    if (!resolvedPath.startsWith(processedDir)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file path'
      });
    }

    await fs.remove(filePath);
    
    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete file error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ==================== PROCESSING FUNCTIONS ====================

// Async file processing function
async function processFilesAsync(files, template, jobId, io) {
  const processor = new DocxProcessor();
  const total = files.length;
  let processed = 0;
  let failed = 0;
  const startTime = Date.now();

  console.log(`🚀 Processing job ${jobId} started - ${total} files`);

  // Emit start event
  io.emit('processing_started', { 
    jobId, 
    total,
    timestamp: new Date().toISOString()
  });

  const processedFiles = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const fileStartTime = Date.now();
    
    try {
      console.log(`📄 Processing file ${i + 1}/${total}: ${file.name}`);
      
      // Update status - processing
      io.emit('processing_update', {
        jobId,
        current: i + 1,
        total,
        filename: file.name,
        status: 'processing',
        percentage: Math.round(((i + 1) / total) * 100)
      });

      // Build file paths
      const inputPath = path.join(__dirname, '../uploads', file.id);
      const outputFilename = `processed_${Date.now()}_${file.name}`;
      const outputPath = path.join(__dirname, '../processed', outputFilename);
      
      // Check if input file exists
      if (!await fs.pathExists(inputPath)) {
        throw new Error('Input file not found');
      }

      // Process the file
      await processor.processFile(inputPath, outputPath, template);
      
      // Verify output file was created
      if (!await fs.pathExists(outputPath)) {
        throw new Error('Output file was not created');
      }

      const processingTime = Date.now() - fileStartTime;
      processed++;

      console.log(`✅ File processed successfully: ${file.name} (${processingTime}ms)`);

      // Update status - completed
      io.emit('processing_update', {
        jobId,
        current: processed + failed,
        total,
        filename: file.name,
        status: 'completed',
        processingTime,
        percentage: Math.round(((processed + failed) / total) * 100)
      });

      processedFiles.push({
        originalName: file.name,
        processedName: outputFilename,
        processingTime,
        status: 'completed'
      });

    } catch (error) {
      failed++;
      const processingTime = Date.now() - fileStartTime;
      
      console.error(`❌ Failed to process ${file.name}:`, error.message);

      // Update status - failed
      io.emit('processing_update', {
        jobId,
        current: processed + failed,
        total,
        filename: file.name,
        status: 'failed',
        error: error.message,
        processingTime,
        percentage: Math.round(((processed + failed) / total) * 100)
      });

      processedFiles.push({
        originalName: file.name,
        status: 'failed',
        error: error.message,
        processingTime
      });
    }
  }

  const totalTime = Date.now() - startTime;
  
  console.log(`🏁 Processing job ${jobId} completed:`, {
    total,
    processed,
    failed,
    totalTime: `${totalTime}ms`
  });

  // Emit completion event
  io.emit('processing_completed', {
    jobId,
    total,
    processed,
    failed,
    success: failed === 0,
    totalTime,
    files: processedFiles,
    timestamp: new Date().toISOString()
  });

  // Clean up uploaded files after delay
  setTimeout(async () => {
    console.log('🧹 Cleaning up uploaded files...');
    for (const file of files) {
      try {
        const filePath = path.join(__dirname, '../uploads', file.id);
        if (await fs.pathExists(filePath)) {
          await fs.remove(filePath);
        }
      } catch (error) {
        console.error('Error cleaning up file:', error);
      }
    }
    console.log('✅ Cleanup completed');
  }, 10000); // 10 seconds delay
}

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('🚨 Express error:', error);
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 100MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Please upload fewer files at once.'
      });
    }
  }

  res.status(500).json({
    success: false,
    message: error.message || 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// ==================== SERVER STARTUP ====================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Ensure directories exist
    await ensureDirectories();
    
    // Start server
    server.listen(PORT, () => {
      console.log('🚀 =====================================');
      console.log(`🚀 DOCX Processor Backend Started!`);
      console.log(`🚀 Server: http://localhost:${PORT}`);
      console.log(`🚀 Health: http://localhost:${PORT}/health`);
      console.log(`🚀 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('🚀 =====================================');
    });

    // Initialize file watcher
    try {
      const fileWatcher = new FileWatcher(path.join(__dirname, '../uploads'), io);
      fileWatcher.start();
      console.log('👀 File watcher initialized');
    } catch (error) {
      console.warn('⚠️  File watcher failed to start:', error.message);
    }

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('📴 SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('📴 Process terminated');
  });
});

process.on('unhandledRejection', (err, promise) => {
  console.error('🚨 Unhandled Promise Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('🚨 Uncaught Exception:', err);
  process.exit(1);
});

// Start the server
startServer();

module.exports = server;