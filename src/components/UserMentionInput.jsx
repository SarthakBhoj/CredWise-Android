import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, CheckCircle } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import axios from 'axios';

const UserMentionInput = forwardRef(({ 
  value, 
  onChange, 
  onKeyPress, 
  placeholder, 
  className = "",
  disabled = false 
}, ref) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  
  const textareaRef = useRef(ref || null);
  const suggestionsRef = useRef(null);

  // Search for users when @ is typed
  const searchUsers = async (query) => {
    if (query.length < 1) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      const token = localStorage.getItem('credwise_token');
      
      const response = await axios.get(
        `${apiUrl}/community/users/search?q=${encodeURIComponent(query)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSuggestions(response.data.users);
      }
    } catch (error) {
      console.error('Error searching users:', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle text change and detect @ mentions
  const handleTextChange = (e) => {
    const newValue = e.target.value;
    const cursorPos = e.target.selectionStart;
    
    onChange(newValue);
    setCursorPosition(cursorPos);

    // Check if we're typing after an @
    const textBeforeCursor = newValue.substring(0, cursorPos);
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/);
    
    if (mentionMatch) {
      const query = mentionMatch[1];
      setMentionQuery(query);
      setShowSuggestions(true);
      searchUsers(query);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
      setMentionQuery('');
    }
  };

  // Handle mention selection
  const selectMention = (user) => {
    const textBeforeCursor = value.substring(0, cursorPosition);
    const textAfterCursor = value.substring(cursorPosition);
    
    // Replace the @query with @username
    const beforeMention = textBeforeCursor.replace(/@\w*$/, '');
    const newValue = `${beforeMention}@${user.full_name.replace(/\s+/g, '')} ${textAfterCursor}`;
    
    onChange(newValue);
    setShowSuggestions(false);
    setSuggestions([]);
    setMentionQuery('');
    
    // Focus back to textarea
    setTimeout(() => {
      const textarea = ref?.current || textareaRef.current;
      if (textarea) {
        textarea.focus();
        const newCursorPos = beforeMention.length + user.full_name.replace(/\s+/g, '').length + 2;
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  // Handle keyboard navigation in suggestions
  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) {
      if (onKeyPress) onKeyPress(e);
      return;
    }

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      // Handle arrow key navigation (implement if needed)
    } else if (e.key === 'Enter' && suggestions.length > 0) {
      e.preventDefault();
      selectMention(suggestions[0]); // Select first suggestion
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSuggestions([]);
    } else {
      if (onKeyPress) onKeyPress(e);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const textarea = ref?.current || textareaRef.current;
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target) &&
          textarea && !textarea.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getUserInitials = (fullName) => {
    if (!fullName) return 'U';
    return fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="relative">
      <textarea
        ref={ref || textareaRef}
        value={value}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full min-h-[60px] resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      />
      
      {/* Mention Suggestions */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            ref={suggestionsRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-1 bg-background border border-border rounded-md shadow-lg max-h-48 overflow-y-auto"
          >
            {loading ? (
              <div className="p-3 text-center text-sm text-muted-foreground">
                Searching users...
              </div>
            ) : suggestions.length > 0 ? (
              <div className="py-1">
                {suggestions.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => selectMention(user)}
                    className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-muted transition-colors"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {getUserInitials(user.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm truncate">
                          {user.full_name}
                        </span>
                        {user.is_verified && (
                          <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground truncate">
                        {user.email}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : mentionQuery.length > 0 ? (
              <div className="p-3 text-center text-sm text-muted-foreground">
                No users found for "{mentionQuery}"
              </div>
            ) : (
              <div className="p-3 text-center text-sm text-muted-foreground">
                Type to search users...
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

UserMentionInput.displayName = 'UserMentionInput';

export default UserMentionInput;