# Scribble - Premium Notes App

A modern, responsive Notes Application built with the **MERN (MongoDB Atlas, Express, React, Node.js)** stack. This application features high-fidelity dark glassmorphic styling, real-time debounced search, custom in-app notifications, and advanced note organization (pinning/favoriting).

---

## 🚀 Quick Start Guide

### 1. Backend Setup
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
4. Update the `.env` file with your MongoDB Atlas Connection String:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/notes_db?retryWrites=true&w=majority
   NODE_ENV=development
   ```
5. Start the API server in development mode:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the application in your browser at `http://localhost:3000`.

---

## 📂 Source Code Files (Comment-Free)

Below are the complete comment-free source code files for reference.

### 1. Backend Code

#### 📄 `backend/package.json`
```json
{
  "name": "notes-app-backend",
  "version": "1.0.0",
  "description": "Backend API for Notes App using MongoDB",
  "main": "server.js",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "mongoose": "^8.4.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.0"
  }
}
```

#### 📄 `backend/server.js`
```javascript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import noteRoutes from './routes/note.routes.js';

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/notes', noteRoutes);

app.get('/', (req, res) => {
  res.send('Notes App API is running...');
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'An internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
```

#### 📄 `backend/config/db.js`
```javascript
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const connString = process.env.MONGODB_URI;
    if (!connString) {
      console.error('Error: MONGODB_URI is not defined in the environment variables.');
      process.exit(1);
    }
    
    const conn = await mongoose.connect(connString);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
```

#### 📄 `backend/models/note.model.js`
```javascript
import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
    },
    content: {
      type: String,
      default: '',
      trim: true,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

noteSchema.index({ isPinned: -1, updatedAt: -1 });

const Note = mongoose.model('Note', noteSchema);

export default Note;
```

#### 📄 `backend/controllers/note.controller.js`
```javascript
import Note from '../models/note.model.js';

export const getNotes = async (req, res) => {
  try {
    const { q } = req.query;
    let queryObj = {};

    if (q) {
      const searchRegex = new RegExp(q, 'i');
      queryObj = {
        $or: [
          { title: searchRegex },
          { content: searchRegex }
        ]
      };
    }

    const notes = await Note.find(queryObj).sort({ isPinned: -1, updatedAt: -1 });
    
    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notes',
      error: error.message
    });
  }
};

export const createNote = async (req, res) => {
  try {
    const { title, content, isPinned } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    const note = await Note.create({
      title,
      content,
      isPinned: isPinned || false
    });

    res.status(201).json({
      success: true,
      data: note
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create note',
      error: error.message
    });
  }
};

export const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, isPinned } = req.body;

    let note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (isPinned !== undefined) note.isPinned = isPinned;

    const updatedNote = await note.save();

    res.status(200).json({
      success: true,
      data: updatedNote
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update note',
      error: error.message
    });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    const note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    await note.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete note',
      error: error.message
    });
  }
};
```

#### 📄 `backend/routes/note.routes.js`
```javascript
import express from 'express';
import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
} from '../controllers/note.controller.js';

const router = express.Router();

router.route('/')
  .get(getNotes)
  .post(createNote);

router.route('/:id')
  .put(updateNote)
  .delete(deleteNote);

export default router;
```

---

### 2. Frontend Code

#### 📄 `frontend/package.json`
```json
{
  "name": "notes-app-frontend",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.378.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.1",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.2.11"
  }
}
```

#### 📄 `frontend/vite.config.js`
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
```

#### 📄 `frontend/index.html`
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📝</text></svg>" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Scribble - Premium Notes App</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

#### 📄 `frontend/src/main.jsx`
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

#### 📄 `frontend/src/App.jsx`
```javascript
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
```

#### 📄 `frontend/src/components/NoteCard.jsx`
```javascript
import React from 'react';
import { Pin, Calendar, Edit3, Trash2 } from 'lucide-react';

