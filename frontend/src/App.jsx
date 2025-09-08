import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { io } from 'socket.io-client'

// Components
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import FileUploader from './components/FileUploader'
import TemplateBuilder from './components/TemplateBuilder'
import ProgressMonitor from './components/ProgressMonitor'
import ProcessedFiles from './components/ProcessedFiles'

// Store
import { useAppStore } from './store/appStore'

// Initialize socket connection
const socket = io('http://localhost:5000')

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isProcessing, setIsProcessing] = useState(false)
  const [jobProgress, setJobProgress] = useState(null)
  
  const {
    uploadedFiles = [], // Default to empty array
    template,
    processedFiles = [], // Default to empty array
    setUploadedFiles,
    setProcessedFiles,
    updateProgress
  } = useAppStore()

  useEffect(() => {
    // Socket event listeners
    socket.on('connect', () => {
      console.log('Connected to server')
      toast.success('Connected to server')
    })

    socket.on('processing_started', (data) => {
      setIsProcessing(true)
      setJobProgress({ ...data, current: 0, status: 'started' })
      toast.success('Processing started!')
    })

    socket.on('processing_update', (data) => {
      setJobProgress(prev => ({ ...prev, ...data }))
      updateProgress(data)
    })

    socket.on('processing_completed', (data) => {
      setIsProcessing(false)
      setJobProgress({ ...data, status: 'completed' })
      
      if (data.success) {
        toast.success(`Processing completed! ${data.processed}/${data.total} files processed successfully`)
        fetchProcessedFiles()
      } else {
        toast.error(`Processing failed! ${data.failed} files failed`)
      }
    })

    socket.on('file_added', (data) => {
      toast.info(`New file detected: ${data.name}`)
    })

    socket.on('disconnect', () => {
      console.log('Disconnected from server')
      toast.error('Connection lost')
    })

    // Fetch processed files on mount
    fetchProcessedFiles()

    return () => {
      socket.off('connect')
      socket.off('processing_started')
      socket.off('processing_update')
      socket.off('processing_completed')
      socket.off('file_added')
      socket.off('disconnect')
    }
  }, [updateProgress])

  const fetchProcessedFiles = async () => {
    try {
      const response = await fetch('/api/processed')
      const data = await response.json()
      if (data.success) {
        setProcessedFiles(data.files || [])
      }
    } catch (error) {
      console.error('Error fetching processed files:', error)
    }
  }

  const handleFilesUploaded = (files) => {
    setUploadedFiles(files || [])
    toast.success(`${(files || []).length} files uploaded successfully`)
  }

  const handleProcessFiles = async () => {
    if (!uploadedFiles || uploadedFiles.length === 0) {
      toast.error('Please upload files first')
      return
    }

    if (!template.header.enabled && !template.footer.enabled) {
      toast.error('Please configure at least header or footer')
      return
    }

    try {
      const response = await fetch('/api/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          files: uploadedFiles,
          template: template
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setActiveTab('progress')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      console.error('Error starting processing:', error)
      toast.error('Failed to start processing')
    }
  }

  return (
    <div className="min-h-screen animated-bg">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="flex space-x-1 glass p-1 rounded-xl mb-8">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'upload', label: 'Upload Files', icon: '📁' },
            { id: 'template', label: 'Template Builder', icon: '🎨' },
            { id: 'progress', label: 'Progress', icon: '⚡' },
            { id: 'results', label: 'Results', icon: '✅' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'tab-active'
                  : 'tab-inactive'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'dashboard' && (
              <Dashboard 
                uploadedFiles={uploadedFiles}
                processedFiles={processedFiles}
                isProcessing={isProcessing}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'upload' && (
              <FileUploader 
                onFilesUploaded={handleFilesUploaded}
                uploadedFiles={uploadedFiles}
              />
            )}

            {activeTab === 'template' && (
              <TemplateBuilder 
                onProcessFiles={handleProcessFiles}
                isProcessing={isProcessing}
                hasFiles={uploadedFiles && uploadedFiles.length > 0}
              />
            )}

            {activeTab === 'progress' && (
              <ProgressMonitor 
                progress={jobProgress}
                isProcessing={isProcessing}
              />
            )}

            {activeTab === 'results' && (
              <ProcessedFiles 
                files={processedFiles}
                onRefresh={fetchProcessedFiles}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Floating Action Button */}
        {uploadedFiles && uploadedFiles.length > 0 && !isProcessing && activeTab !== 'progress' && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleProcessFiles}
            className="fixed bottom-8 right-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-full shadow-2xl font-semibold flex items-center space-x-2 hover:shadow-3xl transition-all duration-200 animate-glow"
          >
            <span>⚡</span>
            <span>Process {uploadedFiles.length} Files</span>
          </motion.button>
        )}
      </div>
    </div>
  )
}

export default App