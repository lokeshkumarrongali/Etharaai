import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CheckCircle, Clock, AlertTriangle, FolderKanban, CheckSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, currentProfile } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/tasks/dashboard?profile=${currentProfile}`);
      setDashboardData(res.data.data);
    } catch (error) {
      console.error("Error fetching dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [currentProfile]);

  const getStatusCount = (status) => {
    if (!dashboardData?.statusCounts) return 0;
    const item = dashboardData.statusCounts.find(s => s._id === status);
    return item ? item.count : 0;
  };

  return (
    <div className="max-w-7xl mx-auto">
      {loading ? (
          <p className="text-center text-gray-500">Loading dashboard...</p>
        ) : (
          <>
            {currentProfile !== 'admin' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Total Tasks</p>
                  <p className="text-2xl font-bold text-gray-800">{dashboardData?.totalTasks || 0}</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Completed</p>
                  <p className="text-2xl font-bold text-gray-800">{getStatusCount('done')}</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-yellow-100 text-yellow-600 rounded-lg">
                  <Clock size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Pending</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {getStatusCount('todo') + getStatusCount('in_progress')}
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-red-100 text-red-600 rounded-lg">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Overdue</p>
                  <p className="text-2xl font-bold text-gray-800">{dashboardData?.overdueCount || 0}</p>
                </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-start hover:shadow-md transition">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
                    <FolderKanban size={20} className="text-indigo-600" /> Projects
                  </h3>
                  <p className="text-gray-600 mb-4 flex-grow">Manage your teams, view project details, and add new members to your projects.</p>
                  <Link to="/projects" className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition w-full text-center">
                    Go to Projects
                  </Link>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-start hover:shadow-md transition">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
                    <CheckSquare size={20} className="text-green-600" /> Tasks
                  </h3>
                  <p className="text-gray-600 mb-4 flex-grow">Track your assigned tasks, update their status, and manage deadlines.</p>
                  <Link to="/tasks" className="bg-green-50 text-green-700 px-4 py-2 rounded-lg font-medium hover:bg-green-100 transition w-full text-center">
                    Go to Tasks
                  </Link>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Tasks Per User</h3>
                {dashboardData?.tasksPerUser && dashboardData.tasksPerUser.length > 0 ? (
                  <div className="space-y-3">
                    {dashboardData.tasksPerUser.map((userStats, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                        <span className="text-gray-700 font-medium">{userStats.name}</span>
                        <span className="bg-indigo-100 text-indigo-700 py-1 px-3 rounded-full text-sm font-bold">
                          {userStats.count}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No task data available.</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
  );
};

export default Dashboard;
