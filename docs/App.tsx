import React, { useState } from 'react';
import { UploadedFile, AppStep, GeneratedProposal } from './types';
import FileUpload from './components/FileUpload';
import FormEditor from './components/FormEditor';
import { generateProposal } from './services/geminiService';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [sourceFiles, setSourceFiles] = useState<UploadedFile[]>([]);
  const [targetFiles, setTargetFiles] = useState<UploadedFile[]>([]);
  const [proposal, setProposal] = useState<GeneratedProposal | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRemoveSource = (id: string) => setSourceFiles(prev => prev.filter(f => f.id !== id));
  const handleRemoveTarget = (id: string) => setTargetFiles(prev => prev.filter(f => f.id !== id));

  const handleProcess = async () => {
    if (sourceFiles.length === 0 || targetFiles.length === 0) {
      setError("Please upload at least one file for both Source and Target.");
      return;
    }
    
    setError(null);
    setStep(AppStep.PROCESSING);

    try {
      const result = await generateProposal(sourceFiles, targetFiles);
      setProposal(result);
      setStep(AppStep.EDITOR);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "An unexpected error occurred during processing. Please try again.");
      setStep(AppStep.UPLOAD);
    }
  };

  if (step === AppStep.PROCESSING) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
        <div className="relative w-24 h-24 mb-8">
          <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-200 rounded-full animate-ping"></div>
          <div className="absolute top-0 left-0 w-full h-full border-4 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Analyzing & Reconstructing Form</h2>
        <p className="text-gray-500 text-center max-w-md">
          Gemini 2.5 is reading your portfolio... <br/>
          Rebuilding the application form structure... <br/>
          Filling it with your adapted proposal...
        </p>
      </div>
    );
  }

  if (step === AppStep.EDITOR && proposal) {
    return <FormEditor proposal={proposal} onBack={() => setStep(AppStep.UPLOAD)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                A
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-800">ArtGrant AI</span>
            </div>
            <div className="flex items-center">
                <span className="text-xs font-medium bg-blue-50 text-blue-700 px-2 py-1 rounded-full border border-blue-100">
                    Gemini 2.5 Powered
                </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12 sm:px-6">
        
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
            One-Click Grant Application Filler
          </h1>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Upload your portfolio and any residency application form. <br/>
            Our AI will <strong>recreate the form layout</strong> and fill it with a rewritten proposal tailored to the new residency.
          </p>
        </div>

        {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-r-md">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                </div>
            </div>
        )}

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="grid md:grid-cols-2 gap-0 divide-y md:divide-y-0 md:divide-x divide-gray-200">
                
                {/* Source Column */}
                <div className="p-8 bg-gray-50/50">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">1</div>
                        <h2 className="text-lg font-bold text-gray-800">Your Portfolio</h2>
                    </div>
                    <p className="text-sm text-gray-500 mb-6">
                        Upload your existing proposal or portfolio. <br/>
                        <span className="text-xs italic">(e.g., 'Apocalypse IV' Proposal)</span>
                    </p>
                    <FileUpload 
                        label="Source Documents"
                        files={sourceFiles}
                        onFilesAdded={(newFiles) => setSourceFiles([...sourceFiles, ...newFiles])}
                        onRemoveFile={handleRemoveSource}
                    />
                </div>

                {/* Target Column */}
                <div className="p-8 bg-white">
                     <div className="flex items-center gap-2 mb-6">
                        <div className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-bold">2</div>
                        <h2 className="text-lg font-bold text-gray-800">Target Application Form</h2>
                    </div>
                    <p className="text-sm text-gray-500 mb-6">
                        Upload the blank application form images/PDF. <br/>
                        <span className="text-xs italic">(e.g., 'Huwei Residency Form')</span>
                    </p>
                    <FileUpload 
                        label="Application Form / Guidelines"
                        files={targetFiles}
                        onFilesAdded={(newFiles) => setTargetFiles([...targetFiles, ...newFiles])}
                        onRemoveFile={handleRemoveTarget}
                    />
                </div>
            </div>
            
            <div className="p-6 bg-gray-50 border-t border-gray-200 flex flex-col items-center">
                <button
                    onClick={handleProcess}
                    disabled={sourceFiles.length === 0 || targetFiles.length === 0}
                    className={`
                        relative w-full sm:w-auto px-10 py-4 rounded-lg font-bold text-lg shadow-md transition-all transform
                        ${sourceFiles.length === 0 || targetFiles.length === 0 
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:scale-105 hover:shadow-xl focus:ring-4 focus:ring-blue-200'}
                    `}
                >
                    <span className="flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                        Fill Application Form
                    </span>
                </button>
                <p className="mt-3 text-xs text-gray-400">
                    Generating Word-like form & PDF...
                </p>
            </div>
        </div>

      </main>
    </div>
  );
};

export default App;