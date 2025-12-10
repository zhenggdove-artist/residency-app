import React, { useRef, useState } from 'react';
import { GeneratedProposal } from '../types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface FormEditorProps {
  proposal: GeneratedProposal;
  onBack: () => void;
}

const FormEditor: React.FC<FormEditorProps> = ({ proposal, onBack }) => {
  const [pages, setPages] = useState<string[]>(proposal.pagesHtml);
  const [isExporting, setIsExporting] = useState(false);
  const pagesRef = useRef<(HTMLDivElement | null)[]>([]);

  const handlePageChange = (index: number, newContent: string) => {
    const newPages = [...pages];
    newPages[index] = newContent;
    setPages(newPages);
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      
      for (let i = 0; i < pages.length; i++) {
        const pageEl = pagesRef.current[i];
        if (!pageEl) continue;

        // Use html2canvas to capture the visual representation (solves Chinese font issues)
        const canvas = await html2canvas(pageEl, {
          scale: 2, // Higher scale for better quality
          useCORS: true,
          logging: false
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const imgWidth = 210; // A4 width in mm
        const pageHeight = 297; // A4 height in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        if (i > 0) doc.addPage();
        doc.addImage(imgData, 'JPEG', 0, 0, imgWidth, Math.min(imgHeight, pageHeight));
      }

      doc.save(`${proposal.title.replace(/\s+/g, '_')}_Application.pdf`);
    } catch (error) {
      console.error("Export failed", error);
      alert("Failed to export PDF. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-200">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-300 px-4 py-3 flex justify-between items-center shadow-md z-20 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="text-gray-600 hover:text-gray-900 flex items-center gap-1 text-sm font-semibold">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back
          </button>
          <div className="h-6 w-px bg-gray-300"></div>
          <h2 className="text-lg font-bold text-gray-800 truncate max-w-xs sm:max-w-md">{proposal.title}</h2>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="text-xs text-gray-500 hidden sm:block">
            <span className="font-bold">Edit Mode:</span> Click on pages to edit text directly
          </div>
          <button 
            onClick={handleExportPDF}
            disabled={isExporting}
            className={`
              bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded shadow text-sm font-bold flex items-center gap-2 transition-all
              ${isExporting ? 'opacity-75 cursor-wait' : ''}
            `}
          >
            {isExporting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating PDF...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Download PDF
              </>
            )}
          </button>
        </div>
      </div>

      {/* Workspace (Gray background) */}
      <div className="flex-1 overflow-y-auto editor-scroll p-8 sm:p-12 flex flex-col items-center gap-8">
        
        {/* AI Summary Banner */}
        <div className="w-full max-w-[210mm] bg-blue-50 border border-blue-200 rounded-md p-4 shadow-sm mb-4">
            <h4 className="text-sm font-bold text-blue-800 mb-1">AI Adaptation Strategy</h4>
            <p className="text-sm text-blue-700">{proposal.analysisSummary}</p>
        </div>

        {/* Pages */}
        {pages.map((htmlContent, index) => (
          <div key={index} className="flex flex-col gap-2">
            <span className="text-xs text-gray-500 font-bold ml-1 uppercase">Page {index + 1}</span>
            <div 
              ref={el => pagesRef.current[index] = el}
              className="a4-page text-black"
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => handlePageChange(index, e.currentTarget.innerHTML)}
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
          </div>
        ))}
        
        <div className="text-gray-400 text-sm pb-10">End of Document</div>
      </div>
    </div>
  );
};

export default FormEditor;