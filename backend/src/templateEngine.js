const fs = require('fs-extra');
const path = require('path');

class TemplateEngine {
  constructor() {
    this.defaultTemplate = {
      header: {
        enabled: false,
        content: '',
        logo: { url: '', position: 'left', width: 100, height: 50 },
        backgroundColor: '#ffffff',
        textColor: '#000000',
        fontSize: 12,
        fontFamily: 'Arial',
        padding: { top: 10, bottom: 10, left: 20, right: 20 }
      },
      footer: {
        enabled: false,
        content: '',
        logo: { url: '', position: 'right', width: 80, height: 40 },
        backgroundColor: '#ffffff',
        textColor: '#000000',
        fontSize: 10,
        fontFamily: 'Arial',
        padding: { top: 10, bottom: 10, left: 20, right: 20 },
        pageNumbers: true
      },
      document: {
        margins: { top: 72, bottom: 72, left: 72, right: 72 },
        pageSize: 'A4',
        orientation: 'portrait',
        lineSpacing: 1.15,
        paragraphSpacing: 6,
        fontFamily: 'Calibri',
        fontSize: 11,
        backgroundColor: '#ffffff'
      },
      replacements: []
    };
  }

  validateTemplate(template) {
    const errors = [];
    
    if (!template) {
      errors.push('Template is required');
      return errors;
    }

    // Validate header
    if (template.header && template.header.enabled) {
      if (template.header.fontSize < 8 || template.header.fontSize > 72) {
        errors.push('Header font size must be between 8 and 72');
      }
    }

    // Validate footer
    if (template.footer && template.footer.enabled) {
      if (template.footer.fontSize < 8 || template.footer.fontSize > 72) {
        errors.push('Footer font size must be between 8 and 72');
      }
    }

    // Validate document settings
    if (template.document) {
      if (template.document.fontSize < 8 || template.document.fontSize > 72) {
        errors.push('Document font size must be between 8 and 72');
      }
      
      if (template.document.lineSpacing < 0.5 || template.document.lineSpacing > 3) {
        errors.push('Line spacing must be between 0.5 and 3');
      }
    }

    return errors;
  }

  mergeWithDefault(template) {
    return {
      ...this.defaultTemplate,
      ...template,
      header: { ...this.defaultTemplate.header, ...template.header },
      footer: { ...this.defaultTemplate.footer, ...template.footer },
      document: { ...this.defaultTemplate.document, ...template.document }
    };
  }

  async saveTemplate(name, template, userId = null) {
    try {
      const templateData = {
        name,
        template: this.mergeWithDefault(template),
        userId,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const templatesDir = path.join(__dirname, '../templates');
      await fs.ensureDir(templatesDir);
      
      const filePath = path.join(templatesDir, `${name}.json`);
      await fs.writeJson(filePath, templateData, { spaces: 2 });
      
      return { success: true, path: filePath };
    } catch (error) {
      console.error('Error saving template:', error);
      return { success: false, error: error.message };
    }
  }

  async loadTemplate(name) {
    try {
      const filePath = path.join(__dirname, '../templates', `${name}.json`);
      const templateData = await fs.readJson(filePath);
      return { success: true, template: templateData };
    } catch (error) {
      console.error('Error loading template:', error);
      return { success: false, error: error.message };
    }
  }

  async listTemplates() {
    try {
      const templatesDir = path.join(__dirname, '../templates');
      await fs.ensureDir(templatesDir);
      
      const files = await fs.readdir(templatesDir);
      const templates = [];
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          try {
            const templateData = await fs.readJson(path.join(templatesDir, file));
            templates.push({
              name: templateData.name,
              createdAt: templateData.createdAt,
              updatedAt: templateData.updatedAt
            });
          } catch (error) {
            console.error(`Error reading template ${file}:`, error);
          }
        }
      }
      
      return { success: true, templates };
    } catch (error) {
      console.error('Error listing templates:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = TemplateEngine;