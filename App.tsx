import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Filter, Briefcase, Phone, DollarSign, Calendar, Trash2, Edit2, MapPin, X, ExternalLink, CheckCircle, Link as LinkIcon, Image as ImageIcon, LayoutGrid, List, Sparkles, UserPlus, ArrowRight } from 'lucide-react';
import { Candidate, WorkArrangement, EmploymentType, JobRole } from './types';
import { StatsCards } from './components/StatsCards';
import { CandidateForm } from './components/CandidateForm';
import { ImageModal } from './components/ImageModal';
import { JobRecommendations } from './components/JobRecommendations';

function App() {
  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    const saved = localStorage.getItem('recruitmate_candidates');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | undefined>(undefined);
  
  // New UI States
  const [activeTab, setActiveTab] = useState<'candidates' | 'jobs'>('candidates');
  const [viewImage, setViewImage] = useState<string | null>(null);
  const [analyzingCandidate, setAnalyzingCandidate] = useState<Candidate | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterWfh, setFilterWfh] = useState(false);
  const [filterPartTime, setFilterPartTime] = useState(false);
  const [filterRoles, setFilterRoles] = useState<JobRole[]>([]);

  useEffect(() => {
    localStorage.setItem('recruitmate_candidates', JSON.stringify(candidates));
  }, [candidates]);

  const handleAddCandidate = (data: Omit<Candidate, 'id' | 'dateAdded'>) => {
    const newCandidate: Candidate = {
      ...data,
      id: crypto.randomUUID(),
      dateAdded: new Date().toISOString(),
    };
    setCandidates(prev => [newCandidate, ...prev]);
    setIsFormOpen(false);
  };

  const handleEditCandidate = (data: Omit<Candidate, 'id' | 'dateAdded'>) => {
    if (!editingCandidate) return;
    setCandidates(prev => prev.map(c => c.id === editingCandidate.id ? { ...c, ...data } : c));
    setEditingCandidate(undefined);
    setIsFormOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this candidate?')) {
      setCandidates(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleAssignJob = (candidateId: string, jobLink: string, jobImage?: string) => {
    const candidate = candidates.find(c => c.id === candidateId);
    if (candidate?.suitableJobLink) {
        if(!confirm(`This candidate is already linked to a job:\n${candidate.suitableJobLink}\n\nReplace it with this new job?`)) return;
    }
    
    setCandidates(prev => prev.map(c => {
        if (c.id === candidateId) {
            return {
                ...c,
                suitableJobLink: jobLink,
                suitableJobImage: jobImage || c.suitableJobImage, 
                isJobApplied: false,
                status: 'New' 
            };
        }
        return c;
    }));
  };

  const openEdit = (candidate: Candidate) => {
    setEditingCandidate(candidate);
    setIsFormOpen(true);
  };

  const toggleRoleFilter = (role: JobRole) => {
    setFilterRoles(prev => 
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
    );
  };

  // Unique Jobs derivation for the Job Board
  const uniqueJobs = useMemo(() => {
    const jobsMap = new Map();
    candidates.forEach(c => {
      if (c.suitableJobLink) {
        if (!jobsMap.has(c.suitableJobLink)) {
          jobsMap.set(c.suitableJobLink, {
            link: c.suitableJobLink,
            image: c.suitableJobImage,
            roles: new Set(c.preferredRoles),
            applicants: [] as Candidate[],
            wfh: c.workArrangement, // Infer from first applicant
            type: c.employmentType  // Infer from first applicant
          });
        }
        const job = jobsMap.get(c.suitableJobLink);
        job.applicants.push(c);
        c.preferredRoles.forEach(r => job.roles.add(r));
        // Update image if earlier one was missing but this one has it
        if (!job.image && c.suitableJobImage) {
          job.image = c.suitableJobImage;
        }
      }
    });
    return Array.from(jobsMap.values()).map(j => ({
      ...j,
      roles: Array.from(j.roles)
    }));
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    return candidates.filter(c => {
      // 1. Text Search
      const matchesSearch = 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.contact.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.preferredRoles.some(r => r.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (c.otherRoleDetails && c.otherRoleDetails.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // 2. WFH Filter
      const matchesWfh = filterWfh ? c.workArrangement === WorkArrangement.REMOTE : true;

      // 3. Part-Time Filter
      const matchesPartTime = filterPartTime ? c.employmentType === EmploymentType.PART_TIME : true;

      // 4. Role Combination Filter (OR logic within roles)
      const matchesRole = filterRoles.length === 0 || c.preferredRoles.some(r => filterRoles.includes(r));

      return matchesSearch && matchesWfh && matchesPartTime && matchesRole;
    });
  }, [candidates, searchQuery, filterWfh, filterPartTime, filterRoles]);

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
               <div className="bg-indigo-600 p-2 rounded-lg">
                 <Briefcase className="text-white" size={24} />
               </div>
               <h1 className="text-2xl font-bold text-gray-900 tracking-tight">RecruitMATE</h1>
            </div>
            <button 
              onClick={() => { setEditingCandidate(undefined); setIsFormOpen(true); }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors shadow-sm"
            >
              <Plus size={20} />
              Add Candidate
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <StatsCards candidates={candidates} />

        {/* Tab Navigation */}
        <div className="flex items-center gap-6 mb-6 border-b border-gray-200">
           <button 
             onClick={() => setActiveTab('candidates')}
             className={`pb-3 flex items-center gap-2 font-medium text-sm transition-colors border-b-2 ${activeTab === 'candidates' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
           >
             <List size={18} />
             Candidates List
           </button>
           <button 
             onClick={() => setActiveTab('jobs')}
             className={`pb-3 flex items-center gap-2 font-medium text-sm transition-colors border-b-2 ${activeTab === 'jobs' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
           >
             <LayoutGrid size={18} />
             Jobs Board ({uniqueJobs.length})
           </button>
        </div>

        {activeTab === 'candidates' && (
          <>
            {/* Filters & Search */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6 space-y-4">
              <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input 
                    type="text" 
                    placeholder="Search by name, contact, or specific role details..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <button 
                    onClick={() => setFilterWfh(!filterWfh)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border flex items-center gap-2 transition-colors ${
                      filterWfh ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Filter size={16} />
                    WFH Only
                  </button>
                  <button 
                    onClick={() => setFilterPartTime(!filterPartTime)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border flex items-center gap-2 transition-colors ${
                      filterPartTime ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Filter size={16} />
                    Part-Time Only
                  </button>
                </div>
              </div>
              
              {/* Advanced Role Filters */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                 <span className="text-sm text-gray-500 font-medium mr-1">Filter by Role:</span>
                 {Object.values(JobRole).map((role) => (
                   <button
                     key={role}
                     onClick={() => toggleRoleFilter(role)}
                     className={`px-3 py-1 text-xs rounded-full border transition-all ${
                       filterRoles.includes(role)
                         ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                         : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                     }`}
                   >
                     {role}
                   </button>
                 ))}
                 {filterRoles.length > 0 && (
                   <button 
                    onClick={() => setFilterRoles([])}
                    className="ml-2 text-xs text-red-600 hover:text-red-800 underline"
                   >
                     Clear roles
                   </button>
                 )}
              </div>
            </div>

            {/* List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead className="bg-gray-50 border-b border-gray-200">
                     <tr>
                       <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Candidate</th>
                       <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Arrangement</th>
                       <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Roles</th>
                       <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Salary</th>
                       <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                       <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Job Img</th>
                       <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Recommended Job</th>
                       <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Application</th>
                       <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                     {filteredCandidates.length === 0 ? (
                       <tr>
                         <td colSpan={9} className="px-6 py-12 text-center text-gray-500">
                           No candidates found matching your filters.
                         </td>
                       </tr>
                     ) : (
                       filteredCandidates.map((candidate) => (
                         <tr key={candidate.id} className="hover:bg-gray-50/50 transition-colors">
                           <td className="px-6 py-4">
                             <div className="flex flex-col">
                               <span className="font-semibold text-gray-900">{candidate.name}</span>
                               <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                 <Phone size={14} />
                                 {candidate.contact}
                               </div>
                             </div>
                           </td>
                           <td className="px-6 py-4">
                             <div className="flex flex-col gap-1">
                               <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium w-fit ${
                                 candidate.workArrangement === WorkArrangement.REMOTE 
                                   ? 'bg-green-100 text-green-800' 
                                   : 'bg-gray-100 text-gray-800'
                               }`}>
                                 {candidate.workArrangement}
                               </span>
                               <span className="text-sm text-gray-500">{candidate.employmentType}</span>
                             </div>
                           </td>
                           <td className="px-6 py-4">
                             <div className="flex flex-wrap gap-1">
                               {candidate.preferredRoles.map(role => (
                                 <span key={role} className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                    role === JobRole.OTHER ? 'bg-orange-50 text-orange-700' : 'bg-indigo-50 text-indigo-700'
                                 }`}>
                                   {role === JobRole.OTHER && candidate.otherRoleDetails 
                                     ? candidate.otherRoleDetails 
                                     : role}
                                 </span>
                               ))}
                             </div>
                           </td>
                           <td className="px-6 py-4">
                             <div className="flex items-center gap-1.5 text-sm text-gray-700">
                               <DollarSign size={16} className="text-gray-400" />
                               {candidate.expectedSalary || 'N/A'}
                             </div>
                           </td>
                           <td className="px-6 py-4">
                              <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                                candidate.status === 'Hired' ? 'bg-indigo-100 text-indigo-700' :
                                candidate.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                candidate.status === 'Applied' ? 'bg-purple-100 text-purple-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                                {candidate.status}
                              </span>
                           </td>
                           {/* Job Image Column */}
                           <td className="px-6 py-4">
                              {candidate.suitableJobImage ? (
                                <button 
                                  onClick={() => setViewImage(candidate.suitableJobImage!)}
                                  className="w-10 h-10 rounded-lg overflow-hidden border border-gray-200 hover:ring-2 hover:ring-indigo-500 transition-all"
                                >
                                   <img src={candidate.suitableJobImage} alt="Job" className="w-full h-full object-cover" />
                                </button>
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center border border-gray-200">
                                   <ImageIcon size={16} className="text-gray-300" />
                                </div>
                              )}
                           </td>
                           {/* Recommended Job Column */}
                           <td className="px-6 py-4">
                              {candidate.suitableJobLink ? (
                                <a 
                                  href={candidate.suitableJobLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1.5 text-sm font-medium w-fit"
                                  title={candidate.suitableJobLink}
                                >
                                  <LinkIcon size={14} />
                                  <span>View Job</span>
                                </a>
                              ) : (
                                <span className="text-gray-400 text-sm">-</span>
                              )}
                           </td>
                           {/* Application Status Column */}
                           <td className="px-6 py-4">
                              {candidate.suitableJobLink ? (
                                candidate.isJobApplied ? (
                                  <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1.5 rounded-lg w-fit border border-green-100">
                                    <CheckCircle size={14} />
                                    <span className="text-xs font-semibold">Applied</span>
                                  </div>
                                ) : (
                                  <a 
                                    href={candidate.suitableJobLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg w-fit text-xs font-semibold transition-colors shadow-sm"
                                  >
                                    <span>Apply Now</span>
                                    <ExternalLink size={12} />
                                  </a>
                                )
                              ) : (
                                <span className="text-gray-400 text-sm italic">No link</span>
                              )}
                           </td>
                           <td className="px-6 py-4 text-right">
                             <div className="flex items-center justify-end gap-2">
                               <button
                                 onClick={() => setAnalyzingCandidate(candidate)}
                                 className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                                 title="Find matching jobs for this candidate"
                               >
                                 <Sparkles size={16} />
                               </button>
                               <button 
                                 onClick={() => openEdit(candidate)}
                                 className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-gray-100 rounded-lg transition-colors"
                                 title="Edit"
                               >
                                 <Edit2 size={16} />
                               </button>
                               <button 
                                 onClick={() => handleDelete(candidate.id)}
                                 className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                 title="Delete"
                               >
                                 <Trash2 size={16} />
                               </button>
                             </div>
                           </td>
                         </tr>
                       ))
                     )}
                   </tbody>
                 </table>
               </div>
            </div>
          </>
        )}

        {activeTab === 'jobs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4">
             {uniqueJobs.map((job, idx) => {
                // Calculate recommended candidates for this specific job
                const recommendedCandidates = candidates.filter(c => {
                   // Exclude already applicants
                   if (c.suitableJobLink === job.link) return false;
                   
                   // Check for matching roles OR matching work arrangement
                   const hasRoleMatch = c.preferredRoles.some(r => job.roles.includes(r));
                   const hasWfhMatch = c.workArrangement === job.wfh;
                   
                   // Return if matches either criteria (Broad matching)
                   return hasRoleMatch || hasWfhMatch;
                });

                return (
                  <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
                    {/* Image Area */}
                    <div className="h-48 bg-gray-100 relative group overflow-hidden flex-shrink-0">
                      {job.image ? (
                        <img src={job.image} alt="Job" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                          <Briefcase size={40} className="mb-2 opacity-50" />
                          <span className="text-sm font-medium">No Image</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                         {job.image && (
                           <button 
                             onClick={() => setViewImage(job.image!)}
                             className="p-2 bg-white rounded-full text-gray-800 hover:bg-gray-100 shadow-lg"
                             title="View Full Image"
                           >
                             <ImageIcon size={18} />
                           </button>
                         )}
                         <a 
                           href={job.link}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="p-2 bg-white rounded-full text-gray-800 hover:bg-gray-100 shadow-lg"
                           title="Open Link"
                         >
                           <ExternalLink size={18} />
                         </a>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="p-4 flex-1 flex flex-col">
                      <a href={job.link} target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-semibold text-lg hover:underline truncate mb-3">
                        {job.link}
                      </a>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                         {job.roles.map((r: any) => (
                           <span key={r} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full font-medium">
                             {r}
                           </span>
                         ))}
                      </div>

                      {/* Applicants List */}
                      <div className="mb-4">
                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Applicants ({job.applicants.length})</p>
                        <div className="flex flex-col gap-1 max-h-32 overflow-y-auto pr-1">
                          {job.applicants.map(c => (
                            <div key={c.id} className="flex justify-between items-center text-sm p-1.5 hover:bg-gray-50 rounded">
                              <span className="text-gray-700 truncate font-medium">{c.name}</span>
                              <span className={`text-xs px-1.5 py-0.5 rounded flex-shrink-0 ${
                                 c.isJobApplied ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {c.isJobApplied ? 'Applied' : 'Pending'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Recommended Candidates List */}
                      <div className="mt-auto border-t border-gray-100 pt-3">
                        <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
                          <Sparkles size={12} />
                          Recommended Matches ({recommendedCandidates.length})
                        </p>
                        <div className="flex flex-col gap-1 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                           {recommendedCandidates.length === 0 ? (
                             <p className="text-xs text-gray-400 italic">No matches found.</p>
                           ) : (
                             recommendedCandidates.map(c => (
                               <div key={c.id} className="flex justify-between items-center text-sm p-1.5 bg-indigo-50/50 hover:bg-indigo-50 rounded border border-indigo-50/50">
                                 <span className="text-gray-700 truncate">{c.name}</span>
                                 <button 
                                   onClick={() => handleAssignJob(c.id, job.link, job.image)}
                                   className="text-indigo-600 hover:text-indigo-800 p-1 rounded-md hover:bg-indigo-100 transition-colors"
                                   title="Assign this job to candidate"
                                 >
                                   <LinkIcon size={14} />
                                 </button>
                               </div>
                             ))
                           )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
             })}
             {uniqueJobs.length === 0 && (
               <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
                 No jobs found. Add candidates with job links to populate this board.
               </div>
             )}
          </div>
        )}
      </main>

      {/* Modals */}
      {isFormOpen && (
        <CandidateForm 
          onClose={() => { setIsFormOpen(false); setEditingCandidate(undefined); }} 
          onSubmit={editingCandidate ? handleEditCandidate : handleAddCandidate}
          initialData={editingCandidate}
        />
      )}

      {viewImage && (
        <ImageModal 
          src={viewImage} 
          onClose={() => setViewImage(null)} 
        />
      )}

      {analyzingCandidate && (
        <JobRecommendations 
          candidate={analyzingCandidate}
          candidates={candidates}
          onClose={() => setAnalyzingCandidate(null)}
        />
      )}
    </div>
  );
}

export default App;