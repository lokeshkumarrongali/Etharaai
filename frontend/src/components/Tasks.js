import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, CheckSquare, Clock, Calendar, User as UserIcon } from 'lucide-react';

const Tasks = ({ project, onTaskUpdated }) => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'todo', assignedTo: [], dueDate: '', priority: 'medium' });
  const { user, currentProfile } = useAuth();

  useEffect(() => {
    if (project) {
      fetchTasks();
    } else {
      setTasks([]);
    }
    fetchUsers();
  }, [project]);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      let projectTasks = res.data.data.filter(t => t.projectId?._id === project._id || t.projectId === project._id);
      
      if (currentProfile === 'member') {
         projectTasks = projectTasks.filter(t => t.assignedTo && t.assignedTo.some(u => (u._id || u) === user?._id));
      }

      setTasks(projectTasks);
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

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...newTask, projectId: project._id };
      if (!payload.assignedTo || payload.assignedTo.length === 0) delete payload.assignedTo;
      if (!payload.dueDate) delete payload.dueDate;
      
      await api.post('/tasks', payload);
      setNewTask({ title: '', description: '', status: 'todo', assignedTo: [], dueDate: '', priority: 'medium' });
      setShowModal(false);
      fetchTasks();
      if(onTaskUpdated) onTaskUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating task');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchTasks();
      if(onTaskUpdated) onTaskUpdated();
    } catch (err) {
      alert('Failed to update task');
    }
  };

  if (!project) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-center h-full min-h-[300px]">
        <p className="text-gray-500">Select a project to view tasks</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <CheckSquare className="text-indigo-600" /> Tasks for {project.name}
        </h2>
        {currentProfile === 'admin' && (
          <button onClick={() => setShowModal(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition">
            <Plus size={18} /> Add Task
          </button>
        )}
      </div>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <p className="text-gray-500 text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">No tasks in this project yet.</p>
        ) : (
          tasks.map(task => (
            <div key={task._id} className="p-4 border border-gray-100 rounded-lg flex justify-between items-start hover:shadow-md transition bg-gray-50">
              <div className="flex-1">
                <h3 className={`font-semibold text-gray-800 ${task.status === 'done' ? 'line-through text-gray-400' : ''}`}>{task.title}</h3>
                {task.description && <p className="text-sm text-gray-500 mt-1">{task.description}</p>}
                
                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-gray-500">
                  {task.priority && (
                    <div className={`flex items-center gap-1 px-2 py-1 rounded text-white font-medium ${
                      task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}>
                      {task.priority.toUpperCase()}
                    </div>
                  )}
                  {task.assignedTo && task.assignedTo.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      {task.assignedTo.map(u => (
                        <div key={u._id} className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs" title={u.email}>
                          <UserIcon size={12} /> {u.name || u.email?.split('@')[0]}
                        </div>
                      ))}
                    </div>
                  )}
                  {task.dueDate && (
                    <div className="flex items-center gap-1 bg-red-50 text-red-700 px-2 py-1 rounded">
                      <Calendar size={12} /> Due: {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-gray-400">
                    <Clock size={12} /> Created: {new Date(task.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="ml-4">
                <select 
                  value={task.status} 
                  onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  disabled={
                    user?.role !== 'admin' && 
                    !project.admins?.some(a => (a._id || a) === user?._id) && 
                    !(task.assignedTo && task.assignedTo.some(u => (u._id || u) === user?._id))
                  }
                  className={`text-sm border-none bg-white font-medium px-3 py-1.5 rounded-full shadow-sm cursor-pointer focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed ${
                    task.status === 'done' ? 'text-green-600 ring-1 ring-green-200' : 
                    task.status === 'in_progress' ? 'text-yellow-600 ring-1 ring-yellow-200' : 
                    'text-gray-600 ring-1 ring-gray-200'
                  }`}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[500px] max-w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Create New Task</h3>
            <form onSubmit={handleCreateTask}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                <input 
                  type="text" 
                  className="w-full p-2 border rounded-lg" 
                  value={newTask.title} 
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})} 
                  required 
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Assign To (Multiple)</label>
                <div className="max-h-32 overflow-y-auto border rounded-lg p-2 bg-gray-50 flex flex-col gap-1">
                  {project.members?.map(m => {
                    const fullUser = users.find(u => u._id === (m._id || m));
                    if (!fullUser) return null;
                    return (
                      <label key={fullUser._id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded">
                        <input 
                          type="checkbox" 
                          className="rounded text-indigo-600 focus:ring-indigo-500"
                          checked={newTask.assignedTo.includes(fullUser._id)}
                          onChange={(e) => {
                            const newAssignedTo = e.target.checked 
                              ? [...newTask.assignedTo, fullUser._id]
                              : newTask.assignedTo.filter(id => id !== fullUser._id);
                            setNewTask({...newTask, assignedTo: newAssignedTo});
                          }}
                        />
                        <span className="text-sm text-gray-700">{fullUser.name || fullUser.email}</span>
                      </label>
                    );
                  })}
                  {(!project.members || project.members.length === 0) && <p className="text-xs text-gray-500 p-1">No members to assign to.</p>}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select 
                  className="w-full p-2 border rounded-lg"
                  value={newTask.priority}
                  onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input 
                  type="date" 
                  className="w-full p-2 border rounded-lg" 
                  value={newTask.dueDate} 
                  onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})} 
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea 
                  className="w-full p-2 border rounded-lg" 
                  rows="3"
                  value={newTask.description} 
                  onChange={(e) => setNewTask({...newTask, description: e.target.value})} 
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm transition">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
