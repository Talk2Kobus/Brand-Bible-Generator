import React, { useState } from 'react';
import type { BrandBible } from '../types';
import ColorPalette from './ColorPalette';
import TypographyGuide from './TypographyGuide';
import { GoogleFontsLink } from './TypographyGuide';
import DownloadIcon from './icons/DownloadIcon';
import PDFIcon from './icons/PDFIcon';

declare var jspdf: any;

interface BrandDashboardProps {
  brandBible: BrandBible;
}

const ImageCard: React.FC<{ src: string; title: string }> = ({ src, title }) => (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 flex flex-col items-center justify-center aspect-square shadow-inner">
        <img
            src={`data:image/png;base64,${src}`}
            alt={title}
            className="w-full h-full object-contain rounded-md"
        />
        <h3 className="text-sm font-medium text-gray-400 mt-3">{title}</h3>
    </div>
);

const MockupDisplay: React.FC<{ title: string; imageSrc: string }> = ({ title, imageSrc }) => (
    <div>
      <h4 className="text-xl font-semibold mb-4 text-gray-300">{title}</h4>
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 shadow-lg aspect-video flex items-center justify-center overflow-hidden">
        <img
          src={`data:image/png;base64,${imageSrc}`}
          alt={`${title} mockup`}
          className="max-w-full max-h-full object-contain rounded-md"
        />
      </div>
    </div>
);


