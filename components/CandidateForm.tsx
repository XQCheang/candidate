import React, { useState, useRef } from 'react';
import { Candidate, WorkArrangement, EmploymentType, JobRole } from '../types';
import { X, Sparkles, Loader2, Check, Link as LinkIcon, Upload, FileText, Trash, Image as ImageIcon } from 'lucide-react';
import { parseCandidate } from '../services/geminiService';

interface CandidateFormProps {
  onClose: () => void;
  onSubmit: (candidate: Omit<Candidate, 'id' | 'dateAdded'>) => void;
  initialData?: Candidate;
}

interface UploadedFile {
  name: string;
  data: string; // Base64
  mimeType: string;
}

export const CandidateForm: React.FC<CandidateFormProps> = ({ onClose, onSubmit, initialData }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [contact, setContact] = useState(initialData?.contact || '');
  const [salary, setSalary] = useState(initialData?.expectedSalary || '');
  const [workArrangement, setWorkArrangement] = useState<WorkArrangement>(initialData?.workArrangement || WorkArrangement.REMOTE);
  const [employmentType, setEmploymentType] = useState<EmploymentType>(initialData?.employmentType || EmploymentType.FULL_TIME);
  const [selectedRoles, setSelectedRoles] = useState<JobRole[]>(initialData?.preferredRoles || []);
  const [otherRoleDetails, setOtherRoleDetails] = useState(initialData?.otherRoleDetails || '');
  const [jobLink, setJobLink] = useState(initialData?.suitableJobLink || '');
  const [jobImage, setJobImage] = useState(initialData?.suitableJobImage || '');
  const [isJobApplied, setIsJobApplied] = useState(initialData?.isJobApplied || false);
  const [status, setStatus] = useState<Candidate['status']>(initialData?.status || 'New');
  const [notes, setNotes] = useState(initialData?.notes || '');
  
  // AI Parsing State
  const [aiInput, setAiInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [showAiInput, setShowAiInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jobImageInputRef = useRef<HTMLInputElement>(null);

  const handleRoleToggle = (role: JobRole) => {
    if (selectedRoles.includes(role)) {
      setSelectedRoles(selectedRoles.filter(r => r !== role));
    } else {
      setSelectedRoles([...selectedRoles, role]);
    }
  };

  // Handler for Resume Parsing File
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert("Please upload a PDF or an Image file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      
      setSelectedFile({
        name: file.name,
        data: base64Data,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  // Handler for Job Image Upload
  const handleJobImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setJobImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAiParse = async () => {
    if (!aiInput.trim() && !selectedFile) return;
    
    setIsParsing(true);
    try {
      const result = await parseCandidate({
        text: aiInput,
        file: selectedFile ? { data: selectedFile.data, mimeType: selectedFile.mimeType } : undefined
      });

      if (result.name) setName(result.name);
      if (result.contact) setContact(result.contact);
      if (result.expectedSalary) setSalary(result.expectedSalary);
      if (result.workArrangement) setWorkArrangement(result.workArrangement as WorkArrangement);
      if (result.employmentType) setEmploymentType(result.employmentType as EmploymentType);
      if (result.preferredRoles && Array.isArray(result.preferredRoles)) {
        setSelectedRoles(result.preferredRoles as JobRole[]);
      }
      if (result.otherRoleDetails) {
        setOtherRoleDetails(result.otherRoleDetails);
      }
      if (result.suitableJobLink) {
        setJobLink(result.suitableJobLink);
      }
      if (result.summary) {
        setNotes(prev => prev ? `${prev}\n\nAI Summary: ${result.summary}` : `AI Summary: ${result.summary}`);
      }
      setShowAiInput(false);
    } catch (e) {
      console.error(e);
      alert("Failed to parse. Please ensure the API key is valid and the file content is readable.");
    } finally {
      setIsParsing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      contact,
      expectedSalary: salary,
      workArrangement,
      employmentType,
      preferredRoles: selectedRoles,
      otherRoleDetails: selectedRoles.includes(JobRole.OTHER) ? otherRoleDetails : undefined,
      suitableJobLink: jobLink,
      suitableJobImage: jobImage,
      isJobApplied: isJobApplied,
      status,
      notes
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/80 sticky top-0 z-10 backdrop-blur-md">
          <h2 className="text-xl font-bold text-gray-800">
            {initialData ? 'Edit Candidate' : 'Add New Candidate'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* AI Parser Section */}
          {!initialData && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 transition-all">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-indigo-700 font-semibold">
                  <Sparkles size={18} />
                  <span>AI Quick Fill</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => setShowAiInput(!showAiInput)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 underline font-medium"
                >
                  {showAiInput ? 'Close' : 'Expand'}
                </button>
              </div>
              
              {showAiInput && (
                <div className="mt-3 animate-in fade-in slide-in-from-top-2 space-y-3">
                  <div className="relative">
                    <textarea 
                      className="w-full p-3 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      rows={3}
                      placeholder="Paste text, email content, or add notes here..."
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                    />
                  </div>

                  {/* File Upload Area */}
                  <div className="flex items-center gap-3">
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept=".pdf,image/*"
                      className="hidden"
                    />
                    
                    {!selectedFile ? (
                       <button
                         type="button"
                         onClick={() => fileInputRef.current?.click()}
                         className="flex-1 py-2 px-3 border border-dashed border-indigo-300 rounded-lg text-sm text-indigo-600 bg-white hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                       >
                         <Upload size={16} />
                         Upload Resume (PDF/Image)
                       </button>
                    ) : (
                      <div className="flex-1 py-2 px-3 border border-indigo-200 bg-white rounded-lg flex items-center justify-between">
                         <div className="flex items-center gap-2 overflow-hidden">
                           <FileText size={16} className="text-indigo-500 flex-shrink-0" />
                           <span className="text-sm text-gray-700 truncate">{selectedFile.name}</span>
                         </div>
                         <button 
                           type="button"
                           onClick={() => { setSelectedFile(null); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                           className="text-gray-400 hover:text-red-500 p-1"
                         >
                           <Trash size={14} />
                         </button>
                      </div>
                    )}
                  </div>

                  <button 
                    type="button"
                    onClick={handleAiParse}
                    disabled={isParsing || (!aiInput.trim() && !selectedFile)}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isParsing ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                    {isParsing ? 'Analyzing...' : 'Auto-Fill Form'}
                  </button>
                </div>
              )}
               {!showAiInput && <p className="text-xs text-indigo-600/80">Upload a resume or paste text to auto-fill.</p>}
            </div>
          )}

          <form id="candidateForm" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Full Name</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="Jane Doe" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Contact Info</label>
                <input required type="text" value={contact} onChange={e => setContact(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="Email or Phone" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Expected Salary</label>
                <input type="text" value={salary} onChange={e => setSalary(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g. $20/hr or $50k" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value as any)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white">
                  <option value="New">New</option>
                  <option value="Applied">Applied</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Interviewing">Interviewing</option>
                  <option value="Hired">Hired</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <LinkIcon size={16} className="text-gray-400" />
                Matched Job Details
              </label>
              <div className="space-y-3">
                <input 
                  type="url" 
                  value={jobLink} 
                  onChange={e => setJobLink(e.target.value)} 
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-blue-600 underline-offset-2" 
                  placeholder="https://company.com/jobs/..." 
                />
                
                <div className="flex gap-4 items-start">
                   {/* Job Image Upload */}
                   <div className="flex-1">
                      <input 
                        type="file" 
                        ref={jobImageInputRef}
                        accept="image/*"
                        onChange={handleJobImageChange}
                        className="hidden"
                      />
                      <button 
                        type="button"
                        onClick={() => jobImageInputRef.current?.click()}
                        className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm text-gray-600 bg-white hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors"
                      >
                        <ImageIcon size={16} />
                        {jobImage ? 'Change Job Image' : 'Upload Job Image'}
                      </button>
                   </div>
                   
                   {/* Job Image Preview */}
                   {jobImage && (
                     <div className="relative group w-16 h-10">
                       <img src={jobImage} alt="Job" className="w-full h-full object-cover rounded-lg border border-gray-200" />
                       <button 
                         type="button"
                         onClick={() => { setJobImage(''); if(jobImageInputRef.current) jobImageInputRef.current.value = ''; }}
                         className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                       >
                         <X size={12} />
                       </button>
                     </div>
                   )}
                </div>

                {jobLink && (
                  <div className="flex items-center gap-2 pt-1">
                    <input 
                      type="checkbox" 
                      id="jobApplied" 
                      checked={isJobApplied} 
                      onChange={e => setIsJobApplied(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="jobApplied" className="text-sm text-gray-700 select-none">
                      Mark this job as <strong>Applied</strong>
                    </label>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Work Arrangement</label>
                <div className="flex flex-wrap gap-2">
                  {Object.values(WorkArrangement).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setWorkArrangement(type)}
                      className={`px-4 py-2 text-sm rounded-lg border transition-all ${
                        workArrangement === type
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Employment Type</label>
                <div className="flex flex-wrap gap-2">
                   <select 
                      value={employmentType} 
                      onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                   >
                     {Object.values(EmploymentType).map(type => (
                       <option key={type} value={type}>{type}</option>
                     ))}
                   </select>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Preferred Roles</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {Object.values(JobRole).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleRoleToggle(role)}
                    className={`px-3 py-1.5 text-sm rounded-full border flex items-center gap-1.5 transition-all ${
                      selectedRoles.includes(role)
                        ? 'bg-indigo-100 text-indigo-700 border-indigo-200 font-medium'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {selectedRoles.includes(role) && <Check size={14} />}
                    {role}
                  </button>
                ))}
              </div>
              
              {/* Dynamic Input for "Other" Role */}
              {selectedRoles.includes(JobRole.OTHER) && (
                <div className="animate-in fade-in slide-in-from-top-1">
                  <input 
                    type="text" 
                    value={otherRoleDetails} 
                    onChange={e => setOtherRoleDetails(e.target.value)} 
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50" 
                    placeholder="Please specify the other role (e.g. Graphic Designer)..." 
                    autoFocus
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Notes</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Additional notes..."
              />
            </div>
          </form>
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-4 focus:ring-gray-100 transition-colors">
            Cancel
          </button>
          <button form="candidateForm" type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 shadow-sm transition-colors">
            {initialData ? 'Save Changes' : 'Add Candidate'}
          </button>
        </div>
      </div>
    </div>
  );
};