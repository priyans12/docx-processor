import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ChromePicker } from 'react-color'
import { 
  Palette, 
  Type, 
  Layout, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  Bold,
  Italic,
  Underline
} from 'lucide-react'

const StyleEditor = ({ 
  section, 
  config, 
  onUpdate, 
  title = "Style Editor" 
}) => {
  const [showColorPicker, setShowColorPicker] = useState(null)

  const fontFamilies = [
    'Arial', 'Calibri', 'Times New Roman', 'Helvetica', 'Georgia', 
    'Verdana', 'Comic Sans MS', 'Impact', 'Lucida Console', 'Tahoma',
    'Trebuchet MS', 'Century Gothic', 'Franklin Gothic Medium'
  ]

  const ColorPickerButton = ({ color, onChange, label, id }) => (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <button
        onClick={() => setShowColorPicker(showColorPicker === id ? null : id)}
        className="w-full h-10 rounded-lg border border-gray-300 flex items-center px-3 space-x-3 hover:border-gray-400 transition-colors"
        style={{ backgroundColor: color }}
      >
        <div 
          className="w-6 h-6 rounded border border-gray-300 shadow-sm" 
          style={{ backgroundColor: color }}
        ></div>
        <span className="text-sm font-mono text-gray-700">{color}</span>
      </button>
      
      {showColorPicker === id && (
        <div className="absolute top-full left-0 z-50 mt-2">
          <div 
            className="fixed inset-0" 
            onClick={() => setShowColorPicker(null)}
          ></div>
          <div className="bg-white rounded-lg shadow-xl border">
            <ChromePicker
              color={color}
              onChange={(color) => onChange(color.hex)}
              disableAlpha
            />
          </div>
        </div>
      )}
    </div>
  )

  const NumberInput = ({ label, value, onChange, min = 0, max = 100, step = 1, unit = "" }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label} {unit && <span className="text-gray-500">({unit})</span>}
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        min={min}
        max={max}
        step={step}
        className="input w-full"
      />
    </div>
  )

  const SelectInput = ({ label, value, onChange, options }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input w-full"
      >
        {options.map(option => (
          <option key={option.value || option} value={option.value || option}>
            {option.label || option}
          </option>
        ))}
      </select>
    </div>
  )

  const ToggleInput = ({ label, checked, onChange, description }) => (
    <div className="flex items-start space-x-3">
      <div className="flex items-center h-5">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">{label}</label>
        {description && (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        )}
      </div>
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center space-x-3 pb-4 border-b border-gray-200">
        <div className="p-2 bg-primary-100 rounded-lg">
          <Palette className="h-5 w-5 text-primary-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>

      {/* Enable/Disable Toggle */}
      {config.hasOwnProperty('enabled') && (
        <ToggleInput
          label={`Enable ${section.charAt(0).toUpperCase() + section.slice(1)}`}
          checked={config.enabled}
          onChange={(enabled) => onUpdate('enabled', enabled)}
          description={`Turn ${section} on or off for all processed documents`}
        />
      )}

      {/* Content Configuration */}
      {config.enabled !== false && (
        <>
          {/* Text Content */}
          {config.hasOwnProperty('content') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {section.charAt(0).toUpperCase() + section.slice(1)} Text
              </label>
              <textarea
                value={config.content || ''}
                onChange={(e) => onUpdate('content', e.target.value)}
                placeholder={`Enter ${section} text...`}
                className="input w-full h-24 resize-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                This text will appear in the {section} of all processed documents
              </p>
            </div>
          )}

          {/* Typography */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectInput
              label="Font Family"
              value={config.fontFamily || 'Arial'}
              onChange={(value) => onUpdate('fontFamily', value)}
              options={fontFamilies}
            />
            
            <NumberInput
              label="Font Size"
              value={config.fontSize || 12}
              onChange={(value) => onUpdate('fontSize', value)}
              min={8}
              max={72}
              unit="pt"
            />
          </div>

          {/* Colors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ColorPickerButton
              color={config.textColor || '#000000'}
              onChange={(color) => onUpdate('textColor', color)}
              label="Text Color"
              id={`${section}-text-color`}
            />
            
            <ColorPickerButton
              color={config.backgroundColor || '#ffffff'}
              onChange={(color) => onUpdate('backgroundColor', color)}
              label="Background Color"
              id={`${section}-bg-color`}
            />
          </div>

          {/* Padding */}
          {config.hasOwnProperty('padding') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Padding <span className="text-gray-500">(points)</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <NumberInput
                  label="Top"
                  value={config.padding?.top || 10}
                  onChange={(value) => onUpdate('padding.top', value)}
                  min={0}
                  max={100}
                />
                <NumberInput
                  label="Right"
                  value={config.padding?.right || 20}
                  onChange={(value) => onUpdate('padding.right', value)}
                  min={0}
                  max={100}
                />
                <NumberInput
                  label="Bottom"
                  value={config.padding?.bottom || 10}
                  onChange={(value) => onUpdate('padding.bottom', value)}
                  min={0}
                  max={100}
                />
                <NumberInput
                  label="Left"
                  value={config.padding?.left || 20}
                  onChange={(value) => onUpdate('padding.left', value)}
                  min={0}
                  max={100}
                />
              </div>
            </div>
          )}

          {/* Footer Specific Options */}
          {section === 'footer' && (
            <ToggleInput
              label="Include Page Numbers"
              checked={config.pageNumbers !== false}
              onChange={(value) => onUpdate('pageNumbers', value)}
              description="Automatically add page numbers to the footer"
            />
          )}

          {/* Document Specific Options */}
          {section === 'document' && (
            <>
              {/* Page Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SelectInput
                  label="Page Size"
                  value={config.pageSize || 'A4'}
                  onChange={(value) => onUpdate('pageSize', value)}
                  options={[
                    { value: 'A4', label: 'A4 (210 × 297 mm)' },
                    { value: 'Letter', label: 'Letter (8.5 × 11 in)' },
                    { value: 'Legal', label: 'Legal (8.5 × 14 in)' },
                    { value: 'A3', label: 'A3 (297 × 420 mm)' },
                    { value: 'A5', label: 'A5 (148 × 210 mm)' }
                  ]}
                />
                
                <SelectInput
                  label="Orientation"
                  value={config.orientation || 'portrait'}
                  onChange={(value) => onUpdate('orientation', value)}
                  options={[
                    { value: 'portrait', label: 'Portrait' },
                    { value: 'landscape', label: 'Landscape' }
                  ]}
                />
              </div>

              {/* Margins */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Page Margins <span className="text-gray-500">(points)</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <NumberInput
                    label="Top"
                    value={config.margins?.top || 72}
                    onChange={(value) => onUpdate('margins.top', value)}
                    min={0}
                    max={200}
                  />
                  <NumberInput
                    label="Right"
                    value={config.margins?.right || 72}
                    onChange={(value) => onUpdate('margins.right', value)}
                    min={0}
                    max={200}
                  />
                  <NumberInput
                    label="Bottom"
                    value={config.margins?.bottom || 72}
                    onChange={(value) => onUpdate('margins.bottom', value)}
                    min={0}
                    max={200}
                  />
                  <NumberInput
                    label="Left"
                    value={config.margins?.left || 72}
                    onChange={(value) => onUpdate('margins.left', value)}
                    min={0}
                    max={200}
                  />
                </div>
              </div>

              {/* Spacing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <NumberInput
                  label="Line Spacing"
                  value={config.lineSpacing || 1.15}
                  onChange={(value) => onUpdate('lineSpacing', value)}
                  min={0.5}
                  max={3}
                  step={0.1}
                />
                
                <NumberInput
                  label="Paragraph Spacing"
                  value={config.paragraphSpacing || 6}
                  onChange={(value) => onUpdate('paragraphSpacing', value)}
                  min={0}
                  max={50}
                  unit="pt"
                />
              </div>
            </>
          )}

          {/* Preview Section */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Preview</h4>
            <div 
              className="p-4 border border-gray-200 rounded-lg bg-white"
              style={{
                backgroundColor: config.backgroundColor || '#ffffff',
                color: config.textColor || '#000000',
                fontFamily: config.fontFamily || 'Arial',
                fontSize: `${config.fontSize || 12}px`,
                padding: config.padding ? 
                  `${config.padding.top || 10}px ${config.padding.right || 20}px ${config.padding.bottom || 10}px ${config.padding.left || 20}px` :
                  '10px 20px'
              }}
            >
              {config.content || `This is a preview of your ${section} styling`}
            </div>
          </div>
        </>
      )}
    </motion.div>
  )
}

export default StyleEditor