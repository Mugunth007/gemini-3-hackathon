"use client";

import { useState, useRef } from "react";
import AudioRecorder from "@/components/AudioRecorder";
import MockBrowser from "@/components/MockBrowser";
import AgentChat from "@/components/AgentChat";

export default function Home() {
  const [messages, setMessages] = useState<any[]>([]);
  const [status, setStatus] = useState("Idle");
  const [browserUrl, setBrowserUrl] = useState("/mock-irctc"); // Default start page
  const browserRef = useRef<HTMLIFrameElement | null>(null);

  const processAgentRequest = async (formData: FormData) => {
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.error) {
        setStatus("Error");
        setMessages(prev => [...prev, { role: "model", text: "❌ Error processing request." }]);
        return;
      }

      // 1. Show Reply
      setMessages(prev => [...prev, { role: "model", text: data.reply }]);
      setStatus("Executing Action...");

      // 2. Execute Action on Iframe
      if (data.action) {
        executeBrowserAction(data.action);
      } else {
        setStatus("Idle");
      }

    } catch (err) {
      console.error(err);
      setStatus("Error");
    }
  };

  const handleAudio = async (audioBlob: Blob, imageBlob?: Blob | null) => {
    setStatus("Processing Audio...");

    // Create a message object for the user
    const newUserMessage: any = { role: "user", text: "🎤 (Audio Command)" };

    // If there is an image, convert to URL for display
    if (imageBlob) {
      const imageUrl = URL.createObjectURL(imageBlob);
      newUserMessage.image = imageUrl;
      newUserMessage.text = "📷 (Image) + 🎤 (Audio)";
    }

    // Add temporary user message
    setMessages(prev => [...prev, newUserMessage]);

    const formData = new FormData();
    formData.append("audio", audioBlob);
    if (imageBlob) {
      formData.append("image", imageBlob);
    }
    // formData.append("history", JSON.stringify(messages)); // Send history for context

    await processAgentRequest(formData);
  };

  const handleTextMessage = async (text: string) => {
    setStatus("Processing Text...");
    setMessages(prev => [...prev, { role: "user", text }]);

    const formData = new FormData();
    formData.append("text", text);
    // formData.append("history", JSON.stringify(messages)); 

    await processAgentRequest(formData);
  };

  const executeBrowserAction = (action: any) => {
    // 1. Navigate
    if (action.type === "navigate") {
      setBrowserUrl(action.payload.url);
      setStatus("Navigated to " + action.payload.url);
      setTimeout(() => setStatus("Idle"), 2000);
    }

    // 2. Fill / Click (Send to Iframe)
    if (browserRef.current && browserRef.current.contentWindow) {
      // Send the whole action object so the child can destructure { type, payload }
      // But the child expects { action: 'fill', payload: { ... } } based on my implementation above

      browserRef.current.contentWindow.postMessage({
        action: action.type,
        payload: action.payload
      }, "*");

      setStatus(`Action: ${action.type}`);
      setTimeout(() => setStatus("Idle"), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex overflow-hidden">
      {/* LEFT: Agent Interface */}
      <div className="w-1/3 p-6 flex flex-col border-r border-gray-800 bg-gray-950">
        <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <span className="text-blue-500">Gemini</span> GovAgent
        </h1>

        <AgentChat messages={messages} status={status} onSendMessage={handleTextMessage} />

        <div className="mt-6 flex justify-center">
          <AudioRecorder onAudioRecorded={handleAudio} isProcessing={status !== "Idle"} />
        </div>
      </div>

      {/* RIGHT: Mock Browser */}
      <div className="w-2/3 p-6 bg-gray-100 text-black">
        <MockBrowser url={browserUrl} onRef={(ref) => (browserRef.current = ref)} />
      </div>
    </div>
  );
}
