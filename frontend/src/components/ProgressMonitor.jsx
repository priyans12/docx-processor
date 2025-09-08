import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  FileText, 
  Zap, 
  AlertCircle,
  Download,
  RefreshCw
} from 'lucide-react'

const ProgressMonitor = ({ progress, isProcessing }) => {
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState(0)

  useEffect(() => {
    let interval = null
    if (isProcessing) {
      interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1)
      }, 1000)
    } else {
      setTimeElapsed(0)
    }
    return () => clearInterval(interval)
  }, [isProcessing])

  useEffect(() => {
    if (progress && progress.current > 0 && timeElapsed > 0) {
      const avgTimePerFile = timeElapsed / progress.current
      const remaining = (progress.total - progress.current) * avgTimePerFile
      setEstimatedTimeRemaining(Math.ceil(remaining))
    }
  }, [progress, timeElapsed])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />
      case 'processing':
        return <RefreshCw className="h-5 w-5 text-blue-500 animate-spin" />
      default:
        return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      case 'processing':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (!progress && !isProcessing) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-16"
      >
        <div className="card max-w-md mx-auto">
          <Zap className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Processing Active
          </h3>
          <p className="text-gray-600">
            Upload files and configure your template to start processing
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Processing Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          {isProcessing ? 'Processing Files' : 'Processing Complete'}
        </h2>
        <p className="text-gray-600">
          {isProcessing 
            ? 'Your files are being processed. Please wait...'
            : 'All files have been processed successfully!'
          }
        </p>
      </motion.div>

      {/* Overall Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Overall Progress</h3>
          <div className="flex items-center space-x-4">
            {isProcessing && (
              <div className="flex items-center space-x-2 text-blue-600">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span className="text-sm font-medium">Processing...</span>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>
              {progress?.current || 0} of {progress?.total || 0} files processed
            </span>
            <span>{Math.round(progress?.percentage || 0)}%</span>
          </div>
          <div className="progress-bar">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progress?.percentage || 0}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <FileText className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-900">{progress?.total || 0}</p>
            <p className="text-sm text-blue-600">Total Files</p>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-900">{progress?.processed || 0}</p>
            <p className="text-sm text-green-600">Completed</p>
          </div>
          
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <XCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-red-900">{progress?.failed || 0}</p>
            <p className="text-sm text-red-600">Failed</p>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <Clock className="h-8 w-8 text-gray-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {isProcessing ? formatTime(timeElapsed) : 'Done'}
            </p>
            <p className="text-sm text-gray-600">
              {isProcessing ? 'Time Elapsed' : 'Processing Time'}
            </p>
          </div>
        </div>

        {/* Time Estimates */}
        {isProcessing && estimatedTimeRemaining > 0 && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-blue-800 font-medium">
                Estimated time remaining:
              </span>
              <span className="text-blue-600 font-mono">
                {formatTime(estimatedTimeRemaining)}
              </span>
            </div>
          </div>
        )}
      </motion.div>

      {/* File Details */}
      {progress && progress.files && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-6">File Details</h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {progress.files?.map((file, index) => (
                <motion.div
                  key={file.filename || index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all duration-200 ${
                    file.status === 'completed' ? 'border-green-200 bg-green-50' :
                    file.status === 'failed' ? 'border-red-200 bg-red-50' :
                    file.status === 'processing' ? 'border-blue-200 bg-blue-50' :
                    'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(file.status)}
                    <div>
                      <p className="font-medium text-gray-900">
                        {file.filename || `File ${index + 1}`}
                      </p>
                      {file.error && (
                        <p className="text-sm text-red-600 mt-1">
                          Error: {file.error}
                        </p>
                      )}
                      {file.processingTime && (
                        <p className="text-sm text-gray-500 mt-1">
                          Processed in {(file.processingTime / 1000).toFixed(1)}s
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(file.status)}`}>
                    {file.status || 'pending'}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Success Actions */}
      {!isProcessing && progress?.status === 'completed' && progress?.processed > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card bg-gradient-to-r from-green-50 to-blue-50 border-green-200"
        >
          <div className="text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Processing Complete! 🎉
            </h3>
            <p className="text-gray-600 mb-6">
              {progress.processed} files have been successfully processed and are ready for download.
            </p>
            
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => window.location.href = '/api/download-all'}
                className="btn-success flex items-center space-x-2"
              >
                <Download className="h-5 w-5" />
                <span>Download All Files</span>
              </button>
              
              <button
                onClick={() => window.location.reload()}
                className="btn-secondary flex items-center space-x-2"
              >
                <RefreshCw className="h-5 w-5" />
                <span>Process More Files</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Error State */}
      {!isProcessing && progress?.failed > 0 && progress?.processed === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card bg-red-50 border-red-200"
        >
          <div className="text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Processing Failed
            </h3>
            <p className="text-gray-600 mb-6">
              Unfortunately, all files failed to process. Please check the file details above for specific errors.
            </p>
            
            <button
              onClick={() => window.location.reload()}
              className="btn-danger flex items-center space-x-2 mx-auto"
            >
              <RefreshCw className="h-5 w-5" />
              <span>Try Again</span>
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default ProgressMonitor