import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Candidate, WorkArrangement, EmploymentType } from '../types';
import { Users, Home, Clock, DollarSign } from 'lucide-react';

interface StatsCardsProps {
  candidates: Candidate[];
}

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'];

export const StatsCards: React.FC<StatsCardsProps> = ({ candidates }) => {
  
  const wfhCount = candidates.filter(c => c.workArrangement === WorkArrangement.REMOTE).length;
  const partTimeCount = candidates.filter(c => c.employmentType === EmploymentType.PART_TIME).length;
  
  const roleData = React.useMemo(() => {
    const roles: Record<string, number> = {};
    candidates.forEach(c => {
      c.preferredRoles.forEach(r => {
        roles[r] = (roles[r] || 0) + 1;
      });
    });
    return Object.entries(roles).map(([name, value]) => ({ name, value }));
  }, [candidates]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
          <Users size={24} />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">Total Candidates</p>
          <h3 className="text-2xl font-bold text-gray-800">{candidates.length}</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
        <div className="p-3 bg-green-100 text-green-600 rounded-lg">
          <Home size={24} />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">Want WFH</p>
          <h3 className="text-2xl font-bold text-gray-800">{wfhCount}</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
        <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
          <Clock size={24} />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">Want Part-Time</p>
          <h3 className="text-2xl font-bold text-gray-800">{partTimeCount}</h3>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center h-32">
         <p className="text-sm text-gray-500 font-medium mb-2">Role Distribution</p>
         <div className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleData}
                  cx="50%"
                  cy="50%"
                  innerRadius={25}
                  outerRadius={40}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {roleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
};