const BrandDashboard: React.FC<BrandDashboardProps> = ({ brandBible }) => {
  const { primaryLogo, secondaryMarks, colorPalette, typography, businessCardMockup, letterheadMockup } = brandBible;
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleDownloadJson = () => {
    const data = JSON.stringify(brandBible, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'brand-bible.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    try {
      const { jsPDF } = jspdf;
      const doc = new jsPDF({ orientation: 'p', unit: 'px', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 30;
      const contentWidth = pageWidth - margin * 2;
      let cursorY = margin;

      // --- Page 1: Logos ---
      doc.setFontSize(24).setFont('helvetica', 'bold');
      doc.text('Your Brand Bible', pageWidth / 2, cursorY, { align: 'center' });
      cursorY += 40;

      doc.setFontSize(16).setFont('helvetica', 'bold');
      doc.text('Primary Logo', margin, cursorY);
      cursorY += 15;

      const logoDataUrl = `data:image/png;base64,${primaryLogo}`;
      const logoHeight = contentWidth;
      doc.addImage(logoDataUrl, 'PNG', margin, cursorY, contentWidth, logoHeight);
      cursorY += logoHeight + 30;

      doc.setFontSize(16).setFont('helvetica', 'bold');
      doc.text('Secondary Marks', margin, cursorY);
      cursorY += 15;
      
      const markWidth = (contentWidth - 20) / 2;
      secondaryMarks.forEach((mark, index) => {
          doc.addImage(`data:image/png;base64,${mark}`, 'PNG', margin + (markWidth + 20) * index, cursorY, markWidth, markWidth);
      });

      // --- Page 2: Visual Identity ---
      doc.addPage();
      cursorY = margin;

      doc.setFontSize(18).setFont('helvetica', 'bold');
      doc.text('Visual Identity', pageWidth / 2, cursorY, { align: 'center' });
      cursorY += 30;

      doc.setFontSize(16).setFont('helvetica', 'bold');
      doc.text('Color Palette', margin, cursorY);
      cursorY += 15;
      colorPalette.forEach(color => {
          doc.setFillColor(color.hex).rect(margin, cursorY, 40, 40, 'F');
          doc.setFontSize(12).setFont('helvetica', 'bold').text(color.name, margin + 50, cursorY + 12);
          doc.setFontSize(10).setFont('helvetica', 'normal').text(color.hex, margin + 50, cursorY + 24);
          doc.text(color.usage, margin + 50, cursorY + 36, { maxWidth: contentWidth - 60 });
          cursorY += 55;
      });

      cursorY += 20;

      doc.setFontSize(16).setFont('helvetica', 'bold');
      doc.text('Typography', margin, cursorY);
      cursorY += 15;
      doc.setFontSize(12).setFont('helvetica', 'bold').text('Header Font:', margin, cursorY);
      doc.setFont('helvetica', 'normal').text(typography.headerFont, margin + 70, cursorY);
      cursorY += 15;
      doc.setFont('helvetica', 'bold').text('Body Font:', margin, cursorY);
      doc.setFont('helvetica', 'normal').text(typography.bodyFont, margin + 70, cursorY);
      
      // --- Page 3: Mockups ---
      doc.addPage();
      cursorY = margin;
      
      doc.setFontSize(18).setFont('helvetica', 'bold');
      doc.text('Brand in Action', pageWidth / 2, cursorY, { align: 'center' });
      cursorY += 30;

      const mockupHeight = (contentWidth * 9) / 16;
      if (businessCardMockup) {
          doc.setFontSize(16).setFont('helvetica', 'bold');
          doc.text('Business Card', margin, cursorY);
          cursorY += 15;
          doc.addImage(`data:image/png;base64,${businessCardMockup}`, 'PNG', margin, cursorY, contentWidth, mockupHeight);
          cursorY += mockupHeight + 30;
      }
      if (letterheadMockup) {
          doc.setFontSize(16).setFont('helvetica', 'bold');
          doc.text('Letterhead', margin, cursorY);
          cursorY += 15;
          doc.addImage(`data:image/png;base64,${letterheadMockup}`, 'PNG', margin, cursorY, contentWidth, mockupHeight);
      }

      doc.save('brand-bible.pdf');
    } catch(e) {
      console.error("Failed to generate PDF", e);
    } finally {
      setIsGeneratingPdf(false);
    }
  };


  return (
    <div className="mt-10 animate-fade-in">
      <GoogleFontsLink headerFont={typography.headerFont} bodyFont={typography.bodyFont} />
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-indigo-400">
          Your Brand Bible
        </h2>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-md transition-colors duration-300 disabled:opacity-50 disabled:cursor-wait"
          >
            <PDFIcon className="w-5 h-5 mr-2" />
            {isGeneratingPdf ? 'Creating...' : 'Download PDF'}
          </button>
          <button
            onClick={handleDownloadJson}
            className="flex items-center bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-md transition-colors duration-300"
            title="Download JSON for re-uploading"
          >
            <DownloadIcon className="w-5 h-5 mr-2" />
            JSON
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Logos */}
        <div className="space-y-8">
            <div>
                <h3 className="text-xl font-semibold mb-4 text-gray-300">Primary Logo</h3>
                <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg">
                    <img
                        src={`data:image/png;base64,${primaryLogo}`}
                        alt="Primary Brand Logo"
                        className="w-full h-auto object-contain rounded-lg"
                    />
                </div>
            </div>
             <div>
                <h3 className="text-xl font-semibold mb-4 text-gray-300">Secondary Marks</h3>
                <div className="grid grid-cols-2 gap-6">
                    {secondaryMarks.map((mark, index) => (
                        <ImageCard key={index} src={mark} title={`Mark ${index + 1}`} />
                    ))}
                </div>
            </div>
        </div>

        {/* Right Column: Colors & Typography */}
        <div className="space-y-8">
            <ColorPalette colors={colorPalette} />
            <TypographyGuide typography={typography} />
        </div>
      </div>

      {/* Mockups Section */}
      <div className="mt-12 pt-8 border-t border-gray-700/50">
        <h3 className="text-2xl font-semibold text-center mb-8 text-gray-300">Brand in Action</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {businessCardMockup && <MockupDisplay title="Business Card" imageSrc={businessCardMockup} />}
            {letterheadMockup && <MockupDisplay title="Letterhead" imageSrc={letterheadMockup} />}
        </div>
      </div>
    </div>
  );
};

export default BrandDashboard;