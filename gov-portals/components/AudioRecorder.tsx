"use client";

import { useState, useRef } from "react";
import { Mic, Square, Image as ImageIcon, X } from "lucide-react";

interface AudioRecorderProps {
    onAudioRecorded: (audioBlob: Blob, imageBlob?: Blob | null) => void;
    isProcessing: boolean;
}

export default function AudioRecorder({ onAudioRecorded, isProcessing }: AudioRecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: "audio/webm" });
                onAudioRecorded(blob, selectedImage);
                chunksRef.current = [];
                // Clear image after sending
                setSelectedImage(null);
                setImagePreview(null);
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Could not access microphone. Please allow permissions.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            // Stop all tracks to release microphone
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedImage(file);
            const url = URL.createObjectURL(file);
            setImagePreview(url);
        }
    };

    const clearImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div className="flex flex-col items-center gap-4">
            {/* Image Preview Area */}
            {imagePreview && (
                <div className="relative mb-2">
                    <img src={imagePreview} alt="Preview" className="w-24 h-24 object-cover rounded-lg border border-gray-600" />
                    <button
                        onClick={clearImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            <div className="flex items-center gap-6">
                {/* Image Upload Button */}
                <div className="relative">
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleImageSelect}
                        disabled={isProcessing || isRecording}
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isProcessing || isRecording}
                        className={`p-3 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors ${(isProcessing || isRecording) ? "opacity-50 cursor-not-allowed" : "shadow-md"
                            }`}
                        title="Upload Image"
                    >
                        <ImageIcon className="w-6 h-6 text-gray-300" />
                    </button>
                </div>

                {/* Record Button */}
                <button
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isProcessing}
                    className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${isRecording
                        ? "bg-red-500 hover:bg-red-600 animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.5)]"
                        : "bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-blue-500/50"
                        } ${isProcessing ? "opacity-50 cursor-not-allowed" : "scale-100 hover:scale-105"}`}
                >
                    {isRecording ? (
                        <Square className="w-8 h-8 text-white" fill="currentColor" />
                    ) : (
                        <Mic className="w-10 h-10 text-white" />
                    )}
                </button>
            </div>

            <div className="text-sm font-medium text-gray-400">
                {isProcessing ? "Processing..." : isRecording ? "Listening..." : "Tap to Speak"}
            </div>
        </div>
    );
}
