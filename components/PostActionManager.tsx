
import React, { useState } from 'react';
import { PinModal } from './PinModal';
import { Post } from '../types/app';

// Sample post data for demonstration. In a real app, this would come from an API call.
const samplePost: Post = {
  postId: 'postABC', // This ID must exist in your "Posts" sheet
  title: 'Community Garage Sale',
  description: 'Annual community garage sale this weekend. Come find some treasures!',
  userId: 'user123', // This ID must exist in your "Users" sheet
};

export const PostActionManager: React.FC = () => {
  const [post, setPost] = useState<Post>(samplePost);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'edit' | 'delete' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  // State for the new post data during an edit
  const [editedTitle, setEditedTitle] = useState(post.title);
  const [editedDescription, setEditedDescription] = useState(post.description);

  const openModal = (type: 'edit' | 'delete') => {
    setActionType(type);
    setIsModalOpen(true);
    setFeedback(null); // Clear previous feedback
  };

  const handlePinSubmit = async (pin: string) => {
    if (!actionType) return;
    setIsLoading(true);
    setFeedback(null);

    const body: {
        postId: string;
        action: 'edit' | 'delete';
        pin: string;
        data?: { title: string, description: string };
    } = {
      postId: post.postId,
      action: actionType,
      pin,
    };

    if (actionType === 'edit') {
      body.data = { title: editedTitle, description: editedDescription };
    }

    try {
      const response = await fetch('/api/postAction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'An error occurred.');
      }
      
      setFeedback({ type: 'success', message: result.message });
      if (actionType === 'edit') {
        // Optimistically update the UI
        setPost(prev => ({ ...prev, title: editedTitle, description: editedDescription }));
      } else {
        // On delete, we can show a placeholder
        setPost(prev => ({...prev, title: "[DELETED]", description: "This post has been removed."}));
      }
      setIsModalOpen(false);

    } catch (error: any) {
      setFeedback({ type: 'error', message: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">Post Management</h1>
      
      <div className="border border-gray-200 p-4 rounded-lg mb-4">
        <h2 className="text-2xl font-semibold text-primary mb-2">{post.title}</h2>
        <p className="text-gray-600 mb-4">{post.description}</p>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => openModal('edit')}
            className="px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            Edit Post
          </button>
          <button
            onClick={() => openModal('delete')}
            className="px-4 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            Delete Post
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`p-3 rounded-md text-center font-medium ${
            feedback.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
            {feedback.message}
        </div>
      )}

      {isModalOpen && (
        <PinModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handlePinSubmit}
          isLoading={isLoading}
          actionType={actionType!}
          feedback={feedback}
        >
          {/* Children for edit form */}
          {actionType === 'edit' && (
            <div className="text-left mb-4">
               <label className="block text-sm font-medium text-gray-700">Title</label>
               <input 
                 type="text"
                 value={editedTitle}
                 onChange={(e) => setEditedTitle(e.target.value)}
                 className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
               />
               <label className="block text-sm font-medium text-gray-700 mt-2">Description</label>
               <textarea 
                 value={editedDescription}
                 onChange={(e) => setEditedDescription(e.target.value)}
                 rows={3}
                 className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
               />
            </div>
          )}
        </PinModal>
      )}
    </div>
  );
};
