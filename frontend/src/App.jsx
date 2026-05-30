import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, FileText, StickyNote, RefreshCw } from 'lucide-react';
import NoteCard from './components/NoteCard';
import NoteModal from './components/NoteModal';

const App = () => {
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeNote, setActiveNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const fetchNotes = useCallback(async (query = '') => {
    setLoading(true);
    try {
      const url = query ? `/api/notes?q=${encodeURIComponent(query)}` : '/api/notes';
      const response = await fetch(url);
      const result = await response.json();
      
      if (result.success) {
        setNotes(result.data);
      } else {
        showToast(result.message || 'Failed to fetch notes', 'error');
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
      showToast('Network error: Unable to connect to server', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchNotes(searchQuery);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, fetchNotes]);

  const handleSaveNote = async (noteData) => {
    try {
      if (activeNote) {
        const response = await fetch(`/api/notes/${activeNote._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(noteData),
        });
        const result = await response.json();

        if (result.success) {
          showToast('Note updated successfully', 'success');
          setIsModalOpen(false);
          setActiveNote(null);
          fetchNotes(searchQuery);
        } else {
          showToast(result.message || 'Failed to update note', 'error');
        }
      } else {
        const response = await fetch('/api/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(noteData),
        });
        const result = await response.json();

        if (result.success) {
          showToast('Note created successfully', 'success');
          setIsModalOpen(false);
          fetchNotes(searchQuery);
        } else {
          showToast(result.message || 'Failed to create note', 'error');
        }
      }
    } catch (error) {
      console.error('Error saving note:', error);
      showToast('Network error: Failed to save note', 'error');
    }
  };

  const handlePinToggle = async (id, newPinStatus) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPinned: newPinStatus }),
      });
      const result = await response.json();

      if (result.success) {
        showToast(newPinStatus ? 'Note pinned to top' : 'Note unpinned', 'info');
        fetchNotes(searchQuery);
      } else {
        showToast('Failed to update pin status', 'error');
      }
    } catch (error) {
      console.error('Error updating pin status:', error);
      showToast('Network error: Failed to toggle pin', 'error');
    }
  };

  const handleDeleteNote = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();

      if (result.success) {
        showToast('Note deleted successfully', 'success');
        fetchNotes(searchQuery);
      } else {
        showToast('Failed to delete note', 'error');
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      showToast('Network error: Failed to delete note', 'error');
    }
  };

  const handleEditClick = (note) => {
    setActiveNote(note);
    setIsModalOpen(true);
  };

  const handleCreateClick = () => {
    setActiveNote(null);
    setIsModalOpen(true);
  };

  const pinnedNotes = notes.filter((n) => n.isPinned);
  const unpinnedNotes = notes.filter((n) => !n.isPinned);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <div className="brand-icon">
            <StickyNote size={24} />
          </div>
          <h1>Scribble</h1>
        </div>
        
        <div className="search-bar-container">
          <input
            type="text"
            className="search-bar"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search size={18} className="search-icon" />
        </div>
      </header>

      <main className="main-content">
        <div className="action-bar">
          <div className="section-title">
            <span>All Scribbles</span>
            <span className="badge">{notes.length}</span>
            {loading && <RefreshCw size={14} className="animate-spin text-dim" style={{ animation: 'spin 1.5s linear infinite' }} />}
          </div>
          <button className="btn btn-primary" onClick={handleCreateClick}>
            <Plus size={18} />
            <span>New Note</span>
          </button>
        </div>

        {notes.length === 0 && !loading ? (
          <div className="empty-state">
            <FileText className="empty-state-icon" />
            <h3>No scribbles found</h3>
            <p>
              {searchQuery 
                ? "We couldn't find any notes matching your search query. Try typing something else!" 
                : "Your space is empty. Start capturing thoughts, tasks, and code snippets now!"
              }
            </p>
            {!searchQuery && (
              <button className="btn btn-primary" onClick={handleCreateClick}>
                <Plus size={18} />
                <span>Create Your First Note</span>
              </button>
            )}
          </div>
        ) : (
          <div className="notes-section">
            {pinnedNotes.length > 0 && (
              <>
                <h4 style={{ color: 'var(--color-accent)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid rgba(245, 158, 11, 0.1)', paddingBottom: '0.5rem' }}>
                  Pinned Notes
                </h4>
                <div className="notes-grid">
                  {pinnedNotes.map((note) => (
                    <NoteCard
                      key={note._id}
                      note={note}
                      onPinToggle={handlePinToggle}
                      onDelete={handleDeleteNote}
                      onEditClick={handleEditClick}
                    />
                  ))}
                </div>
              </>
            )}

            {unpinnedNotes.length > 0 && (
              <>
                {pinnedNotes.length > 0 && (
                  <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem', marginTop: '1rem' }}>
                    Recent Notes
                  </h4>
                )}
                <div className="notes-grid">
                  {unpinnedNotes.map((note) => (
                    <NoteCard
                      key={note._id}
                      note={note}
                      onPinToggle={handlePinToggle}
                      onDelete={handleDeleteNote}
                      onEditClick={handleEditClick}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </main>

      <NoteModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setActiveNote(null);
        }}
        onSave={handleSaveNote}
        activeNote={activeNote}
      />

      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default App;
