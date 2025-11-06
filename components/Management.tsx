
import React, { useState, useEffect, useCallback } from 'react';
import { ManagementPost } from '../types';
import { callGoogleScript } from '../services/apiService';

interface ManagementProps {
  isManagementLoggedIn: boolean;
  setIsManagementLoggedIn: (isLoggedIn: boolean) => void;
}

const postTypes = ["Announcement", "Duty Timings", "Maintenance", "Future Plans", "Progress Update", "SOPs"];

export const Management: React.FC<ManagementProps> = ({ isManagementLoggedIn, setIsManagementLoggedIn }) => {
  const [posts, setPosts] = useState<ManagementPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [managementPassword, setManagementPassword] = useState('');
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [currentPost, setCurrentPost] = useState<Partial<ManagementPost>>({});
  const [editingPost, setEditingPost] = useState<ManagementPost | null>(null);

  const fetchManagementPassword = useCallback(async () => {
    try {
        const result = await callGoogleScript('getManagementPassword');
        if (result && result.password) {
          setManagementPassword(result.password);
        }
    } catch (error) {
        console.error('Could not fetch management password', error);
    }
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const result = await callGoogleScript('getManagementPosts');
      setPosts(Array.isArray(result) ? result : []);
    } catch (error) {
      console.error("Error fetching management posts:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchManagementPassword();
    fetchPosts();
  }, [fetchManagementPassword, fetchPosts]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === managementPassword) {
      setIsManagementLoggedIn(true);
      setPassword('');
    } else {
      alert('Invalid management password');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const action = editingPost ? 'updateManagementPost' : 'postManagementPost';
    const postData = { ...currentPost };
    if (editingPost) postData.id = editingPost.id;
    
    try {
        await callGoogleScript(action, postData);
        setIsFormVisible(false);
        setEditingPost(null);
        setCurrentPost({});
        fetchPosts();
    } catch(error) {
        alert(`Failed to submit post: ${error}`);
    }
  };

  const handleEdit = (post: ManagementPost) => {
    setEditingPost(post);
    setCurrentPost(post);
    setIsFormVisible(true);
  };
  
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
        try {
            await callGoogleScript('deleteManagementPost', { id });
            fetchPosts();
        } catch(error) {
            alert(`Failed to delete post: ${error}`);
        }
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setCurrentPost({ ...currentPost, [e.target.name]: e.target.value });
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-primary">Management Updates</h2>
        {isManagementLoggedIn && 
            <button onClick={() => { setEditingPost(null); setCurrentPost({}); setIsFormVisible(true); }} className="bg-primary text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-primary-dark transition-colors">
                New Post
            </button>
        }
      </div>

      {!isManagementLoggedIn ? (
        <div className="bg-white rounded-lg p-6 shadow-md max-w-md mx-auto">
          <h3 className="text-xl font-bold mb-4 text-center">Management Access</h3>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter management password"
              className="w-full p-3 border rounded mb-4"
              required
            />
            <button type="submit" className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg shadow hover:bg-primary-dark transition-colors">
              Login
            </button>
          </form>
        </div>
      ) : (
        <>
            {isFormVisible && (
                <div className="bg-white rounded-lg p-6 shadow-md mb-6">
                    <h3 className="text-xl font-bold mb-4">{editingPost ? 'Edit' : 'Create'} Post</h3>
                    <form onSubmit={handleFormSubmit}>
                        <select name="type" value={currentPost.type || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2">
                            <option value="">Select Type</option>
                            {postTypes.map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                        <input type="text" name="title" placeholder="Title" value={currentPost.title || ''} onChange={handleInputChange} required className="w-full p-2 border rounded mb-2" />
                        <textarea name="content" placeholder="Content" value={currentPost.content || ''} onChange={handleInputChange} required rows={5} className="w-full p-2 border rounded mb-4"></textarea>
                        <div className="flex justify-end gap-2">
                           <button type="button" onClick={() => setIsFormVisible(false)} className="bg-gray-300 py-2 px-4 rounded">Cancel</button>
                           <button type="submit" className="bg-primary text-white py-2 px-4 rounded">{editingPost ? 'Update' : 'Post'}</button>
                        </div>
                    </form>
                </div>
            )}
            
            {loading ? <p>Loading posts...</p> : (
                <div className="space-y-4">
                {posts.length > 0 ? posts.map(post => (
                    <div key={post.id} className="bg-white rounded-lg p-5 shadow-md border-l-4 border-secondary relative">
                        {isManagementLoggedIn && (
                            <div className="absolute top-3 right-3 flex gap-2">
                                <button onClick={() => handleEdit(post)} className="w-8 h-8 rounded-full bg-yellow-400 text-white flex items-center justify-center hover:bg-yellow-500">✏️</button>
                                <button onClick={() => handleDelete(post.id)} className="w-8 h-8 rounded-full bg-danger text-white flex items-center justify-center hover:bg-red-700">🗑️</button>
                            </div>
                        )}
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-xl font-bold text-secondary pr-16">{post.title}</h3>
                            <span className="bg-blue-100 text-secondary text-xs font-semibold px-2 py-1 rounded-full">{post.type}</span>
                        </div>
                        <p className="text-gray-600 mb-3 whitespace-pre-wrap">{post.content}</p>
                        <p className="text-xs text-gray-400">Posted on: {new Date(post.timestamp).toLocaleDateString()}</p>
                    </div>
                )) : (
                    <div className="text-center py-10 bg-white rounded-lg shadow">
                         <div className="text-5xl mb-4">🏢</div>
                         <p className="text-gray-500">No management updates available.</p>
                    </div>
                )}
                </div>
            )}
        </>
      )}
    </div>
  );
};
