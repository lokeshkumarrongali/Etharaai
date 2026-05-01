import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Folder, Users, UserPlus } from 'lucide-react';

const Projects = ({ selectedProject, setSelectedProject }) => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const { user, currentProfile } = useAuth();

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

  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data.data);
      if (res.data.data.length > 0 && !selectedProject) {
        setSelectedProject(res.data.data[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', { name: newProjectName });
      setNewProjectName('');
      setShowProjectModal(false);
      fetchProjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating project');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedProject || !selectedUserId) return;
    try {
      await api.post(`/projects/${selectedProject._id}/add-member`, { userId: selectedUserId });
      setShowMemberModal(false);
      fetchProjects();
      // Update selected project with new data
      const updatedProject = await api.get('/projects').then(r => r.data.data.find(p => p._id === selectedProject._id));
      setSelectedProject(updatedProject);
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding member');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!selectedProject) return;
    try {
      await api.post(`/projects/${selectedProject._id}/remove-member`, { userId: memberId });
      fetchProjects();
      const updatedProject = await api.get('/projects').then(r => r.data.data.find(p => p._id === selectedProject._id));
      setSelectedProject(updatedProject);
    } catch (err) {
      alert(err.response?.data?.message || 'Error removing member');
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Folder size={20} className="text-indigo-600" /> Projects
        </h2>
        {currentProfile === 'admin' && (
          <button onClick={() => setShowProjectModal(true)} className="text-sm bg-indigo-50 text-indigo-600 px-3 py-1 rounded-md flex items-center gap-1 hover:bg-indigo-100">
            <Plus size={16} /> New
          </button>
        )}
      </div>

      <div className="space-y-2 flex-grow overflow-y-auto max-h-[300px] mb-4">
        {filteredProjects.length === 0 ? (
          <p className="text-sm text-gray-500">No projects found for {currentProfile} profile.</p>
        ) : (
          filteredProjects.map(p => (
            <div 
              key={p._id} 
              onClick={() => setSelectedProject(p)}
              className={`p-3 rounded-lg cursor-pointer transition ${selectedProject?._id === p._id ? 'bg-indigo-50 border border-indigo-200' : 'bg-gray-50 hover:bg-gray-100 border border-transparent'}`}
            >
              <h3 className="font-medium text-gray-800">{p.name}</h3>
            </div>
          ))
        )}
      </div>

      {selectedProject && (
        <div className="mt-auto pt-4 border-t border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <Users size={16} /> Members
            </h3>
            {currentProfile === 'admin' && (selectedProject.admins?.some(admin => admin._id === user?._id || admin === user?._id) || user?.role === 'admin') && (
              <button onClick={() => setShowMemberModal(true)} className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                <UserPlus size={14} /> Add
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedProject.members?.map(m => (
              <div key={m._id} className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600 flex items-center gap-1" title={m.email}>
                {m.name || m.email.split('@')[0]}
                {currentProfile === 'admin' && (selectedProject.admins?.some(admin => admin._id === user?._id || admin === user?._id) || user?.role === 'admin') && (
                  <button onClick={() => handleRemoveMember(m._id)} className="text-red-500 hover:text-red-700 ml-1">
                    &times;
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {showProjectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96">
            <h3 className="text-lg font-bold mb-4">Create Project</h3>
            <form onSubmit={handleCreateProject}>
              <input 
                type="text" 
                className="w-full p-2 border rounded mb-4" 
                placeholder="Project Name" 
                value={newProjectName} 
                onChange={(e) => setNewProjectName(e.target.value)} 
                required 
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowProjectModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMemberModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96">
            <h3 className="text-lg font-bold mb-4">Add Member to {selectedProject?.name}</h3>
            <form onSubmit={handleAddMember}>
              <select 
                className="w-full p-2 border rounded mb-4"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
              >
                <option value="">Select a user...</option>
                {users.filter(u => !selectedProject?.members?.find(m => m._id === u._id)).map(u => (
                  <option key={u._id} value={u._id}>{u.name || u.email}</option>
                ))}
              </select>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowMemberModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
