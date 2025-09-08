import React from 'react'
import { motion } from 'framer-motion'
import { FileText, Upload, Settings, Download, Clock, CheckCircle } from 'lucide-react'

const Dashboard = ({ uploadedFiles, processedFiles, isProcessing, onNavigate }) => {
  const stats = [
    {
      label: 'Files Uploaded',
      value: uploadedFiles.length,
      icon: Upload,
      color: 'bg-blue-500',
      action: () => onNavigate('upload')
    },
    {
      label: 'Files Processed',
      value: processedFiles.length,
      icon: CheckCircle,
      color: 'bg-green-500',
      action: () => onNavigate('results')
    },
    {
      label: 'Currently Processing',
      value: isProcessing ? 'Yes' : 'No',
      icon: Clock,
      color: isProcessing ? 'bg-yellow-500' : 'bg-gray-400',
      action: () => onNavigate('progress')
    },
    {
      label: 'Ready for Download',
      value: processedFiles.filter(f => f.name.endsWith('.docx')).length,
      icon: Download,
      color: 'bg-purple-500',
      action: () => onNavigate('results')
    }
  ]

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to DOCX Processor
        </h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Transform your documents with professional headers, footers, logos, and custom styling. 
          Process hundreds of files in seconds with our powerful bulk processing engine.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={stat.action}
            className="card cursor-pointer hover:scale-105 transform transition-all duration-200"
          >
            <div className="flex items-center">
              <div className={`${stat.color} p-3 rounded-lg mr-4`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card"
      >
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => onNavigate('upload')}
            className="p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 group"
          >
            <Upload className="h-8 w-8 text-gray-400 group-hover:text-primary-500 mx-auto mb-3" />
            <h4 className="font-medium text-gray-900 mb-2">Upload Files</h4>
            <p className="text-sm text-gray-600">
              Upload DOCX files for bulk processing
            </p>
          </button>

          <button
            onClick={() => onNavigate('template')}
            className="p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 group"
          >
            <Settings className="h-8 w-8 text-gray-400 group-hover:text-primary-500 mx-auto mb-3" />
            <h4 className="font-medium text-gray-900 mb-2">Build Template</h4>
            <p className="text-sm text-gray-600">
              Configure headers, footers, and styling
            </p>
          </button>

          <button
            onClick={() => onNavigate('results')}
            className="p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 group"
          >
            <Download className="h-8 w-8 text-gray-400 group-hover:text-primary-500 mx-auto mb-3" />
            <h4 className="font-medium text-gray-900 mb-2">Download Results</h4>
            <p className="text-sm text-gray-600">
              Download your processed files
            </p>
          </button>
        </div>
      </motion.div>

      {/* Recent Activity */}
      {(uploadedFiles.length > 0 || processedFiles.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card"
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h3>
          <div className="space-y-4">
            {uploadedFiles.slice(0, 3).map((file, index) => (
              <div key={index} className="flex items-center p-3 bg-blue-50 rounded-lg">
                <FileText className="h-5 w-5 text-blue-600 mr-3" />
                <span className="text-sm text-gray-700">Uploaded: {file.name}</span>
              </div>
            ))}
            {processedFiles.slice(0, 3).map((file, index) => (
              <div key={index} className="flex items-center p-3 bg-green-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
                <span className="text-sm text-gray-700">Processed: {file.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default Dashboard