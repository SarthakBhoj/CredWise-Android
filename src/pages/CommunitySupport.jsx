import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  MessageSquare,
  Hash,
  Send,
  ThumbsUp,
  ThumbsDown,
  Reply,
  Bot,
  Users,
  Plus,
  Search,
  MoreVertical,
  Smile,
  AtSign,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Zap,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import UserMentionInput from "../components/UserMentionInput";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { ScrollArea } from "../components/ui/scroll-area";
import { Separator } from "../components/ui/separator";
import { Alert, AlertDescription } from "../components/ui/alert";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import "../styles/markdown.css";

const CommunitySupport = () => {
  // State management
  const [loading, setLoading] = useState(false);
  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Refs
  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);

  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  // Auto-scroll to bottom only within the messages container
  const scrollToBottom = (force = false) => {
    if (!messagesEndRef.current || !force) return;

    // Find the messages scroll container (ScrollArea viewport)
    const scrollContainer =
      messagesEndRef.current.closest("[data-radix-scroll-area-viewport]") ||
      messagesEndRef.current.parentElement;

    if (scrollContainer) {
      // Scroll the container, not the whole page
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
    } else {
      // Fallback: scroll into view but only within the container
      messagesEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
        inline: "nearest",
      });
    }
  };

  useEffect(() => {
    // Smart auto-scroll: only if user is near bottom of messages container
    if (messages.length > 0) {
      const scrollContainer =
        messagesEndRef.current?.closest("[data-radix-scroll-area-viewport]") ||
        messagesEndRef.current?.parentElement;

      if (scrollContainer) {
        const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;

        // Only auto-scroll if user is near bottom of messages
        if (isNearBottom) {
          setTimeout(() => scrollToBottom(true), 100);
        }
      }
    }
  }, [messages]);

  // Load channels on component mount
  useEffect(() => {
    if (isAuthenticated) {
      loadChannels();
    }
  }, [isAuthenticated]);

  // Set up periodic refresh when channel is selected (SSE disabled)
  useEffect(() => {
    if (selectedChannel && isAuthenticated) {
      loadMessages(selectedChannel.id);
      // Force scroll only on initial channel load
      setTimeout(() => scrollToBottom(true), 100);

      // Set up periodic refresh every 15 seconds for fresh content (NO AUTO-SCROLL)
      const refreshInterval = setInterval(() => {
        if (selectedChannel && isAuthenticated) {
          loadMessages(selectedChannel.id); // Just refresh, no scrolling
        }
      }, 15000);

      return () => {
        clearInterval(refreshInterval);
      };
    }
  }, [selectedChannel, isAuthenticated]);

  const loadChannels = async () => {
    try {
      const apiUrl =
        import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
      const token = localStorage.getItem("credwise_token");

      const response = await axios.get(`${apiUrl}/community/channels`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setChannels(response.data);

      // Auto-select first channel if none selected
      if (response.data.length > 0 && !selectedChannel) {
        setSelectedChannel(response.data[0]);
      }
    } catch (error) {
      console.error("Error loading channels:", error);
      toast.error("Failed to load channels");
    }
  };

  const loadMessages = async (channelId, before = null) => {
    setLoading(true);
    try {
      const apiUrl =
        import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
      const token = localStorage.getItem("credwise_token");

      if (!token) {
        console.log("No token available for loading messages");
        return;
      }

      const params = new URLSearchParams({ limit: "50" });
      if (before) params.append("before", before);

      const response = await axios.get(
        `${apiUrl}/community/channels/${channelId}/messages?${params}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // Timestamp parsing is now working correctly

      setMessages(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log("Token expired, user needs to re-login");
        // Don't show error toast for expired tokens during periodic refresh
        return;
      }
      console.error("Error loading messages:", error);
      toast.error("Failed to load messages");
    } finally {
      setLoading(false);
    }
  };

  const setupSSEConnection = (channelId) => {
    // Temporarily disable SSE to ensure community works reliably
    // Real-time updates will be handled by manual refresh after actions
    console.log("SSE disabled - using manual refresh mode");
    return;

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const apiUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
    const token = localStorage.getItem("credwise_token");

    // Skip SSE if no token
    if (!token) {
      console.log("No token available for SSE connection");
      return;
    }

    // Pass token as query parameter since EventSource doesn't support custom headers
    const eventSource = new EventSource(
      `${apiUrl}/community/channels/${channelId}/sse?token=${encodeURIComponent(token)}`,
    );

    eventSource.onopen = () => {
      console.log("SSE connection opened");
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleSSEEvent(data);
      } catch (error) {
        console.error("Error parsing SSE event:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.error("SSE connection error:", error);

      // Close the connection to prevent infinite retries
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }

      // Attempt to reconnect after 10 seconds (less aggressive)
      setTimeout(() => {
        if (selectedChannel && isAuthenticated) {
          console.log("Attempting to reconnect SSE...");
          setupSSEConnection(selectedChannel.id);
        }
      }, 10000);
    };

    eventSourceRef.current = eventSource;
  };

  const handleSSEEvent = (eventData) => {
    switch (eventData.event) {
      case "new_message":
        const newMessage = eventData.data;
        setMessages((prev) => {
          // Check if message already exists to avoid duplicates
          const exists = prev.some((msg) => msg.id === newMessage.id);
          if (exists) return prev;
          return [...prev, newMessage];
        });
        break;

      case "vote_update":
        const { message_id, upvotes, downvotes } = eventData.data;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === message_id ? { ...msg, upvotes, downvotes } : msg,
          ),
        );
        break;

      case "user_joined":
        const userInfo = eventData.data;
        setOnlineUsers((prev) => {
          const exists = prev.some((u) => u.id === userInfo.id);
          if (exists) return prev;
          return [...prev, userInfo];
        });
        break;

      case "connected":
        console.log("Connected to channel:", eventData.data.channel_id);
        break;

      case "keepalive":
        // Just keep the connection alive
        break;

      default:
        console.log("Unknown SSE event:", eventData.event);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChannel) return;

    try {
      const apiUrl =
        import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
      const token = localStorage.getItem("credwise_token");

      const response = await axios.post(
        `${apiUrl}/community/channels/${selectedChannel.id}/messages`,
        {
          content: newMessage,
          mentions: extractMentions(newMessage),
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setNewMessage("");

      // Only scroll after sending YOUR OWN message
      setTimeout(() => {
        loadMessages(selectedChannel.id);
        scrollToBottom(true); // Force scroll only after sending
      }, 500);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    }
  };

  const sendReply = async (parentMessageId) => {
    if (!replyContent.trim()) return;

    try {
      const apiUrl =
        import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
      const token = localStorage.getItem("credwise_token");

      const response = await axios.post(
        `${apiUrl}/community/messages/${parentMessageId}/reply`,
        {
          content: replyContent,
          mentions: extractMentions(replyContent),
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setReplyContent("");
      setReplyingTo(null);

      // Only scroll after sending YOUR OWN reply
      setTimeout(() => {
        loadMessages(selectedChannel.id);
        scrollToBottom(true); // Force scroll only after replying
      }, 500);
    } catch (error) {
      console.error("Error sending reply:", error);
      toast.error("Failed to send reply");
    }
  };

  const voteMessage = async (messageId, voteType) => {
    try {
      const apiUrl =
        import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
      const token = localStorage.getItem("credwise_token");

      const response = await axios.post(
        `${apiUrl}/community/messages/${messageId}/vote`,
        { vote_type: voteType },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // Update the message locally if SSE is not working
      const updatedMessage = response.data;
      setMessages((prev) =>
        prev.map((msg) => (msg.id === messageId ? updatedMessage : msg)),
      );
    } catch (error) {
      console.error("Error voting on message:", error);
      toast.error("Failed to vote on message");
    }
  };

  const extractMentions = (content) => {
    const mentionRegex = /@(\w+)/g;
    const mentions = [];
    let match;

    while ((match = mentionRegex.exec(content)) !== null) {
      mentions.push(`@${match[1].toLowerCase()}`);
    }

    return mentions;
  };

  const getUserInitials = (fullName) => {
    if (!fullName) return "U";
    return fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleKeyPress = (e, action) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      action();
    }
  };

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, show login prompt
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-xl w-fit">
              <MessageSquare className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please log in to access the community
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/auth")} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div
      className="bg-background flex flex-col overflow-hidden"
      style={{ height: 'calc(100vh - 64px - env(safe-area-inset-top, 0px))' }}
    >
      {/* ── MOBILE: two-screen approach (channels list OR chat) ── */}
      {/* ── DESKTOP: side-by-side ── */}
      <div className="flex flex-1 min-h-0">

        {/* ── LEFT: Channels Sidebar ── */}
        {/* On mobile: full screen when no channel selected, hidden when channel selected */}
        {/* On desktop: always visible fixed width */}
        <div className={`
          flex flex-col bg-white border-r
          ${selectedChannel ? 'hidden lg:flex lg:w-72' : 'flex w-full lg:w-72'}
        `}>
          {/* Header */}
          <div className="p-4 border-b bg-gradient-to-r from-teal-600 to-teal-700">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <MessageSquare className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold text-white">Community</h1>
                <p className="text-xs text-teal-100">{channels.length} channels</p>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-teal-200" />
              <Input
                placeholder="Search channels..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 bg-white/20 border-white/30 text-white placeholder:text-teal-200 focus:bg-white/30"
              />
            </div>
          </div>

          {/* Channels List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {channels
              .filter((ch) =>
                ch.display_name.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setSelectedChannel(channel)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                    selectedChannel?.id === channel.id
                      ? "bg-teal-50 border border-teal-200 text-teal-700"
                      : "hover:bg-stone-50 border border-transparent"
                  }`}
                >
                  <div className={`p-2 rounded-lg flex-shrink-0 ${
                    selectedChannel?.id === channel.id ? "bg-teal-100" : "bg-stone-100"
                  }`}>
                    <Hash className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{channel.display_name}</p>
                    <p className="text-xs text-stone-400 truncate">{channel.description}</p>
                  </div>
                  {channel.message_count > 0 && (
                    <Badge variant="secondary" className="text-xs flex-shrink-0">
                      {channel.message_count}
                    </Badge>
                  )}
                </button>
              ))}
          </div>

          {/* Online Users */}
          <div className="p-3 border-t bg-stone-50">
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-4 w-4 text-stone-400" />
              <span className="text-xs font-semibold text-stone-600">Online</span>
              <div className="h-2 w-2 bg-green-500 rounded-full ml-auto" />
            </div>
            <div className="flex items-center gap-2">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="text-xs bg-teal-600 text-white">
                  {getUserInitials(user?.full_name)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs font-medium text-stone-700">{user?.full_name} (You)</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Chat Area ── */}
        {/* On mobile: full screen when channel selected, hidden otherwise */}
        {/* On desktop: always visible flex-1 */}
        <div className={`
          flex-col flex-1 min-w-0
          ${selectedChannel ? 'flex' : 'hidden lg:flex'}
        `}>
          {selectedChannel ? (
            <>
              {/* Channel Header */}
              <div className="flex-shrink-0 bg-white border-b px-4 py-3 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  {/* Back button — mobile only */}
                  <button
                    onClick={() => setSelectedChannel(null)}
                    className="lg:hidden p-1.5 hover:bg-stone-100 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5 text-stone-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <div className="p-1.5 bg-teal-50 rounded-lg">
                    <Hash className="h-4 w-4 text-teal-600" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-stone-900">{selectedChannel.display_name}</h2>
                    <p className="text-xs text-stone-400 truncate max-w-[200px]">{selectedChannel.description}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => loadMessages(selectedChannel.id)}
                  disabled={loading}
                  className="h-8 w-8 p-0"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                </Button>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
                {loading && messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600 mx-auto mb-2" />
                      <p className="text-sm text-stone-400">Loading messages...</p>
                    </div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <MessageSquare className="h-10 w-10 text-stone-300 mx-auto mb-3" />
                      <h3 className="text-sm font-medium text-stone-600 mb-1">No messages yet</h3>
                      <p className="text-xs text-stone-400">Be the first to start the conversation!</p>
                    </div>
                  </div>
                ) : (
                  messages.map((message) => (
                    <MessageComponent
                      key={message.id}
                      message={message}
                      currentUserId={user?.id}
                      onVote={voteMessage}
                      onReply={(msg) => setReplyingTo(msg)}
                      getUserInitials={getUserInitials}
                    />
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Bar */}
              <AnimatePresence>
                {replyingTo && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex-shrink-0 px-3 py-2 bg-teal-50 border-t border-teal-100"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Reply className="h-3 w-3 text-teal-600" />
                      <span className="text-xs text-stone-500">
                        Replying to <span className="font-semibold text-stone-700">{replyingTo.user.full_name}</span>
                      </span>
                      <button onClick={() => setReplyingTo(null)} className="ml-auto text-stone-400 hover:text-stone-600 text-lg leading-none">×</button>
                    </div>
                    <div className="flex gap-2">
                      <UserMentionInput
                        placeholder="Type your reply..."
                        value={replyContent}
                        onChange={setReplyContent}
                        onKeyPress={(e) => handleKeyPress(e, () => sendReply(replyingTo.id))}
                        className="flex-1 min-h-[44px] resize-none text-sm"
                      />
                      <Button onClick={() => sendReply(replyingTo.id)} disabled={!replyContent.trim()} size="sm" className="self-end">
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Message Input */}
              <div className="flex-shrink-0 border-t bg-white px-3 py-3">
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <UserMentionInput
                      ref={messageInputRef}
                      placeholder={`Message #${selectedChannel.display_name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                      value={newMessage}
                      onChange={setNewMessage}
                      onKeyPress={(e) => handleKeyPress(e, sendMessage)}
                      className="w-full min-h-[44px] max-h-[100px] resize-none text-sm rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
                    />
                  </div>
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="flex-shrink-0 h-11 w-11 bg-teal-600 hover:bg-teal-700 disabled:bg-stone-300 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-colors shadow-sm"
                  >
                    <Send className="h-4 w-4 text-white" />
                  </button>
                </div>
                <p className="text-xs text-stone-400 mt-1.5">Use @credwise to mention the AI · Enter to send</p>
              </div>
            </>
          ) : (
            /* Desktop empty state */
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Hash className="h-12 w-12 text-stone-300 mx-auto mb-3" />
                <h3 className="text-base font-medium text-stone-600 mb-1">Select a channel</h3>
                <p className="text-sm text-stone-400">Choose a channel from the sidebar to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Message Component
const MessageComponent = ({
  message,
  currentUserId,
  onVote,
  onReply,
  getUserInitials,
}) => {
  const [showActions, setShowActions] = useState(false);
  const isCurrentUser = message.user.id === currentUserId;
  const isAIBot = message.is_ai_response;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-3 shadow-sm border ${
        isAIBot
          ? "bg-teal-50 border-teal-100"
          : isCurrentUser
          ? "bg-blue-50 border-blue-100 ml-6"
          : "bg-white border-stone-100"
      }`}
    >
      <div className="flex gap-2.5">
        {/* Avatar */}
        <Avatar className="h-8 w-8 flex-shrink-0">
          <AvatarFallback
            className={`text-xs font-semibold ${
              isAIBot
                ? "bg-teal-600 text-white"
                : isCurrentUser
                ? "bg-blue-500 text-white"
                : "bg-stone-200 text-stone-700"
            }`}
          >
            {isAIBot ? <Bot className="h-4 w-4" /> : getUserInitials(message.user.full_name)}
          </AvatarFallback>
        </Avatar>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Name + badge */}
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span className={`text-xs font-semibold ${isAIBot ? "text-teal-700" : isCurrentUser ? "text-blue-700" : "text-stone-700"}`}>
              {message.user.full_name}
            </span>
            {isAIBot && (
              <span className="text-[10px] bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded-full font-medium">AI</span>
            )}
            {message.user.is_verified && (
              <CheckCircle className="h-3 w-3 text-green-500" />
            )}
          </div>

          {/* Message text */}
          <div className="text-sm leading-relaxed community-markdown break-words" style={{ color: "#1c1917" }}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p style={{ color: "#1c1917", marginBottom: "4px" }}>{children}</p>,
                strong: ({ children }) => <strong style={{ color: "#1c1917", fontWeight: "700" }}>{children}</strong>,
                em: ({ children }) => <em style={{ color: "#1c1917" }}>{children}</em>,
                ul: ({ children }) => <ul style={{ color: "#1c1917", paddingLeft: "16px" }}>{children}</ul>,
                ol: ({ children }) => <ol style={{ color: "#1c1917", paddingLeft: "16px" }}>{children}</ol>,
                li: ({ children }) => <li style={{ color: "#1c1917" }}>{children}</li>,
                blockquote: ({ children }) => (
                  <blockquote style={{ color: "#374151", background: "#f3f4f6", borderLeft: "3px solid #14b8a6", paddingLeft: "8px", margin: "4px 0" }}>
                    {children}
                  </blockquote>
                ),
                code: ({ inline, children }) =>
                  inline ? (
                    <code style={{ color: "#dc2626", background: "#f3f4f6", padding: "1px 4px", borderRadius: "3px", fontSize: "12px" }}>{children}</code>
                  ) : (
                    <pre style={{ background: "#f3f4f6", padding: "8px", borderRadius: "6px", overflow: "auto" }}>
                      <code style={{ color: "#1c1917", fontSize: "12px" }}>{children}</code>
                    </pre>
                  ),
                h1: ({ children }) => <h1 style={{ color: "#0f766e", fontWeight: "700", fontSize: "16px" }}>{children}</h1>,
                h2: ({ children }) => <h2 style={{ color: "#0f766e", fontWeight: "700", fontSize: "14px" }}>{children}</h2>,
                h3: ({ children }) => <h3 style={{ color: "#0f766e", fontWeight: "700", fontSize: "13px" }}>{children}</h3>,
                a: ({ href, children }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "#0f766e", textDecoration: "underline" }}>{children}</a>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>

          {/* Mentions */}
          {message.mentions.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {message.mentions.map((mention, index) => (
                <span key={index} className="text-[10px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded-full">{mention}</span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-1 mt-2">
            <button
              onClick={() => onVote(message.id, "upvote")}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-colors ${
                message.user_vote === "upvote" ? "bg-green-100 text-green-700" : "text-stone-400 hover:bg-stone-100"
              }`}
            >
              <ThumbsUp className="h-3 w-3" />
              {message.upvotes}
            </button>
            <button
              onClick={() => onVote(message.id, "downvote")}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-colors ${
                message.user_vote === "downvote" ? "bg-red-100 text-red-700" : "text-stone-400 hover:bg-stone-100"
              }`}
            >
              <ThumbsDown className="h-3 w-3" />
              {message.downvotes}
            </button>
            <button
              onClick={() => onReply(message)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-stone-400 hover:bg-stone-100 transition-colors"
            >
              <Reply className="h-3 w-3" />
              {message.reply_count > 0 && message.reply_count}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CommunitySupport;
