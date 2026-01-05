import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Upload, Trash2, LogOut, Edit, X } from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from '../components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AdminDashboard({ onLogout }) {
  const [projects, setProjects] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Project',
    video: null
  });
  const [editingProject, setEditingProject] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    category: ''
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API}/projects`);
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast.error('Failed to fetch projects');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('video/')) {
      setFormData({ ...formData, video: file });
    } else {
      toast.error('Please select a valid video file');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.video) {
      toast.error('Please fill in all required fields');
      return;
    }

    setUploading(true);
    const token = localStorage.getItem('admin_token');
    
    const uploadData = new FormData();
    uploadData.append('title', formData.title);
    uploadData.append('description', formData.description);
    uploadData.append('category', formData.category);
    uploadData.append('video', formData.video);

    try {
      await axios.post(`${API}/projects`, uploadData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success('Project uploaded successfully!');
      setFormData({ title: '', description: '', category: 'Project', video: null });
      document.getElementById('video-input').value = '';
      fetchProjects();
    } catch (error) {
      console.error('Error uploading project:', error);
      toast.error('Failed to upload project');
    } finally {
      setUploading(false);
    }
  };

  const handleEditClick = (project) => {
    setEditingProject(project);
    setEditForm({
      title: project.title,
      description: project.description,
      category: project.category
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('admin_token');

    try {
      await axios.put(`${API}/projects/${editingProject.id}`, editForm, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      toast.success('Project updated successfully!');
      setEditingProject(null);
      fetchProjects();
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    }
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    const token = localStorage.getItem('admin_token');
    
    try {
      await axios.delete(`${API}/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Project deleted successfully');
      fetchProjects();
    } catch (error) {
      console.error('Error deleting project:', error);
      toast.error('Failed to delete project');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#ededed] p-6">
      <Toaster position="top-center" theme="dark" />
      
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-bold" data-testid="admin-dashboard-title">Admin Dashboard</h1>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 rounded-full transition-colors"
            data-testid="logout-button"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>

        {/* Upload Form */}
        <motion.div
          className="glass-card p-8 rounded-lg mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          data-testid="upload-form"
        >
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Upload className="w-6 h-6 text-[#D4AF37]" />
            Upload New Project
          </h2>
          
          <form onSubmit={handleUpload} className="space-y-6">
            <div>
              <label className="block text-sm text-[#a1a1aa] mb-2">Project Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:border-[#D4AF37] focus:outline-none transition-colors"
                required
                data-testid="project-title-input"
              />
            </div>
            
            <div>
              <label className="block text-sm text-[#a1a1aa] mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:border-[#D4AF37] focus:outline-none transition-colors resize-none"
                data-testid="project-description-input"
              />
            </div>
            
            <div>
              <label className="block text-sm text-[#a1a1aa] mb-2">Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:border-[#D4AF37] focus:outline-none transition-colors"
                data-testid="project-category-input"
              />
            </div>
            
            <div>
              <label className="block text-sm text-[#a1a1aa] mb-2">Video File (MP4) *</label>
              <input
                id="video-input"
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="w-full px-4 py-3 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#D4AF37] file:text-black file:cursor-pointer hover:file:bg-[#c9a332]"
                required
                data-testid="project-video-input"
              />
            </div>
            
            <button
              type="submit"
              disabled={uploading}
              className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="upload-submit-button"
            >
              {uploading ? 'Uploading...' : 'Upload Project'}
            </button>
          </form>
        </motion.div>

        {/* Projects List */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Manage Projects ({projects.length})</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                className="glass-card p-6 rounded-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                data-testid={`project-item-${index}`}
              >
                <div className="mb-4">
                  <h3 className="text-lg font-bold mb-2">{project.title}</h3>
                  <p className="text-sm text-[#D4AF37] mb-2">{project.category}</p>
                  {project.description && (
                    <p className="text-sm text-[#a1a1aa]">{project.description}</p>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditClick(project)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-[#D4AF37] hover:bg-[#c9a332] text-black rounded-lg transition-colors"
                    data-testid={`edit-project-${index}`}
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                    data-testid={`delete-project-${index}`}
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
          
          {projects.length === 0 && (
            <div className="text-center py-12 text-[#a1a1aa]">
              <p>No projects uploaded yet. Upload your first project above!</p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingProject && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingProject(null)}
            data-testid="edit-modal-overlay"
          >
            <motion.div
              className="glass-card p-8 rounded-lg max-w-2xl w-full relative"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              data-testid="edit-modal"
            >
              <button
                onClick={() => setEditingProject(null)}
                className="absolute top-4 right-4 text-[#a1a1aa] hover:text-white transition-colors"
                data-testid="close-edit-button"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="flex items-center gap-3 mb-8">
                <Edit className="w-8 h-8 text-[#D4AF37]" />
                <h2 className="text-2xl font-bold">Edit Project</h2>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-6" data-testid="edit-form">
                <div>
                  <label className="block text-sm text-[#a1a1aa] mb-2">Project Title *</label>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full px-4 py-3 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:border-[#D4AF37] focus:outline-none transition-colors"
                    required
                    data-testid="edit-title-input"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[#a1a1aa] mb-2">Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:border-[#D4AF37] focus:outline-none transition-colors resize-none"
                    data-testid="edit-description-input"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[#a1a1aa] mb-2">Category</label>
                  <input
                    type="text"
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="w-full px-4 py-3 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:border-[#D4AF37] focus:outline-none transition-colors"
                    data-testid="edit-category-input"
                  />
                </div>

                <p className="text-sm text-[#a1a1aa] italic">Note: Video file cannot be changed. Only metadata can be updated.</p>

                <button
                  type="submit"
                  className="w-full btn-primary"
                  data-testid="edit-submit-button"
                >
                  Update Project
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
