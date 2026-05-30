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
