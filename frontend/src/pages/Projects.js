import React, { useState } from 'react';
import ProjectsComponent from '../components/Projects';

const Projects = () => {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <div className="max-w-7xl mx-auto h-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[80vh]">
        <div className="lg:col-span-1 h-full">
          <ProjectsComponent selectedProject={selectedProject} setSelectedProject={setSelectedProject} />
        </div>
        <div className="lg:col-span-2 h-full">
          {selectedProject ? (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
               <h2 className="text-xl font-bold text-gray-800 mb-4">{selectedProject.name} Details</h2>
               <p className="text-gray-600 mb-6">{selectedProject.description || "No description provided."}</p>
               
               <h3 className="font-semibold text-gray-700 mb-2">Team Members ({selectedProject.members?.length || 0})</h3>
               <div className="flex flex-col gap-2">
                 {selectedProject.members?.map(m => (
                   <div key={m._id} className="p-3 bg-gray-50 border border-gray-100 rounded-lg flex items-center gap-3">
                     <div className="bg-indigo-100 text-indigo-700 w-8 h-8 rounded-full flex items-center justify-center font-bold uppercase">
                       {(m.name || m.email)[0]}
                     </div>
                     <div>
                       <p className="font-medium text-gray-800">{m.name || m.email.split('@')[0]}</p>
                       <p className="text-xs text-gray-500">{m.email}</p>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-center h-full">
              <p className="text-gray-500">Select a project to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Projects;
