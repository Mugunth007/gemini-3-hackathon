"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, User as UserIcon, Send } from "lucide-react";

interface Message {
    role: "user" | "model";
    text: string;
    image?: string;
}

interface AgentChatProps {
    messages: Message[];
    status: string;
    onSendMessage: (text: string) => void;
}

export default function AgentChat({ messages, status, onSendMessage }: AgentChatProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [input, setInput] = useState("");

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, status]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        onSendMessage(input);
        setInput("");
    };

    return (
        <div className="flex-1 overflow-hidden bg-white rounded-lg shadow-inner flex flex-col border border-gray-200">
            <div className="bg-gray-50 p-3 border-b text-sm font-semibold text-gray-700 flex justify-between items-center">
                <span>Conversation History</span>
                <span className={`text-xs px-2 py-1 rounded-full ${status === "Idle" ? "bg-gray-200 text-gray-600" : "bg-blue-100 text-blue-700 animate-pulse"}`}>
                    {status}
                </span>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-gray-400 mt-10">
                        <Bot className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>Start speaking or typing to interact with the government portal.</p>
                    </div>
                )}

                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-blue-600" : "bg-green-600"}`}>
                            {msg.role === "user" ? <UserIcon className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                        </div>
                        <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === "user" ? "bg-blue-50 text-blue-900 rounded-tr-none" : "bg-green-50 text-green-900 rounded-tl-none"}`}>
                            {msg.image && (
                                <img src={msg.image} alt="User Upload" className="w-full h-auto rounded-md mb-2 border border-gray-200" />
                            )}
                            {msg.text}
                        </div>
                    </div>
                ))}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSubmit} className="p-3 border-t bg-gray-50 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:border-blue-500 text-sm text-gray-800"
                    disabled={status !== "Idle"}
                />
                <button
                    type="submit"
                    disabled={status !== "Idle" || !input.trim()}
                    className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
}
