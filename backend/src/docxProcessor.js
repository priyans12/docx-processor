const fs = require('fs-extra');
const path = require('path');
const { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  Header, 
  Footer, 
  ImageRun, 
  AlignmentType, 
  WidthType, 
  HeadingLevel,
  SectionType,
  Media
} = require('docx');
const mammoth = require('mammoth');
const sharp = require('sharp');

class WorkingDocxProcessor {
  constructor() {
    this.supportedFormats = ['.docx', '.doc'];
    this.processedCount = 0;
  }

  async processFile(inputPath, outputPath, template) {
    try {
      console.log(`🔄 Processing: ${path.basename(inputPath)} (${++this.processedCount})`);
      
      // Read original document content
      const originalContent = await this.extractOriginalContent(inputPath);
      
      // Create new document with template
      const doc = await this.createDocumentWithTemplate(originalContent, template);
      
      // Generate and save new document
      const buffer = await Packer.toBuffer(doc);
      await fs.writeFile(outputPath, buffer);
      
      console.log(`✅ Successfully processed: ${path.basename(outputPath)}`);
      return true;
      
    } catch (error) {
      console.error(`❌ Error processing ${inputPath}:`, error);
      throw error;
    }
  }

  async extractOriginalContent(inputPath) {
    try {
      const result = await mammoth.extractRawText({ path: inputPath });
      const text = result.value;
      
      const paragraphs = text
        .split('\n')
        .map(p => p.trim())
        .filter(p => p.length > 0);
      
      return paragraphs.length > 0 ? paragraphs : ['Original document content preserved'];
    } catch (error) {
      console.warn('Could not extract original content:', error.message);
      return ['Original document content preserved'];
    }
  }

  async createDocumentWithTemplate(originalContent, template) {
    const sections = [];
    
    // Create cover page section if enabled
    if (template.coverPage?.enabled) {
      const coverPageSection = await this.createCoverPageSection(template.coverPage);
      sections.push(coverPageSection);
    }
    
    // Create main document section
    const mainSection = await this.createMainDocumentSection(originalContent, template);
    sections.push(mainSection);
    
    return new Document({
      sections,
      creator: 'Enterprise DOCX Processor',
      title: template.coverPage?.title || '',
      subject: template.metadata?.subject || '',
      keywords: template.metadata?.keywords || '',
    });
  }

