import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Settings, 
  Image, 
  Type, 
  Palette, 
  Layout, 
  FileText,
  Upload,
  Eye,
  Play,
  BookOpen,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  RotateCcw,
  Maximize2
} from 'lucide-react'
import { ChromePicker } from 'react-color'
import { toast } from 'react-hot-toast'
import { useAppStore } from '../store/appStore'

const EnhancedTemplateBuilder = ({ onProcessFiles, isProcessing, hasFiles }) => {
  const { template, updateTemplate, addReplacement, removeReplacement, updateReplacement } = useAppStore()
  const [activeSection, setActiveSection] = useState('coverpage')
  const [showColorPicker, setShowColorPicker] = useState(null)
  const [isUploadingLogo, setIsUploadingLogo] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)

  const sections = [
    { id: 'coverpage', label: 'Cover Page', icon: BookOpen },
    { id: 'header', label: 'Header', icon: Layout },
    { id: 'footer', label: 'Footer', icon: Layout },
    { id: 'document', label: 'Document', icon: FileText },
    { id: 'watermark', label: 'Watermark', icon: Image },
    { id: 'replacements', label: 'Text Replace', icon: Type }
  ]

  const fontFamilies = [
    'Arial', 'Calibri', 'Times New Roman', 'Helvetica', 'Georgia', 
    'Verdana', 'Comic Sans MS', 'Impact', 'Lucida Console', 'Tahoma',
    'Trebuchet MS', 'Century Gothic', 'Franklin Gothic Medium'
  ]

  const pageSizes = [
    { value: 'A4', label: 'A4 (210 × 297 mm)' },
    { value: 'Letter', label: 'Letter (8.5 × 11 in)' },
    { value: 'Legal', label: 'Legal (8.5 × 14 in)' },
    { value: 'A3', label: 'A3 (297 × 420 mm)' },
    { value: 'A5', label: 'A5 (148 × 210 mm)' }
  ]

  const scopeOptions = [
    { value: 'allPages', label: 'All Pages' },
    { value: 'firstPageOnly', label: 'First Page Only' },
    { value: 'allExceptFirst', label: 'All Except First' },
    { value: 'evenOddPages', label: 'Even/Odd Pages' }
  ]

  const positionOptions = [
    { value: 'left', label: 'Left', icon: AlignLeft },
    { value: 'center', label: 'Center', icon: AlignCenter },
    { value: 'right', label: 'Right', icon: AlignRight }
  ]

  const verticalAlignOptions = [
    { value: 'top', label: 'Top' },
    { value: 'middle', label: 'Middle' },
    { value: 'bottom', label: 'Bottom' }
  ]

  const handleLogoUpload = async (file, section) => {
    if (!file) return

    setIsUploadingLogo(true)
    const formData = new FormData()
    formData.append('logo', file)

    try {
      const response = await fetch('/api/upload-logo', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()
      
      if (data.success) {
        updateTemplate(`${section}.logo.url`, data.logoUrl)
        toast.success('Logo uploaded successfully')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      console.error('Logo upload error:', error)
      toast.error('Failed to upload logo')
    } finally {
      setIsUploadingLogo(false)
    }
  }

  const ColorPickerButton = ({ color, onChange, label }) => (
    <div className="relative">
      <label className="block text-sm font-medium text-white mb-2">{label}</label>
      <button
        onClick={() => setShowColorPicker(showColorPicker === label ? null : label)}
        className="w-full h-12 rounded-xl border border-white/20 flex items-center px-3 space-x-3 backdrop-blur-sm hover:border-white/40 transition-colors"
        style={{ backgroundColor: color }}
      >
        <div className="w-6 h-6 rounded border border-white/30" style={{ backgroundColor: color }}></div>
        <span className="text-sm font-mono text-white">{color}</span>
      </button>
      
      {showColorPicker === label && (
        <div className="absolute top-full left-0 z-50 mt-2">
          <div className="fixed inset-0" onClick={() => setShowColorPicker(null)}></div>
          <ChromePicker
            color={color}
            onChange={(color) => onChange(color.hex)}
          />
        </div>
      )}
    </div>
  )

  const FormattingControls = ({ config, section, updatePath }) => (
    <div className="space-y-4">
      {/* Text Formatting */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => updateTemplate(`${updatePath}.bold`, !config.bold)}
          className={`p-2 rounded-lg transition-colors ${
            config.bold ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'
          }`}
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          onClick={() => updateTemplate(`${updatePath}.italic`, !config.italic)}
          className={`p-2 rounded-lg transition-colors ${
            config.italic ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'
          }`}
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          onClick={() => updateTemplate(`${updatePath}.underline`, !config.underline)}
          className={`p-2 rounded-lg transition-colors ${
            config.underline ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'
          }`}
        >
          <Underline className="h-4 w-4" />
        </button>
      </div>

      {/* Position Controls */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">Text Position</label>
        <div className="flex space-x-2">
          {positionOptions.map(option => (
            <button
              key={option.value}
              onClick={() => updateTemplate(`${updatePath}.position`, option.value)}
              className={`flex-1 p-3 rounded-lg border transition-colors ${
                config.position === option.value
                  ? 'bg-blue-500 border-blue-400 text-white'
                  : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'
              }`}
            >
              <option.icon className="h-4 w-4 mx-auto" />
              <span className="text-xs mt-1 block">{option.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  const LogoControls = ({ logoConfig, section }) => (
    <div className="space-y-4">
      {/* Logo Upload */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">{section} Logo</label>
        <div className="flex items-center space-x-4">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleLogoUpload(e.target.files[0], section)}
            className="hidden"
            id={`${section}-logo`}
          />
          <label
            htmlFor={`${section}-logo`}
            className="btn-secondary cursor-pointer flex items-center space-x-2"
          >
            <Upload className="h-4 w-4" />
            <span>{isUploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
          </label>
          
          {logoConfig.url && (
            <div className="flex items-center space-x-2">
              <img
                src={`http://localhost:5000${logoConfig.url}`}
                alt={`${section} logo`}
                className="h-8 w-8 object-contain rounded border border-white/20"
              />
              <span className="text-sm text-green-400">✓ Logo uploaded</span>
            </div>
          )}
        </div>
      </div>

      {/* Logo Settings */}
      {logoConfig.url && (
        <div className="space-y-4">
          {/* Size Controls */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Width (px)</label>
              <input
                type="number"
                value={logoConfig.width || 100}
                onChange={(e) => updateTemplate(`${section}.logo.width`, parseInt(e.target.value))}
                className="input-light w-full"
                min="10"
                max="500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">Height (px)</label>
              <input
                type="number"
                value={logoConfig.height || 50}
                onChange={(e) => updateTemplate(`${section}.logo.height`, parseInt(e.target.value))}
                className="input-light w-full"
                min="10"
                max="500"
              />
            </div>
          </div>

          {/* Aspect Ratio Control */}
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id={`${section}-aspect-ratio`}
              checked={logoConfig.maintainAspectRatio !== false}
              onChange={(e) => updateTemplate(`${section}.logo.maintainAspectRatio`, e.target.checked)}
              className="rounded border-white/20 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor={`${section}-aspect-ratio`} className="text-sm text-white">
              Maintain aspect ratio
            </label>
          </div>

          {/* Position Controls */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Horizontal Position</label>
              <select
                value={logoConfig.position || 'left'}
                onChange={(e) => updateTemplate(`${section}.logo.position`, e.target.value)}
                className="input-light w-full"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">Vertical Position</label>
              <select
                value={logoConfig.verticalAlign || 'top'}
                onChange={(e) => updateTemplate(`${section}.logo.verticalAlign`, e.target.value)}
                className="input-light w-full"
              >
                {verticalAlignOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  const renderCoverPageSection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-white">Cover Page Configuration</h3>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={template.coverPage?.enabled || false}
            onChange={(e) => updateTemplate('coverPage.enabled', e.target.checked)}
            className="rounded border-white/20 text-blue-600 focus:ring-blue-500"
          />
          <span className="ml-2 text-sm text-white">Enable Cover Page</span>
        </label>
      </div>

      {template.coverPage?.enabled && (
        <div className="space-y-6">
          {/* Cover Page Title */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Document Title</label>
            <input
              type="text"
              value={template.coverPage?.title || ''}
              onChange={(e) => updateTemplate('coverPage.title', e.target.value)}
              placeholder="Enter document title..."
              className="input-light w-full"
            />
          </div>

          {/* Subtitle */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Subtitle</label>
            <input
              type="text"
              value={template.coverPage?.subtitle || ''}
              onChange={(e) => updateTemplate('coverPage.subtitle', e.target.value)}
              placeholder="Enter subtitle..."
              className="input-light w-full"
            />
          </div>

          {/* Author Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Author</label>
              <input
                type="text"
                value={template.coverPage?.author || ''}
                onChange={(e) => updateTemplate('coverPage.author', e.target.value)}
                placeholder="Author name..."
                className="input-light w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">Date</label>
              <input
                type="date"
                value={template.coverPage?.date || ''}
                onChange={(e) => updateTemplate('coverPage.date', e.target.value)}
                className="input-light w-full"
              />
            </div>
          </div>

          {/* Company/Organization */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Company/Organization</label>
            <input
              type="text"
              value={template.coverPage?.company || ''}
              onChange={(e) => updateTemplate('coverPage.company', e.target.value)}
              placeholder="Company or organization name..."
              className="input-light w-full"
            />
          </div>

          {/* Cover Page Logo */}
          <LogoControls 
            logoConfig={template.coverPage?.logo || {}}
            section="coverPage"
          />

          {/* Typography */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Title Font Size</label>
              <input
                type="number"
                value={template.coverPage?.titleFontSize || 24}
                onChange={(e) => updateTemplate('coverPage.titleFontSize', parseInt(e.target.value))}
                className="input-light w-full"
                min="12"
                max="72"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">Subtitle Font Size</label>
              <input
                type="number"
                value={template.coverPage?.subtitleFontSize || 16}
                onChange={(e) => updateTemplate('coverPage.subtitleFontSize', parseInt(e.target.value))}
                className="input-light w-full"
                min="8"
                max="48"
              />
            </div>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-4">
            <ColorPickerButton
              color={template.coverPage?.backgroundColor || '#ffffff'}
              onChange={(color) => updateTemplate('coverPage.backgroundColor', color)}
              label="Background Color"
            />
            <ColorPickerButton
              color={template.coverPage?.textColor || '#000000'}
              onChange={(color) => updateTemplate('coverPage.textColor', color)}
              label="Text Color"
            />
          </div>

          {/* Layout Options */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Layout Style</label>
            <select
              value={template.coverPage?.layout || 'centered'}
              onChange={(e) => updateTemplate('coverPage.layout', e.target.value)}
              className="input-light w-full"
            >
              <option value="centered">Centered</option>
              <option value="top">Top Aligned</option>
              <option value="bottom">Bottom Aligned</option>
              <option value="left">Left Aligned</option>
              <option value="right">Right Aligned</option>
            </select>
          </div>
        </div>
      )}
    </div>
  )

  const renderHeaderSection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-white">Header Configuration</h3>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={template.header?.enabled || false}
            onChange={(e) => updateTemplate('header.enabled', e.target.checked)}
            className="rounded border-white/20 text-blue-600 focus:ring-blue-500"
          />
          <span className="ml-2 text-sm text-white">Enable Header</span>
        </label>
      </div>

      {template.header?.enabled && (
        <div className="space-y-6">
          {/* Header Scope */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Apply Header To</label>
            <select
              value={template.header?.scope || 'allPages'}
              onChange={(e) => updateTemplate('header.scope', e.target.value)}
              className="input-light w-full"
            >
              {scopeOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          {/* Header Content */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Header Text</label>
            <textarea
              value={template.header?.content || ''}
              onChange={(e) => updateTemplate('header.content', e.target.value)}
              placeholder="Enter header text..."
              className="input-light w-full h-24 resize-none"
            />
          </div>

          {/* Text Formatting */}
          <FormattingControls 
            config={template.header || {}}
            section="header"
            updatePath="header"
          />

          {/* Logo Controls */}
          <LogoControls 
            logoConfig={template.header?.logo || {}}
            section="header"
          />

          {/* Typography */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Font Family</label>
              <select
                value={template.header?.fontFamily || 'Arial'}
                onChange={(e) => updateTemplate('header.fontFamily', e.target.value)}
                className="input-light w-full"
              >
                {fontFamilies.map(font => (
                  <option key={font} value={font}>{font}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">Font Size</label>
              <input
                type="number"
                value={template.header?.fontSize || 12}
                onChange={(e) => updateTemplate('header.fontSize', parseInt(e.target.value))}
                className="input-light w-full"
                min="8"
                max="72"
              />
            </div>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-4">
            <ColorPickerButton
              color={template.header?.backgroundColor || '#ffffff'}
              onChange={(color) => updateTemplate('header.backgroundColor', color)}
              label="Background Color"
            />
            <ColorPickerButton
              color={template.header?.textColor || '#000000'}
              onChange={(color) => updateTemplate('header.textColor', color)}
              label="Text Color"
            />
          </div>

          {/* Padding Controls */}
          <div>
            <label className="block text-sm font-medium text-white mb-3">
              Padding <span className="text-white/60">(points)</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              <input
                type="number"
                placeholder="Top"
                value={template.header?.padding?.top || 10}
                onChange={(e) => updateTemplate('header.padding.top', parseInt(e.target.value))}
                className="input-light text-center"
              />
              <input
                type="number"
                placeholder="Right"
                value={template.header?.padding?.right || 20}
                onChange={(e) => updateTemplate('header.padding.right', parseInt(e.target.value))}
                className="input-light text-center"
              />
              <input
                type="number"
                placeholder="Bottom"
                value={template.header?.padding?.bottom || 10}
                onChange={(e) => updateTemplate('header.padding.bottom', parseInt(e.target.value))}
                className="input-light text-center"
              />
              <input
                type="number"
                placeholder="Left"
                value={template.header?.padding?.left || 20}
                onChange={(e) => updateTemplate('header.padding.left', parseInt(e.target.value))}
                className="input-light text-center"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )

  const renderFooterSection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-white">Footer Configuration</h3>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={template.footer?.enabled || false}
            onChange={(e) => updateTemplate('footer.enabled', e.target.checked)}
            className="rounded border-white/20 text-blue-600 focus:ring-blue-500"
          />
          <span className="ml-2 text-sm text-white">Enable Footer</span>
        </label>
      </div>

      {template.footer?.enabled && (
        <div className="space-y-6">
          {/* Footer Scope */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Apply Footer To</label>
            <select
              value={template.footer?.scope || 'allPages'}
              onChange={(e) => updateTemplate('footer.scope', e.target.value)}
              className="input-light w-full"
            >
              {scopeOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          {/* Footer Content */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Footer Text</label>
            <textarea
              value={template.footer?.content || ''}
              onChange={(e) => updateTemplate('footer.content', e.target.value)}
              placeholder="Enter footer text..."
              className="input-light w-full h-24 resize-none"
            />
          </div>

          {/* Page Numbers */}
          <div className="space-y-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={template.footer?.pageNumbers?.enabled || false}
                onChange={(e) => updateTemplate('footer.pageNumbers.enabled', e.target.checked)}
                className="rounded border-white/20 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-white">Include Page Numbers</span>
            </label>

            {template.footer?.pageNumbers?.enabled && (
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Format</label>
                  <select
                    value={template.footer?.pageNumbers?.format || 'decimal'}
                    onChange={(e) => updateTemplate('footer.pageNumbers.format', e.target.value)}
                    className="input-light w-full"
                  >
                    <option value="decimal">1, 2, 3...</option>
                    <option value="upperRoman">I, II, III...</option>
                    <option value="lowerRoman">i, ii, iii...</option>
                    <option value="upperLetter">A, B, C...</option>
                    <option value="lowerLetter">a, b, c...</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Prefix</label>
                  <input
                    type="text"
                    value={template.footer?.pageNumbers?.prefix || ''}
                    onChange={(e) => updateTemplate('footer.pageNumbers.prefix', e.target.value)}
                    placeholder="Page "
                    className="input-light w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Suffix</label>
                  <input
                    type="text"
                    value={template.footer?.pageNumbers?.suffix || ''}
                    onChange={(e) => updateTemplate('footer.pageNumbers.suffix', e.target.value)}
                    placeholder=" of {total}"
                    className="input-light w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Similar formatting controls as header */}
          <FormattingControls 
            config={template.footer || {}}
            section="footer"
            updatePath="footer"
          />

          <LogoControls 
            logoConfig={template.footer?.logo || {}}
            section="footer"
          />
        </div>
      )}
    </div>
  )

  const renderWatermarkSection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-white">Watermark Configuration</h3>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={template.watermark?.enabled || false}
            onChange={(e) => updateTemplate('watermark.enabled', e.target.checked)}
            className="rounded border-white/20 text-blue-600 focus:ring-blue-500"
          />
          <span className="ml-2 text-sm text-white">Enable Watermark</span>
        </label>
      </div>

      {template.watermark?.enabled && (
        <div className="space-y-6">
          {/* Watermark Type */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Watermark Type</label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="watermarkType"
                  value="text"
                  checked={template.watermark?.type === 'text'}
                  onChange={(e) => updateTemplate('watermark.type', e.target.value)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-white">Text</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="watermarkType"
                  value="image"
                  checked={template.watermark?.type === 'image'}
                  onChange={(e) => updateTemplate('watermark.type', e.target.value)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-white">Image</span>
              </label>
            </div>
          </div>

          {/* Text Watermark */}
          {template.watermark?.type === 'text' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">Watermark Text</label>
                <input
                  type="text"
                  value={template.watermark?.text || ''}
                  onChange={(e) => updateTemplate('watermark.text', e.target.value)}
                  placeholder="CONFIDENTIAL"
                  className="input-light w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Font Size</label>
                  <input
                    type="number"
                    value={template.watermark?.fontSize || 48}
                    onChange={(e) => updateTemplate('watermark.fontSize', parseInt(e.target.value))}
                    className="input-light w-full"
                    min="12"
                    max="144"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Rotation (degrees)</label>
                  <input
                    type="number"
                    value={template.watermark?.rotation || -45}
                    onChange={(e) => updateTemplate('watermark.rotation', parseInt(e.target.value))}
                    className="input-light w-full"
                    min="-180"
                    max="180"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Image Watermark */}
          {template.watermark?.type === 'image' && (
            <LogoControls 
              logoConfig={template.watermark || {}}
              section="watermark"
            />
          )}

          {/* Opacity */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Opacity: {Math.round((template.watermark?.opacity || 0.3) * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={template.watermark?.opacity || 0.3}
              onChange={(e) => updateTemplate('watermark.opacity', parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      )}
    </div>
  )

  const renderDocumentSection = () => (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-white">Document Settings</h3>
      
      {/* Remove Existing Headers/Footers */}
      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={template.removeExistingHeadersFooters || false}
            onChange={(e) => updateTemplate('removeExistingHeadersFooters', e.target.checked)}
            className="rounded border-white/20 text-blue-600 focus:ring-blue-500"
          />
          <span className="ml-2 text-sm text-white">Remove existing headers/footers from documents</span>
        </label>
        <p className="text-xs text-white/60 mt-1">
          This will delete any existing headers and footers before applying your template
        </p>
      </div>

      {/* Page Settings */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white mb-2">Page Size</label>
          <select
            value={template.document?.pageSize || 'A4'}
            onChange={(e) => updateTemplate('document.pageSize', e.target.value)}
            className="input-light w-full"
          >
            {pageSizes.map(size => (
              <option key={size.value} value={size.value}>{size.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-white mb-2">Orientation</label>
          <select
            value={template.document?.orientation || 'portrait'}
            onChange={(e) => updateTemplate('document.orientation', e.target.value)}
            className="input-light w-full"
          >
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </div>
      </div>

      {/* Rest of document settings... */}
      {/* Similar to before but with better styling */}
    </div>
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold text-white mb-4">
          Enterprise Template Builder
        </h2>
        <p className="text-white/80">
          Professional document processing with cover pages, advanced headers/footers, and enterprise features
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Navigation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <div className="card-dark sticky top-8">
            <h3 className="text-lg font-semibold text-white mb-4">Configuration</h3>
            <nav className="space-y-2">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center px-3 py-3 rounded-lg text-left transition-all duration-200 ${
                    activeSection === section.id
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <section.icon className="h-5 w-5 mr-3" />
                  {section.label}
                </button>
              ))}
            </nav>

            {/* Process Button */}
            <div className="mt-8 pt-6 border-t border-white/20">
              <button
                onClick={onProcessFiles}
                disabled={!hasFiles || isProcessing}
                className={`w-full flex items-center justify-center px-4 py-4 rounded-xl font-semibold transition-all ${
                  hasFiles && !isProcessing
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 animate-glow'
                    : 'bg-white/20 text-white/50 cursor-not-allowed'
                }`}
              >
                <Play className="h-5 w-5 mr-2" />
                {isProcessing ? 'Processing...' : 'Process Files'}
              </button>
              
              {!hasFiles && (
                <p className="text-xs text-white/50 mt-2 text-center">
                  Upload files first to enable processing
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-3"
        >
          <div className="card-dark">
            {activeSection === 'coverpage' && renderCoverPageSection()}
            {activeSection === 'header' && renderHeaderSection()}
            {activeSection === 'footer' && renderFooterSection()}
            {activeSection === 'watermark' && renderWatermarkSection()}
            {activeSection === 'document' && renderDocumentSection()}
            {activeSection === 'replacements' && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-white">Text Replacements</h3>
                {/* Keep existing replacement logic */}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default EnhancedTemplateBuilder