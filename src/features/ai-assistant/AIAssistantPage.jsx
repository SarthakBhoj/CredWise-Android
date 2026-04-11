import React, { useState, useRef, useEffect } from "react";
import {
    Send,
    Loader2,
    Bot,
    User,
    Sparkles,
    MessageSquare,
    Trash2,
    Upload,
    FileText,
    X,
    Plus,
    Clock,
    MoreVertical,
    ChevronLeft,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useAuth } from "../../contexts/AuthContext";
import { aiAssistantApi } from "./api";
import toast from "react-hot-toast";

// ==================== COMPONENTS ====================

// Chat Message Component
const ChatMessage = ({ message, isUser, isStreaming }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""} group`}
        >
            <div
                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-md ${isUser
                        ? "bg-teal-600"
                        : "bg-gradient-to-br from-purple-500 to-indigo-600"
                    }`}
            >
                {isUser ? (
                    <User className="w-4 h-4 text-white" />
                ) : (
                    <Bot className="w-4 h-4 text-white" />
                )}
            </div>

            <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm hover:shadow-md transition-all duration-200 ${isUser
                        ? "bg-teal-600 text-white shadow-teal-200"
                        : "bg-white border border-stone-200 text-stone-800 shadow-stone-200"
                    }`}
            >
                {isUser ? (
                    <p className="text-sm whitespace-pre-wrap">{message}</p>
                ) : (
                    <div className="prose prose-sm prose-stone max-w-none">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                p: ({ node, ...props }) => (
                                    <p className="mb-2 last:mb-0" {...props} />
                                ),
                                ul: ({ node, ...props }) => (
                                    <ul className="list-disc list-inside mb-2" {...props} />
                                ),
                                ol: ({ node, ...props }) => (
                                    <ol className="list-decimal list-inside mb-2" {...props} />
                                ),
                                li: ({ node, ...props }) => (
                                    <li className="text-sm" {...props} />
                                ),
                                strong: ({ node, ...props }) => (
                                    <strong className="font-semibold text-stone-900" {...props} />
                                ),
                                code: ({ node, inline, ...props }) =>
                                    inline ? (
                                        <code
                                            className="bg-stone-100 px-1 py-0.5 rounded text-xs"
                                            {...props}
                                        />
                                    ) : (
                                        <code
                                            className="block bg-stone-100 p-2 rounded text-xs overflow-x-auto"
                                            {...props}
                                        />
                                    ),
                            }}
                        >
                            {message}
                        </ReactMarkdown>
                        {isStreaming && (
                            <span className="inline-block w-2 h-4 bg-teal-600 animate-pulse ml-1" />
                        )}
                    </div>
                )}
            </div>
        </motion.div>
    );
}

// Suggested Prompts Component
function SuggestedPrompts({ onSelect }) {
    const prompts = [
        { icon: "💰", text: "Calculate EMI for ₹10 lakh loan at 10% for 5 years" },
        { icon: "📊", text: "How can I improve my credit score?" },
        { icon: "🏠", text: "What are the home loan options available?" },
        { icon: "💡", text: "Tips for managing personal finances" },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
            {prompts.map((prompt, idx) => (
                <button
                    key={idx}
                    onClick={() => onSelect(prompt.text)}
                    className="flex items-center gap-3 p-3 bg-white/50 border border-stone-200 rounded-xl hover:border-teal-300 hover:bg-teal-50 transition-all text-left group shadow-sm hover:shadow-md"
                >
                    <span className="text-xl">{prompt.icon}</span>
                    <span className="text-sm text-stone-600 group-hover:text-teal-700">
                        {prompt.text}
                    </span>
                </button>
            ))}
        </div>
    );
}

// Session List Component - Sidebar
function SessionList({
    sessions,
    currentSessionId,
    onSelectSession,
    onNewChat,
    onDeleteSession,
}) {
    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffHours = diffMs / (1000 * 60 * 60);

        if (diffHours < 1) return "Just now";
        if (diffHours < 24) return `${Math.floor(diffHours)}h ago`;
        if (diffHours < 48) return "Yesterday";
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    return (
        <div className="h-full flex flex-col">
            {/* New Chat Button */}
            <div className="p-3 border-b border-stone-200">
                <button
                    onClick={onNewChat}
                    className="w-full flex items-center gap-2 px-4 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl transition-colors font-medium shadow-sm"
                >
                    <Plus className="w-5 h-5" />
                    New Chat
                </button>
            </div>

            {/* Sessions List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {sessions.length === 0 ? (
                    <div className="text-center py-8 text-stone-400">
                        <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No conversations yet</p>
                    </div>
                ) : (
                    sessions.map((session) => (
                        <div
                            key={session.session_id}
                            className={`group relative flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-all ${currentSessionId === session.session_id
                                    ? "bg-teal-100 border border-teal-200"
                                    : "hover:bg-stone-100"
                                }`}
                            onClick={() => onSelectSession(session.session_id)}
                        >
                            <MessageSquare className="w-4 h-4 text-stone-400 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-stone-900 truncate">
                                    {session.title || "New Conversation"}
                                </p>
                                <p className="text-xs text-stone-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {formatDate(session.updated_at)}
                                </p>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteSession(session.session_id);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded transition-all"
                                title="Delete conversation"
                            >
                                <Trash2 className="w-4 h-4 text-red-500" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

// Upload Loading Overlay
function UploadOverlay({ isVisible, progress }) {
    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="bg-white rounded-2xl p-8 shadow-2xl max-w-sm w-full mx-4"
                    >
                        <div className="flex flex-col items-center">
                            {/* Animated upload icon */}
                            <div className="relative mb-6">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-100 to-teal-200 flex items-center justify-center">
                                    <FileText className="w-10 h-10 text-teal-600" />
                                </div>
                                <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin" />
                            </div>

                            <h3 className="text-lg font-semibold text-stone-900 mb-2">
                                Processing Document
                            </h3>
                            <p className="text-sm text-stone-500 text-center mb-4">
                                {progress || "Extracting text and creating embeddings..."}
                            </p>

                            {/* Progress bar */}
                            <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-teal-500 to-teal-600"
                                    initial={{ width: "10%" }}
                                    animate={{ width: "90%" }}
                                    transition={{ duration: 8, ease: "easeInOut" }}
                                />
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

// ==================== MAIN COMPONENT ====================

export default function AIAssistantPage() {
    const { user } = useAuth();

    // State
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [showUpload, setShowUpload] = useState(false);
    const [documents, setDocuments] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(true);

    const messagesContainerRef = useRef(null);
    const inputRef = useRef(null);

    // User ID for API calls
    const userId = user?.id || "demo-user-1";

    // Load sessions on mount
    useEffect(() => {
        loadSessions();
        loadDocuments();
    }, [user]);

    const loadSessions = async (skipAutoSelect = false) => {
        try {
            const result = await aiAssistantApi.getUserSessions(userId);
            if (result.success) {
                setSessions(result.sessions || []);

                // Auto-select most recent session ONLY on initial load (not after sending message)
                // and ONLY if there are no current messages being displayed
                if (
                    !skipAutoSelect &&
                    !sessionId &&
                    messages.length === 0 &&
                    result.sessions?.length > 0
                ) {
                    const mostRecent = result.sessions[0];
                    await selectSession(mostRecent.session_id);
                }
            }
        } catch (error) {
            console.error("Error loading sessions:", error);
        }
        setIsLoadingHistory(false);
    };

    const selectSession = async (sid) => {
        setSessionId(sid);
        setIsLoadingHistory(true);

        try {
            const result = await aiAssistantApi.getSessionHistory(sid);
            if (result.success && result.messages?.length > 0) {
                const loadedMessages = result.messages.map((msg) => ({
                    role: msg.role === "human" ? "user" : "assistant",
                    content: msg.content,
                    isStreaming: false,
                }));
                setMessages(loadedMessages);
            } else {
                setMessages([]);
            }
        } catch (error) {
            console.error("Error loading session history:", error);
            setMessages([]);
        }
        setIsLoadingHistory(false);
    };

    const loadDocuments = async () => {
        try {
            const result = await aiAssistantApi.listDocuments(userId);
            if (result.success) {
                setDocuments(result.documents || []);
            }
        } catch (error) {
            console.error("Error loading documents:", error);
        }
    };

    // Scroll to bottom when messages change
    const scrollToBottom = () => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop =
                messagesContainerRef.current.scrollHeight;
        }
    };

    useEffect(() => {
        requestAnimationFrame(scrollToBottom);
    }, [messages]);

    // Handlers
    const handleNewChat = () => {
        setSessionId(null);
        setMessages([]);
        inputRef.current?.focus();
    };

    const handleDeleteSession = async (sid) => {
        if (!confirm("Delete this conversation?")) return;

        try {
            await aiAssistantApi.deleteSession(sid);
            setSessions((prev) => prev.filter((s) => s.session_id !== sid));

            if (sessionId === sid) {
                handleNewChat();
            }
            toast.success("Conversation deleted");
        } catch (error) {
            console.error("Error deleting session:", error);
            toast.error("Failed to delete conversation");
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput("");
        setIsLoading(true);

        // Add user message
        setMessages((prev) => [...prev, { role: "user", content: userMessage }]);

        // Add placeholder for AI response
        setMessages((prev) => [
            ...prev,
            { role: "assistant", content: "", isStreaming: true },
        ]);

        try {
            let fullResponse = "";
            let newSessionId = sessionId;

            aiAssistantApi.streamChatMessage(
                userMessage,
                sessionId,
                true,
                // onToken
                (token, sid) => {
                    if (sid && !newSessionId) {
                        newSessionId = sid;
                        setSessionId(sid);
                    }
                    fullResponse += token;
                    setMessages((prev) => {
                        const newMessages = [...prev];
                        const lastIdx = newMessages.length - 1;
                        if (newMessages[lastIdx]?.role === "assistant") {
                            newMessages[lastIdx] = {
                                role: "assistant",
                                content: fullResponse,
                                isStreaming: true,
                            };
                        }
                        return newMessages;
                    });
                },
                // onEnd
                (sid) => {
                    if (sid) setSessionId(sid);
                    setMessages((prev) => {
                        const newMessages = [...prev];
                        const lastIdx = newMessages.length - 1;
                        if (newMessages[lastIdx]?.role === "assistant") {
                            newMessages[lastIdx] = {
                                role: "assistant",
                                content: fullResponse,
                                isStreaming: false,
                            };
                        }
                        return newMessages;
                    });
                    setIsLoading(false);
                    // Reload sessions to update list with new/updated session (skip auto-select)
                    loadSessions(true);
                },
                // onError
                (error) => {
                    console.error("Stream error:", error);
                    setMessages((prev) => {
                        const newMessages = [...prev];
                        const lastIdx = newMessages.length - 1;
                        if (newMessages[lastIdx]?.role === "assistant") {
                            newMessages[lastIdx] = {
                                role: "assistant",
                                content: "Sorry, I encountered an error. Please try again.",
                                isStreaming: false,
                            };
                        }
                        return newMessages;
                    });
                    setIsLoading(false);
                    toast.error("Failed to get response");
                },
            );
        } catch (error) {
            console.error("Error sending message:", error);
            setIsLoading(false);
            toast.error("Failed to send message");
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.name.endsWith(".pdf")) {
            toast.error("Only PDF files are supported");
            return;
        }

        setIsUploading(true);
        setUploadProgress("Uploading document...");

        try {
            setUploadProgress("Extracting text from PDF...");
            await new Promise((r) => setTimeout(r, 500)); // Brief delay for UX

            setUploadProgress("Creating embeddings...");
            const result = await aiAssistantApi.uploadDocument(file, userId);

            if (result.success) {
                setUploadProgress("Done!");
                await new Promise((r) => setTimeout(r, 500));
                toast.success(
                    `Document uploaded: ${result.chunk_count} chunks processed`,
                );
                loadDocuments();
                setShowUpload(false);
            }
        } catch (error) {
            console.error("Upload error:", error);
            toast.error("Failed to upload document");
        } finally {
            setIsUploading(false);
            setUploadProgress("");
        }
    };

    // Render
    return (
        <div
            className="bg-gradient-to-br from-stone-50 via-stone-100 to-teal-50 flex flex-col"
            style={{
                height: 'calc(100vh - 64px - env(safe-area-inset-top, 0px))',
                paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
        >
            {/* Upload Loading Overlay */}
            <UploadOverlay isVisible={isUploading} progress={uploadProgress} />

            <div className="flex flex-1 relative overflow-hidden min-h-0">
                {/* Sidebar - Full screen overlay on mobile, normal sidebar on desktop */}
                <AnimatePresence>
                    {isSidebarOpen && (
                        <>
                            {/* Mobile backdrop */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] lg:hidden"
                                onClick={() => setIsSidebarOpen(false)}
                            />
                            <motion.div
                                initial={{ x: -320, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: -320, opacity: 0 }}
                                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                                className="fixed left-0 z-[70] w-[85vw] max-w-[320px] bg-white shadow-2xl rounded-r-2xl lg:relative lg:inset-auto lg:z-auto lg:w-[320px] lg:max-w-none lg:rounded-none lg:shadow-lg overflow-hidden"
                                style={{ top: 'env(safe-area-inset-top, 0px)', bottom: 0 }}
                            >
                                <div className="h-full flex flex-col">
                                    {/* Sidebar Header */}
                                    <div className="p-4 border-b border-stone-200 bg-gradient-to-r from-teal-600 to-teal-700">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="p-2 bg-white/20 rounded-lg">
                                                    <Sparkles className="w-5 h-5 text-white" />
                                                </div>
                                                <div>
                                                    <h1 className="font-bold text-white">CredWise AI</h1>
                                                    <p className="text-xs text-teal-100">Financial Assistant</p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => setIsSidebarOpen(false)}
                                                className="lg:hidden p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                                            >
                                                <X className="w-5 h-5 text-white" />
                                            </button>
                                        </div>
                                    </div>

                                    <SessionList
                                        sessions={sessions}
                                        currentSessionId={sessionId}
                                        onSelectSession={(sid) => {
                                            selectSession(sid);
                                            // Close sidebar on mobile after selecting
                                            if (window.innerWidth < 1024) setIsSidebarOpen(false);
                                        }}
                                        onNewChat={() => {
                                            handleNewChat();
                                            if (window.innerWidth < 1024) setIsSidebarOpen(false);
                                        }}
                                        onDeleteSession={handleDeleteSession}
                                    />
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
                {/* Main Chat Area */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Header */}
                    <div className="bg-white border-b border-stone-200 px-4 py-3 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                className="p-2 hover:bg-stone-100 rounded-lg transition-colors"
                            >
                                <ChevronLeft
                                    className={`w-5 h-5 text-stone-600 transition-transform ${!isSidebarOpen ? "rotate-180" : ""}`}
                                />
                            </button>
                            <div>
                                <h2 className="font-semibold text-stone-900">
                                    {sessionId ? "Chat" : "New Conversation"}
                                </h2>
                                <p className="text-xs text-stone-500">
                                    Ask about loans, EMI, credit score, or upload documents for
                                    analysis
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setShowUpload(!showUpload)}
                                className={`relative flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-all duration-300 ${showUpload
                                        ? "bg-teal-600 text-white shadow-lg"
                                        : "bg-gradient-to-r from-teal-500 to-teal-600 text-white hover:shadow-lg hover:scale-105"
                                    }`}
                                title="Upload document for AI analysis"
                            >
                                <Upload className="w-4 h-4" />
                                <span className="hidden sm:inline">Upload PDF</span>
                            </button>
                        </div>
                    </div>

                    {/* Upload Panel - Premium Feature Highlight */}
                    <AnimatePresence>
                        {showUpload && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="bg-gradient-to-r from-teal-600 via-teal-600 to-emerald-600 p-5">
                                    {/* Header with Badge */}
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                                <FileText className="w-5 h-5 text-white" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-bold text-white text-lg">
                                                        Document Analysis
                                                    </h3>
                                                    <span className="px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full animate-pulse">
                                                        ✨ AI Powered
                                                    </span>
                                                </div>
                                                <p className="text-teal-100 text-sm">
                                                    Upload PDFs and ask questions about your documents
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setShowUpload(false)}
                                            className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                                        >
                                            <X className="w-5 h-5 text-white" />
                                        </button>
                                    </div>

                                    {/* Upload Area */}
                                    <label className="group relative flex flex-col items-center justify-center w-full h-36 bg-white/10 backdrop-blur-sm border-2 border-dashed border-white/40 rounded-xl cursor-pointer hover:bg-white/20 hover:border-white/60 transition-all duration-300">
                                        {/* Animated Background Glow */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-teal-400/20 via-emerald-400/20 to-teal-400/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                        <div className="relative z-10 flex flex-col items-center">
                                            <motion.div
                                                animate={{ y: [0, -5, 0] }}
                                                transition={{
                                                    duration: 2,
                                                    repeat: Infinity,
                                                    ease: "easeInOut",
                                                }}
                                                className="w-14 h-14 bg-white rounded-xl flex items-center justify-center mb-3 shadow-lg group-hover:shadow-xl transition-shadow"
                                            >
                                                <Upload className="w-7 h-7 text-teal-600" />
                                            </motion.div>
                                            <p className="text-white font-medium mb-1">
                                                Drop your PDF here or click to browse
                                            </p>
                                            <p className="text-teal-100 text-sm">
                                                Supports financial statements, reports, loan documents
                                            </p>
                                        </div>
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept=".pdf"
                                            onChange={handleFileUpload}
                                        />
                                    </label>

                                    {/* Features List */}
                                    <div className="flex items-center justify-center gap-6 mt-4 text-sm">
                                        <div className="flex items-center gap-2 text-teal-100">
                                            <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                                            <span>Instant Analysis</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-teal-100">
                                            <div className="w-2 h-2 bg-blue-400 rounded-full" />
                                            <span>Q&A Ready</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-teal-100">
                                            <div className="w-2 h-2 bg-yellow-400 rounded-full" />
                                            <span>AI Summarization</span>
                                        </div>
                                    </div>

                                    {/* Uploaded Documents */}
                                    {documents.length > 0 && (
                                        <div className="mt-4 pt-4 border-t border-white/20">
                                            <p className="text-teal-100 text-xs mb-2 font-medium">
                                                Your Uploaded Documents:
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {documents.map((doc, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="text-sm bg-white/20 backdrop-blur-sm text-white px-3 py-1.5 rounded-full flex items-center gap-2 hover:bg-white/30 transition-colors"
                                                    >
                                                        <FileText className="w-3.5 h-3.5" />
                                                        {doc.filename}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Messages Area */}
                    <div
                        ref={messagesContainerRef}
                        className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0"
                    >
                        {isLoadingHistory ? (
                            <div className="flex items-center justify-center h-full">
                                <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center">
                                <div className="w-20 h-20 bg-gradient-to-br from-teal-100 to-teal-200 rounded-full flex items-center justify-center mb-6 shadow-lg">
                                    <Bot className="w-10 h-10 text-teal-600" />
                                </div>
                                <h3 className="text-xl font-semibold text-stone-900 mb-2">
                                    How can I help you today?
                                </h3>
                                <p className="text-sm text-stone-500 mb-8 max-w-md">
                                    I'm your AI financial assistant. Ask me about loans, EMI
                                    calculations, credit scores, or upload documents for analysis.
                                </p>
                                <SuggestedPrompts onSelect={(text) => setInput(text)} />
                            </div>
                        ) : (
                            <>
                                {messages.map((msg, idx) => (
                                    <ChatMessage
                                        key={idx}
                                        message={msg.content}
                                        isUser={msg.role === "user"}
                                        isStreaming={msg.isStreaming}
                                    />
                                ))}
                            </>
                        )}
                    </div>

                    {/* Input Area */}
                    <div className="flex-shrink-0 border-t border-stone-200 px-3 py-3 bg-white shadow-lg">
                        <div className="max-w-3xl mx-auto flex items-end gap-3">
                            <div className="flex-1 relative">
                                <textarea
                                    ref={inputRef}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Ask about loans, EMI, credit score..."
                                    className="w-full resize-none rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent focus:bg-white transition-all"
                                    rows={1}
                                    style={{ minHeight: "44px", maxHeight: "100px" }}
                                />
                            </div>
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || isLoading}
                                className="flex-shrink-0 h-11 w-11 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 disabled:from-stone-300 disabled:to-stone-400 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-all shadow-md"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                                ) : (
                                    <Send className="w-5 h-5 text-white" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
