import React, { useState, useEffect } from 'react';
import TasksComponent from '../components/Tasks';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Tasks = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const { user, currentProfile } = useAuth();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        setProjects(res.data.data);
        if (res.data.data.length > 0) {
          setSelectedProject(res.data.data[0]);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter(p => {
    return p.members?.some(m => m._id === user?._id) || user?.role === 'admin';
  });

  useEffect(() => {
    if (filteredProjects.length > 0 && !filteredProjects.find(p => p._id === selectedProject?._id)) {
      setSelectedProject(filteredProjects[0]);
    } else if (filteredProjects.length === 0) {
      setSelectedProject(null);
    }
  }, [currentProfile, projects]);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <label className="font-medium text-gray-700">Select Project Filter:</label>
        <select 
          className="p-2 border border-gray-200 rounded-lg min-w-[200px]"
          value={selectedProject?._id || ''}
          onChange={(e) => {
            const proj = filteredProjects.find(p => p._id === e.target.value);
            setSelectedProject(proj);
          }}
        >
          {filteredProjects.map(p => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="h-[75vh] overflow-y-auto">
        <TasksComponent project={selectedProject} onTaskUpdated={() => {}} />
      </div>
    </div>
  );
};

export default Tasks;