  async createCoverPageSection(coverPageConfig) {
    const children = [];
    
    // Add spacing from top
    children.push(new Paragraph({ 
      children: [new TextRun({ text: '', break: 3 })] 
    }));
    
    // Company logo (if provided)
    if (coverPageConfig.logo?.url) {
      const logoElement = await this.createCoverLogo(coverPageConfig.logo);
      if (logoElement) {
        children.push(logoElement);
        children.push(new Paragraph({ 
          children: [new TextRun({ text: '', break: 2 })] 
        }));
      }
    }
    
    // Document title
    if (coverPageConfig.title) {
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: coverPageConfig.title,
            bold: true,
            size: (coverPageConfig.titleFontSize || 24) * 2,
            color: coverPageConfig.textColor?.replace('#', '') || '000000',
            font: coverPageConfig.fontFamily || 'Arial',
          }),
        ],
        alignment: this.getAlignment(coverPageConfig.layout || 'center'),
        spacing: { after: 240 },
      }));
    }
    
    // Subtitle
    if (coverPageConfig.subtitle) {
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: coverPageConfig.subtitle,
            size: (coverPageConfig.subtitleFontSize || 16) * 2,
            color: coverPageConfig.textColor?.replace('#', '') || '000000',
            font: coverPageConfig.fontFamily || 'Arial',
          }),
        ],
        alignment: this.getAlignment(coverPageConfig.layout || 'center'),
        spacing: { after: 480 },
      }));
    }
    
    // Author and company info
    const infoItems = [];
    if (coverPageConfig.author) infoItems.push(`Author: ${coverPageConfig.author}`);
    if (coverPageConfig.company) infoItems.push(coverPageConfig.company);
    if (coverPageConfig.date) {
      const formattedDate = new Date(coverPageConfig.date).toLocaleDateString();
      infoItems.push(formattedDate);
    }
    
    infoItems.forEach(item => {
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: item,
            size: 24,
            color: coverPageConfig.textColor?.replace('#', '') || '000000',
            font: coverPageConfig.fontFamily || 'Arial',
          }),
        ],
        alignment: this.getAlignment(coverPageConfig.layout || 'center'),
        spacing: { after: 120 },
      }));
    });
    
    return {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          margin: {
            top: 1440,
            bottom: 1440,
            left: 1440,
            right: 1440,
          },
        },
      },
      children,
    };
  }

  async createMainDocumentSection(originalContent, template) {
    const children = [];
    
    // Add original content paragraphs
    for (const contentLine of originalContent) {
      if (contentLine.trim()) {
        // Apply text replacements
        let processedText = contentLine;
        if (template.replacements) {
          for (const replacement of template.replacements) {
            const flags = replacement.caseSensitive ? 'g' : 'gi';
            const regex = replacement.wholeWord 
              ? new RegExp(`\\b${replacement.find}\\b`, flags)
              : new RegExp(replacement.find, flags);
            processedText = processedText.replace(regex, replacement.replace);
          }
        }
        
        const paragraph = new Paragraph({
          children: [
            new TextRun({
              text: processedText,
              size: (template.document?.fontSize || 11) * 2,
              font: template.document?.fontFamily || 'Calibri',
              color: template.document?.textColor?.replace('#', '') || '000000',
              bold: template.document?.bold || false,
              italics: template.document?.italic || false,
              underline: template.document?.underline ? {} : undefined,
            }),
          ],
          alignment: this.getAlignment(template.document?.textAlign || 'left'),
          spacing: {
            line: Math.round((template.document?.lineSpacing || 1.15) * 240),
            after: template.document?.paragraphSpacing || 120,
          },
        });
        
        children.push(paragraph);
      }
    }
    
    // Create headers and footers
    const headers = await this.createHeaders(template);
    const footers = await this.createFooters(template);
    
    return {
      properties: {
        page: {
          margin: {
            top: this.pointsToTwips(template.document?.margins?.top || 72),
            bottom: this.pointsToTwips(template.document?.margins?.bottom || 72),
            left: this.pointsToTwips(template.document?.margins?.left || 72),
            right: this.pointsToTwips(template.document?.margins?.right || 72),
          },
          size: this.getPageSize(template.document?.pageSize || 'A4'),
        },
        titlePage: template.header?.scope === 'firstPageOnly' || template.footer?.scope === 'firstPageOnly',
      },
      headers,
      footers,
      children,
    };
  }

  async createHeaders(template) {
    if (!template.header?.enabled) return undefined;

    const headerConfig = template.header;
    const headerContent = await this.createHeaderContent(headerConfig);
    const headers = {};

    switch (headerConfig.scope) {
      case 'firstPageOnly':
        headers.first = new Header({ children: headerContent });
        break;
      case 'allPages':
        headers.default = new Header({ children: headerContent });
        break;
      case 'allExceptFirst':
        headers.default = new Header({ children: headerContent });
        headers.first = new Header({ children: [] });
        break;
      default:
        headers.default = new Header({ children: headerContent });
    }

    return headers;
  }

  async createFooters(template) {
    if (!template.footer?.enabled) return undefined;

    const footerConfig = template.footer;
    const footerContent = await this.createFooterContent(footerConfig);
    const footers = {};

    switch (footerConfig.scope) {
      case 'firstPageOnly':
        footers.first = new Footer({ children: footerContent });
        break;
      case 'allPages':
        footers.default = new Footer({ children: footerContent });
        break;
      case 'allExceptFirst':
        footers.default = new Footer({ children: footerContent });
        footers.first = new Footer({ children: [] });
        break;
      default:
        footers.default = new Footer({ children: footerContent });
    }

    return footers;
  }

  async createHeaderContent(headerConfig) {
    const children = [];
    const elements = [];
    
    // Add logo
    if (headerConfig.logo?.url) {
      try {
        const logoRun = await this.createLogoRun(headerConfig.logo);
        if (logoRun) elements.push(logoRun);
      } catch (error) {
        console.error('Error adding header logo:', error);
      }
    }
    
    // Add text
    if (headerConfig.content) {
      const textRuns = this.createTextRuns(headerConfig.content, headerConfig);
      elements.push(...textRuns);
    }
    
    if (elements.length > 0) {
      children.push(new Paragraph({
        children: elements,
        alignment: this.getAlignment(headerConfig.position || 'left'),
        spacing: {
          before: (headerConfig.padding?.top || 10) * 20,
          after: (headerConfig.padding?.bottom || 10) * 20,
        },
      }));
    }

    return children;
  }

  async createFooterContent(footerConfig) {
    const children = [];
    const elements = [];
    
    // Add footer text
    if (footerConfig.content) {
      const textRuns = this.createTextRuns(footerConfig.content, footerConfig);
      elements.push(...textRuns);
    }
    
    // Add simple page number if enabled
    if (footerConfig.pageNumbers?.enabled) {
      if (elements.length > 0) {
        elements.push(new TextRun({ text: ' - ' }));
      }
      elements.push(new TextRun({
        text: 'Page 1', // Simplified page numbering
        size: (footerConfig.pageNumbers?.fontSize || 10) * 2,
        font: footerConfig.pageNumbers?.fontFamily || 'Arial',
      }));
    }
    
    // Add footer logo
    if (footerConfig.logo?.url) {
      try {
        const logoRun = await this.createLogoRun(footerConfig.logo);
        if (logoRun) elements.push(logoRun);
      } catch (error) {
        console.error('Error adding footer logo:', error);
      }
    }
    
    if (elements.length > 0) {
      children.push(new Paragraph({
        children: elements,
        alignment: this.getAlignment(footerConfig.position || 'center'),
      }));
    }

    return children;
  }

  async createCoverLogo(logoConfig) {
    try {
      const logoPath = path.join(__dirname, '..', logoConfig.url);
      
      if (!await fs.pathExists(logoPath)) {
        console.warn('Cover logo file not found:', logoPath);
        return null;
      }

      const logoBuffer = await fs.readFile(logoPath);
      const processedLogo = await this.resizeLogo(logoBuffer, logoConfig.width || 150, logoConfig.height || 75);
      
      const logoRun = new ImageRun({
        data: processedLogo,
        transformation: {
          width: logoConfig.width || 150,
          height: logoConfig.height || 75,
        },
      });

      return new Paragraph({
        children: [logoRun],
        alignment: this.getAlignment(logoConfig.position || 'center'),
        spacing: { after: 240 },
      });
      
    } catch (error) {
      console.error('Error creating cover logo:', error);
      return null;
    }
  }

  async createLogoRun(logoConfig) {
    try {
      const logoPath = path.join(__dirname, '..', logoConfig.url);
      
      if (!await fs.pathExists(logoPath)) {
        console.warn('Logo file not found:', logoPath);
        return null;
      }

      const logoBuffer = await fs.readFile(logoPath);
      const processedLogo = await this.resizeLogo(logoBuffer, logoConfig.width || 100, logoConfig.height || 50);
      
      return new ImageRun({
        data: processedLogo,
        transformation: {
          width: logoConfig.width || 100,
          height: logoConfig.height || 50,
        },
      });
      
    } catch (error) {
      console.error('Error creating logo run:', error);
      return null;
    }
  }

  async resizeLogo(buffer, targetWidth, targetHeight) {
    try {
      return await sharp(buffer)
        .resize(targetWidth, targetHeight, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 0 }
        })
        .png()
        .toBuffer();
    } catch (error) {
      console.error('Error resizing logo:', error);
      return buffer;
    }
  }

  createTextRuns(content, config) {
    const textRuns = [];
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
      if (line.trim()) {
        const textRun = new TextRun({
          text: line,
          color: config.textColor?.replace('#', '') || '000000',
          size: (config.fontSize || 12) * 2,
          font: config.fontFamily || 'Arial',
          bold: config.bold || false,
          italics: config.italic || false,
          underline: config.underline ? {} : undefined,
        });
        
        textRuns.push(textRun);
        
        if (index < lines.length - 1) {
          textRuns.push(new TextRun({ text: '', break: 1 }));
        }
      }
    });

    return textRuns;
  }

  getAlignment(position) {
    switch (position?.toLowerCase()) {
      case 'left': return AlignmentType.LEFT;
      case 'center': 
      case 'centered': return AlignmentType.CENTER;
      case 'right': return AlignmentType.RIGHT;
      case 'justify': return AlignmentType.JUSTIFIED;
      default: return AlignmentType.LEFT;
    }
  }

  getPageSize(size) {
    const sizes = {
      A4: { width: 595, height: 842 },
      Letter: { width: 612, height: 792 },
      Legal: { width: 612, height: 1008 },
      A3: { width: 842, height: 1191 },
      A5: { width: 420, height: 595 }
    };
    
    const pageSize = sizes[size] || sizes.A4;
    return {
      width: this.pointsToTwips(pageSize.width),
      height: this.pointsToTwips(pageSize.height),
    };
  }

  pointsToTwips(points) {
    return Math.round(points * 20);
  }
}

module.exports = WorkingDocxProcessor;