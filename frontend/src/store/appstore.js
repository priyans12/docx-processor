import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAppStore = create(
  persist(
    (set, get) => ({
      // State
      uploadedFiles: [],
      processedFiles: [],
      template: {
        // Cover Page Configuration
        coverPage: {
          enabled: false,
          title: '',
          subtitle: '',
          author: '',
          company: '',
          date: '',
          titleFontSize: 24,
          subtitleFontSize: 16,
          fontFamily: 'Arial',
          textColor: '#000000',
          backgroundColor: '#ffffff',
          layout: 'centered', // centered, top, bottom, left, right
          logo: {
            url: '',
            width: 150,
            height: 75,
            position: 'center',
            maintainAspectRatio: true,
          },
        },
        
        // Advanced Header Configuration
        header: {
          enabled: false,
          scope: 'allPages', // allPages, firstPageOnly, allExceptFirst, evenOddPages
          content: '',
          position: 'left', // left, center, right
          logo: {
            url: '',
            position: 'left',
            verticalAlign: 'top', // top, middle, bottom
            width: 100,
            height: 50,
            maintainAspectRatio: true,
          },
          backgroundColor: '#ffffff',
          textColor: '#000000',
          fontSize: 12,
          fontFamily: 'Arial',
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          padding: {
            top: 10,
            bottom: 10,
            left: 20,
            right: 20,
          },
          spacing: {
            before: 0,
            after: 0,
          },
        },
        
        // Advanced Footer Configuration
        footer: {
          enabled: false,
          scope: 'allPages',
          content: '',
          position: 'center',
          logo: {
            url: '',
            position: 'right',
            verticalAlign: 'bottom',
            width: 80,
            height: 40,
            maintainAspectRatio: true,
          },
          backgroundColor: '#ffffff',
          textColor: '#000000',
          fontSize: 10,
          fontFamily: 'Arial',
          bold: false,
          italic: false,
          underline: false,
          padding: {
            top: 10,
            bottom: 10,
            left: 20,
            right: 20,
          },
          pageNumbers: {
            enabled: true,
            format: 'decimal', // decimal, upperRoman, lowerRoman, upperLetter, lowerLetter
            position: 'center',
            prefix: 'Page ',
            suffix: '',
            fontSize: 10,
            fontFamily: 'Arial',
          },
        },
        
        // Document Settings
        document: {
          margins: {
            top: 72,
            bottom: 72,
            left: 72,
            right: 72,
          },
          pageSize: 'A4',
          orientation: 'portrait',
          lineSpacing: 1.15,
          paragraphSpacing: 6,
          fontFamily: 'Calibri',
          fontSize: 11,
          textColor: '#000000',
          backgroundColor: '#ffffff',
          textAlign: 'left',
          bold: false,
          italic: false,
          underline: false,
          pageNumberStart: 1,
        },
        
        // Watermark Configuration
        watermark: {
          enabled: false,
          type: 'text', // text, image
          text: 'CONFIDENTIAL',
          url: '', // for image watermarks
          fontSize: 48,
          fontFamily: 'Arial',
          color: '#CCCCCC',
          opacity: 0.3,
          rotation: -45,
          width: 200,
          height: 200,
          position: 'center',
        },
        
        // Text Replacements
        replacements: [],
        
        // Processing Options
        removeExistingHeadersFooters: true,
        
        // Metadata
        metadata: {
          author: '',
          title: '',
          subject: '',
          keywords: '',
          description: '',
        },
      },
      
      // Processing State
      progress: {
        current: 0,
        total: 0,
        percentage: 0,
        status: 'idle',
      },
      
      // Statistics
      stats: {
        totalProcessed: 0,
        totalFailed: 0,
        averageProcessingTime: 0,
        lastProcessedDate: null,
      },

      // Actions
      setUploadedFiles: (files) => set({ uploadedFiles: files }),
      
      setProcessedFiles: (files) => set({ processedFiles: files }),
      
      updateTemplate: (path, value) => set((state) => {
        const newTemplate = { ...state.template }
        const keys = path.split('.')
        let current = newTemplate
        
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) {
            current[keys[i]] = {}
          }
          current = current[keys[i]]
        }
        
        current[keys[keys.length - 1]] = value
        return { template: newTemplate }
      }),
      
      updateProgress: (progressData) => set((state) => ({
        progress: {
          ...state.progress,
          ...progressData,
          percentage: progressData.total > 0 
            ? Math.round((progressData.current / progressData.total) * 100)
            : 0
        }
      })),
      
      resetProgress: () => set({
        progress: {
          current: 0,
          total: 0,
          percentage: 0,
          status: 'idle',
        }
      }),
      
      addReplacement: () => set((state) => ({
        template: {
          ...state.template,
          replacements: [
            ...state.template.replacements,
            { find: '', replace: '', caseSensitive: false, wholeWord: false }
          ]
        }
      })),
      
      removeReplacement: (index) => set((state) => ({
        template: {
          ...state.template,
          replacements: state.template.replacements.filter((_, i) => i !== index)
        }
      })),
      
      updateReplacement: (index, field, value) => set((state) => ({
        template: {
          ...state.template,
          replacements: state.template.replacements.map((item, i) => 
            i === index ? { ...item, [field]: value } : item
          )
        }
      })),
      
      // Template Management
      saveTemplate: (name) => {
        const state = get()
        const savedTemplates = JSON.parse(localStorage.getItem('savedTemplates') || '{}')
        savedTemplates[name] = {
          ...state.template,
          savedAt: new Date().toISOString(),
          name
        }
        localStorage.setItem('savedTemplates', JSON.stringify(savedTemplates))
        return true
      },
      
      loadTemplate: (name) => {
        const savedTemplates = JSON.parse(localStorage.getItem('savedTemplates') || '{}')
        if (savedTemplates[name]) {
          set({ template: savedTemplates[name] })
          return true
        }
        return false
      },
      
      getSavedTemplates: () => {
        const savedTemplates = JSON.parse(localStorage.getItem('savedTemplates') || '{}')
        return Object.values(savedTemplates)
      },
      
      deleteTemplate: (name) => {
        const savedTemplates = JSON.parse(localStorage.getItem('savedTemplates') || '{}')
        delete savedTemplates[name]
        localStorage.setItem('savedTemplates', JSON.stringify(savedTemplates))
        return true
      },
      
      // Statistics
      updateStats: (processingData) => set((state) => ({
        stats: {
          ...state.stats,
          totalProcessed: state.stats.totalProcessed + (processingData.processed || 0),
          totalFailed: state.stats.totalFailed + (processingData.failed || 0),
          lastProcessedDate: new Date().toISOString(),
          averageProcessingTime: processingData.averageTime || state.stats.averageProcessingTime,
        }
      })),
      
      // Reset all data
      resetAll: () => set({
        uploadedFiles: [],
        processedFiles: [],
        progress: {
          current: 0,
          total: 0,
          percentage: 0,
          status: 'idle',
        }
      }),
    }),
    {
      name: 'enterprise-docx-processor-store',
      partialize: (state) => ({
        template: state.template,
        stats: state.stats,
      }),
    }
  )
)