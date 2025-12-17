import React, { useMemo } from 'react';
import { Candidate, WorkArrangement, EmploymentType, JobRole } from '../types';
import { X, Briefcase, ExternalLink, CheckCircle, ArrowRight, ShieldCheck, Clock, MapPin } from 'lucide-react';

interface JobRecommendationsProps {
  candidate: Candidate;
  candidates: Candidate[];
  onClose: () => void;
}

export const JobRecommendations: React.FC<JobRecommendationsProps> = ({ candidate, candidates, onClose }) => {
  
  // Logic to find unique jobs from other candidates that this candidate matches
  const recommendedJobs = useMemo(() => {
    // 1. Extract all unique jobs
    const jobsMap = new Map();
    
    candidates.forEach(c => {
      if (!c.suitableJobLink) return;
      if (c.suitableJobLink === candidate.suitableJobLink) return; // Skip job they already have

      if (!jobsMap.has(c.suitableJobLink)) {
        jobsMap.set(c.suitableJobLink, {
          link: c.suitableJobLink,
          image: c.suitableJobImage,
          // Infer job traits from the candidate who has it
          roles: c.preferredRoles,
          wfh: c.workArrangement,
          type: c.employmentType,
          sourceCandidate: c.name // For reference
        });
      }
    });

    const allJobs = Array.from(jobsMap.values());

    // 2. Score jobs based on match with current candidate
    return allJobs.map(job => {
      let score = 0;
      const matches: string[] = [];

      // Role Match (High Priority)
      const hasRoleMatch = job.roles.some((r: JobRole) => candidate.preferredRoles.includes(r));
      if (hasRoleMatch) {
        score += 10;
        matches.push('Role Match');
      }

      // WFH Match
      if (job.wfh === candidate.workArrangement) {
        score += 5;
        matches.push(job.wfh === WorkArrangement.REMOTE ? 'Remote' : 'Location');
      }

      // Employment Type Match
      if (job.type === candidate.employmentType) {
        score += 3;
        matches.push(job.type);
      }

      return { ...job, score, matches };
    })
    .filter(j => j.score > 0) // Only show jobs with at least some relevance
    .sort((a, b) => b.score - a.score); // Sort by best match

  }, [candidate, candidates]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[85vh] flex flex-col">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Briefcase className="text-indigo-600" />
              Job Recommendations
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Analysis for <span className="font-semibold text-gray-800">{candidate.name}</span> based on other active jobs.
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full text-gray-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
          {recommendedJobs.length === 0 ? (
            <div className="text-center py-12">
               <div className="bg-gray-100 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                 <Briefcase className="text-gray-400" size={32} />
               </div>
               <h3 className="text-lg font-medium text-gray-900">No matching jobs found</h3>
               <p className="text-gray-500 max-w-sm mx-auto mt-2">
                 We couldn't find other jobs in the system that match {candidate.name}'s preferences. Try adding more jobs to other candidates first.
               </p>
            </div>
          ) : (
            recommendedJobs.map((job, idx) => (
              <div key={idx} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow flex gap-4 items-start">
                 {/* Job Image Thumbnail */}
                 <div className="w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden border border-gray-100">
                   {job.image ? (
                     <img src={job.image} alt="Job" className="w-full h-full object-cover" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center text-gray-300">
                       <Briefcase size={24} />
                     </div>
                   )}
                 </div>

                 {/* Content */}
                 <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap gap-2 mb-2">
                      {job.matches.map((m: string) => (
                        <span key={m} className="px-2 py-0.5 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-100 flex items-center gap-1">
                          <CheckCircle size={10} /> {m}
                        </span>
                      ))}
                    </div>
                    
                    <a href={job.link} target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-semibold hover:underline truncate block mb-1">
                      {job.link}
                    </a>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
                       <div className="flex items-center gap-1">
                         <MapPin size={14} />
                         {job.wfh}
                       </div>
                       <div className="flex items-center gap-1">
                         <Clock size={14} />
                         {job.type}
                       </div>
                       <div className="flex items-center gap-1">
                         <ShieldCheck size={14} />
                         {job.roles.join(', ')}
                       </div>
                    </div>
                 </div>

                 {/* Action */}
                 <div className="flex flex-col gap-2">
                    <a 
                      href={job.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                      Apply Link <ExternalLink size={14} />
                    </a>
                 </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};