const NoteCard = ({ note, onPinToggle, onDelete, onEditClick }) => {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleCardClick = (e) => {
    if (e.target.closest('button')) {
      return;
    }
    onEditClick(note);
  };

  return (
    <div 
      className={`note-card ${note.isPinned ? 'note-card-pinned' : ''}`}
      onClick={handleCardClick}
    >
      <div className="note-header">
        <h3 className="note-title" title={note.title}>{note.title}</h3>
        <button 
          className={`pin-btn ${note.isPinned ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onPinToggle(note._id, !note.isPinned);
          }}
          title={note.isPinned ? 'Unpin note' : 'Pin note'}
        >
          <Pin size={18} fill={note.isPinned ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="note-body">
        {note.content || <span className="text-dim italic">No content</span>}
      </div>

      <div className="note-footer">
        <div className="note-date">
          <Calendar size={12} />
          <span>{formatDate(note.updatedAt || note.createdAt)}</span>
        </div>
        <div className="note-actions">
          <button 
            className="action-icon-btn action-icon-btn-edit"
            onClick={(e) => {
              e.stopPropagation();
              onEditClick(note);
            }}
            title="Edit Note"
          >
            <Edit3 size={15} />
          </button>
          <button 
            className="action-icon-btn action-icon-btn-delete"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note._id);
            }}
            title="Delete Note"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
```

#### 📄 `frontend/src/components/NoteModal.jsx`
```javascript
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const NoteModal = ({ isOpen, onClose, onSave, activeNote }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    if (activeNote) {
      setTitle(activeNote.title || '');
      setContent(activeNote.content || '');
      setIsPinned(activeNote.isPinned || false);
    } else {
      setTitle('');
      setContent('');
      setIsPinned(false);
    }
  }, [activeNote, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Title is required');
      return;
    }
    onSave({
      title: title.trim(),
      content: content.trim(),
      isPinned,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{activeNote ? 'Edit Note' : 'Create New Note'}</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-input"
              placeholder="Give your note a title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Content</label>
            <textarea
              className="form-textarea"
              placeholder="Write down details, tasks, or thoughts..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <label className="form-checkbox-container">
            <input
              type="checkbox"
              className="form-checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
            />
            <span>Pin this note to the top</span>
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {activeNote ? 'Save Changes' : 'Create Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteModal;
```

#### 📄 `frontend/src/index.css`
```css
:root {
  --bg-app: #080b11;
  --bg-canvas: radial-gradient(circle at 50% 0%, #151a2d 0%, #080b11 70%);
  --bg-surface: rgba(17, 24, 39, 0.7);
  --bg-surface-elevated: rgba(31, 41, 55, 0.75);
  
  --border-color: rgba(255, 255, 255, 0.07);
  --border-color-hover: rgba(255, 255, 255, 0.15);
  
  --color-primary: #8b5cf6;
  --color-primary-hover: #a78bfa;
  --color-primary-glow: rgba(139, 92, 246, 0.3);
  
  --color-secondary: #06b6d4;
  --color-secondary-glow: rgba(6, 182, 212, 0.2);
  
  --color-accent: #f59e0b;
  --color-accent-glow: rgba(245, 158, 11, 0.25);
  
  --color-danger: #ef4444;
  --color-danger-glow: rgba(239, 68, 68, 0.2);
  
  --text-main: #f9fafb;
  --text-muted: #9ca3af;
  --text-dim: #6b7280;
  
  --font-family-title: 'Outfit', sans-serif;
  --font-family-body: 'Inter', sans-serif;
  
  --border-radius-sm: 8px;
  --border-radius-md: 14px;
  --border-radius-lg: 24px;
  
  --transition-smooth: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  --transition-fast: all 0.15s ease;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background: var(--bg-app);
  background-image: var(--bg-canvas);
  color: var(--text-main);
  font-family: var(--font-family-body);
  min-height: 100vh;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(8, 11, 17, 0.5);
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 99px;
  border: 2px solid var(--bg-app);
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.25);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-family-title);
  font-weight: 600;
  letter-spacing: -0.02em;
}

.app-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem 1.5rem;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;
  animation: slideDown 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand-icon {
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 20px var(--color-primary-glow);
  color: white;
}

.brand h1 {
  font-size: 1.8rem;
  font-weight: 800;
  background: linear-gradient(to right, #ffffff, #c084fc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.search-bar-container {
  position: relative;
  width: 320px;
}

.search-bar {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.75rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  color: var(--text-main);
  font-family: var(--font-family-body);
  font-size: 0.95rem;
  outline: none;
  transition: var(--transition-smooth);
}

.search-bar:focus {
  background: rgba(255, 255, 255, 0.09);
  border-color: var(--color-primary);
  box-shadow: 0 0 15px var(--color-primary-glow), inset 0 0 8px rgba(255, 255, 255, 0.02);
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
  transition: var(--transition-fast);
}

.search-bar:focus + .search-icon {
  color: var(--color-primary);
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  font-size: 1.25rem;
  color: var(--text-main);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.badge {
  background: rgba(255, 255, 255, 0.08);
  padding: 0.2rem 0.6rem;
  border-radius: 99px;
  font-size: 0.8rem;
  color: var(--text-muted);
  font-weight: 500;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  border-radius: var(--border-radius-md);
  font-family: var(--font-family-title);
  font-weight: 600;
  font-size: 0.95rem;
  border: none;
  cursor: pointer;
  transition: var(--transition-smooth);
}

.btn-primary {
  background: linear-gradient(135deg, var(--color-primary), #7c3aed);
  color: white;
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.25);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-ghost {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-main);
  border: 1px solid var(--border-color);
}

.btn-ghost:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: var(--border-color-hover);
}

.notes-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 1.5rem;
}

.note-card {
  background: var(--bg-surface);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  height: 250px;
  justify-content: space-between;
  position: relative;
  transition: var(--transition-smooth);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  overflow: hidden;
}

.note-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(6, 182, 212, 0.03) 100%);
  opacity: 0;
  transition: var(--transition-smooth);
  z-index: 0;
  pointer-events: none;
}

.note-card:hover {
  transform: translateY(-6px);
  border-color: var(--border-color-hover);
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.35), 0 0 25px rgba(139, 92, 246, 0.05);
}

.note-card:hover::before {
  opacity: 1;
}

.note-card-pinned {
  border-color: rgba(245, 158, 11, 0.3);
  box-shadow: 0 8px 30px rgba(245, 158, 11, 0.05);
}

.note-card-pinned:hover {
  border-color: rgba(245, 158, 11, 0.5);
  box-shadow: 0 12px 35px rgba(245, 158, 11, 0.1);
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  z-index: 1;
}

.note-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.3;
  word-break: break-word;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: var(--transition-fast);
}

.pin-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: var(--text-dim);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-smooth);
}

.pin-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: var(--color-accent);
}

.pin-btn.active {
  color: var(--color-accent);
  filter: drop-shadow(0 0 4px var(--color-accent-glow));
}

.note-body {
  font-family: var(--font-family-body);
  font-size: 0.95rem;
  color: var(--text-muted);
  line-height: 1.6;
  margin: 0.75rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
  flex-grow: 1;
  z-index: 1;
}

.note-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.04);
  font-size: 0.78rem;
  color: var(--text-dim);
  z-index: 1;
}

.note-date {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.note-actions {
  display: flex;
  gap: 0.25rem;
  opacity: 0;
  transform: translateY(4px);
  transition: var(--transition-smooth);
}

.note-card:hover .note-actions {
  opacity: 1;
  transform: translateY(0);
}

.action-icon-btn {
  background: none;
  border: none;
  color: var(--text-dim);
  padding: 6px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-fast);
}

.action-icon-btn:hover {
  background: rgba(255, 255, 255, 0.08);
}

.action-icon-btn-edit:hover {
  color: var(--color-secondary);
}

.action-icon-btn-delete:hover {
  color: var(--color-danger);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5rem 2rem;
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed var(--border-color);
  border-radius: var(--border-radius-lg);
  color: var(--text-muted);
  text-align: center;
  max-width: 500px;
  margin: 2rem auto;
}

.empty-state-icon {
  width: 64px;
  height: 64px;
  color: var(--text-dim);
  margin-bottom: 1.5rem;
  opacity: 0.7;
}

.empty-state h3 {
  font-size: 1.4rem;
  margin-bottom: 0.5rem;
  color: var(--text-main);
}

.empty-state p {
  font-size: 0.95rem;
  color: var(--text-muted);
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(5, 7, 12, 0.85);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.25s ease-out;
}

.modal-container {
  background: var(--bg-surface-elevated);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--border-radius-lg);
  width: 100%;
  max-width: 600px;
  padding: 2rem;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5), 0 0 40px rgba(139, 92, 246, 0.1);
  animation: modalScale 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  font-size: 1.5rem;
  color: var(--text-main);
  background: linear-gradient(to right, #ffffff, #a78bfa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.modal-close {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 6px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-fast);
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-main);
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  font-family: var(--font-family-title);
  font-weight: 500;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.form-input {
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  padding: 0.85rem 1rem;
  color: var(--text-main);
  font-family: var(--font-family-body);
  font-size: 0.95rem;
  outline: none;
  transition: var(--transition-smooth);
}

.form-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 12px var(--color-primary-glow);
}

.form-textarea {
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  padding: 0.85rem 1rem;
  color: var(--text-main);
  font-family: var(--font-family-body);
  font-size: 0.95rem;
  outline: none;
  resize: vertical;
  min-height: 180px;
  line-height: 1.6;
  transition: var(--transition-smooth);
}

.form-textarea:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 12px var(--color-primary-glow);
}

.form-checkbox-container {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  cursor: pointer;
  user-select: none;
  font-size: 0.95rem;
  color: var(--text-main);
  padding: 0.25rem 0;
}

.form-checkbox {
  appearance: none;
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.2);
  outline: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-smooth);
}

.form-checkbox:checked {
  background: var(--color-accent);
  border-color: var(--color-accent);
  box-shadow: 0 0 10px var(--color-accent-glow);
}

.form-checkbox:checked::after {
  content: '✓';
  color: #080b11;
  font-size: 0.8rem;
  font-weight: 900;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.toast-container {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  z-index: 2000;
}

.toast {
  background: rgba(23, 28, 41, 0.9);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  padding: 0.85rem 1.25rem;
  color: var(--text-main);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  min-width: 260px;
}

.toast-success {
  border-left: 4px solid var(--color-secondary);
}

.toast-error {
  border-left: 4px solid var(--color-danger);
}

.toast-info {
  border-left: 4px solid var(--color-primary);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes modalScale {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(40px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@media (max-width: 768px) {
  .app-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1.25rem;
  }
  
  .search-bar-container {
    width: 100%;
  }
  
  .app-container {
    padding: 1.5rem 1rem;
  }
  
  .modal-container {
    padding: 1.5rem;
    max-width: calc(100vw - 2rem);
  }
}
```
