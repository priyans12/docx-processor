import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, File, X, FileText, AlertCircle } from 'lucide-react'
import { toast } from 'react-hot-toast'

const FileUploader = ({ onFilesUploaded, uploadedFiles = [] }) => {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return

    setIsUploading(true)
    setUploadProgress(0)

    const formData = new FormData()
    acceptedFiles.forEach(file => {
      formData.append('files', file)
    })

    try {
      const xhr = new XMLHttpRequest()
      
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100)
          setUploadProgress(progress)
        }
      })

      xhr.onload = () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText)
          if (response.success) {
            onFilesUploaded(response.files)
            toast.success(`${response.files.length} files uploaded successfully`)
          } else {
            toast.error(response.message)
          }
        } else {
          toast.error('Upload failed')
        }
        setIsUploading(false)
        setUploadProgress(0)
      }

      xhr.onerror = () => {
        toast.error('Upload failed')
        setIsUploading(false)
        setUploadProgress(0)
      }

      xhr.open('POST', '/api/upload')
      xhr.send(formData)

    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Upload failed')
      setIsUploading(false)
      setUploadProgress(0)
    }
  }, [onFilesUploaded])

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject,
    rejectedFiles
  } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    multiple: true,
    disabled: isUploading
  })

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // Ensure uploadedFiles is always an array
  const safeUploadedFiles = Array.isArray(uploadedFiles) ? uploadedFiles : []

  return (
    <div className="space-y-8">
      {/* Upload Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h2 className="text-2xl font-bold text-white mb-6">Upload DOCX Files</h2>
        
        <div
          {...getRootProps()}
          className={`dropzone ${
            isDragActive ? 'dropzone-active' : ''
          } ${isDragReject ? 'dropzone-reject' : ''} ${
            isUploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center">
            <motion.div
              animate={{ 
                y: isDragActive ? -10 : 0,
                scale: isDragActive ? 1.1 : 1
              }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Upload className={`h-16 w-16 mb-4 ${
                isDragActive ? 'text-blue-400' : 'text-white/60'
              }`} />
            </motion.div>
            
            {isUploading ? (
              <div className="text-center">
                <p className="text-lg font-medium text-white mb-2">
                  Uploading files...
                </p>
                <div className="w-64 bg-white/20 rounded-full h-3 mb-2 backdrop-blur-sm">
                  <div 
                    className="bg-gradient-to-r from-blue-400 to-purple-500 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-white/80">{uploadProgress}% complete</p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-lg font-medium text-white mb-2">
                  {isDragActive ? 'Drop files here' : 'Drag & drop DOCX files here'}
                </p>
                <p className="text-white/70 mb-4">
                  or click to browse files
                </p>
                <button 
                  type="button"
                  className="btn-primary"
                  disabled={isUploading}
                >
                  Choose Files
                </button>
              </div>
            )}
          </div>
        </div>

        {/* File Format Info */}
        <div className="mt-4 p-4 bg-blue-500/20 rounded-lg backdrop-blur-sm border border-blue-400/30">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-blue-400 mr-2" />
            <p className="text-sm text-white/90">
              <strong>Supported format:</strong> DOCX files only. Maximum file size: 100MB per file.
            </p>
          </div>
        </div>

        {/* Rejected Files */}
        {rejectedFiles && rejectedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 p-4 bg-red-500/20 rounded-lg backdrop-blur-sm border border-red-400/30"
          >
            <h4 className="text-red-400 font-medium mb-2">Rejected Files:</h4>
            {rejectedFiles.map((file, index) => (
              <p key={index} className="text-sm text-red-300">
                {file.file.name} - {file.errors[0]?.message}
              </p>
            ))}
          </motion.div>
        )}
      </motion.div>

      {/* Uploaded Files List */}
      {safeUploadedFiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white">
              Uploaded Files ({safeUploadedFiles.length})
            </h3>
            <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-medium border border-green-400/30">
              Ready for Processing
            </span>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {safeUploadedFiles.map((file, index) => (
                <motion.div
                  key={file.id || index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-white/10 rounded-lg hover:bg-white/20 transition-colors backdrop-blur-sm border border-white/20"
                >
                  <div className="flex items-center">
                    <FileText className="h-5 w-5 text-blue-400 mr-3" />
                    <div>
                      <p className="font-medium text-white">{file.name}</p>
                      <p className="text-sm text-white/60">
                        {formatFileSize(file.size || 0)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-xs font-medium border border-blue-400/30">
                      DOCX
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="mt-6 p-4 bg-blue-500/20 rounded-lg backdrop-blur-sm border border-blue-400/30">
            <div className="flex justify-between items-center">
              <span className="text-blue-400 font-medium">
                Total: {safeUploadedFiles.length} files
              </span>
              <span className="text-blue-300 text-sm">
                {formatFileSize(safeUploadedFiles.reduce((sum, file) => sum + (file.size || 0), 0))}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default FileUploader