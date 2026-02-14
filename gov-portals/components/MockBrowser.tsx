"use client";

import { useEffect, useRef } from "react";

interface MockBrowserProps {
    url: string;
    onRef: (ref: HTMLIFrameElement | null) => void;
}

export default function MockBrowser({ url, onRef }: MockBrowserProps) {
    return (
        <div className="w-full h-full flex flex-col bg-gray-100 rounded-lg overflow-hidden border border-gray-300 shadow-xl">
            {/* Browser Chrome / Address Bar */}
            <div className="bg-gray-200 border-b border-gray-300 p-2 flex items-center gap-2">
                <div className="flex gap-1.5 ml-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <div className="flex-1 bg-white rounded-md px-3 py-1 text-xs text-gray-500 truncate ml-2 flex items-center">
                    <span className="text-green-600 mr-1">🔒</span> {url.startsWith("/") ? `gov-portal.in${url}` : url}
                </div>
            </div>

            {/* Iframe Content */}
            <div className="flex-1 relative">
                <iframe
                    ref={onRef}
                    src={url}
                    className="w-full h-full border-none bg-white"
                    title="Mock Government Portal"
                />
            </div>
        </div>
    );
}
