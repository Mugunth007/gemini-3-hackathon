"use client";

import { useState, useEffect } from "react";
import { Sprout, FileText, CheckCircle, MapPin, UserCheck, Smartphone } from "lucide-react";

export default function MockPMKisan() {
    const [step, setStep] = useState<"aadhaar" | "otp" | "details" | "land" | "success">("aadhaar");
    const [aadhaar, setAadhaar] = useState("");
    const [otp, setOtp] = useState("");

    // Form State
    const [state, setState] = useState("");
    const [district, setDistrict] = useState("");
    const [subDistrict, setSubDistrict] = useState("");
    const [block, setBlock] = useState("");
    const [village, setVillage] = useState("");

    const [surveyNo, setSurveyNo] = useState("");
    const [area, setArea] = useState("");

    const handleAadhaarSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (aadhaar.length === 12) {
            setStep("otp");
        } else {
            alert("Please enter valid 12-digit Aadhaar");
        }
    };

    const handleOtpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (otp === "1234") {
            setStep("details");
        } else {
            alert("Invalid OTP (Use 1234)");
        }
    };

    const handleDetailsSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setStep("land");
    };

    const handleFinalSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setStep("success");
    };

    // Listen for Agent Commands
    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            const { action, payload } = event.data;
            if (!action) return;

            console.log("Mock PM-KISAN Received:", action, payload);

            if (action === "fill") {
                const { label, value } = payload;
                const normalizedLabel = label.toLowerCase();

                if (normalizedLabel.includes("aadhaar")) setAadhaar(value);
                if (normalizedLabel.includes("otp")) setOtp(value);
                if (normalizedLabel.includes("state")) setState(value);
                if (normalizedLabel.includes("district")) setDistrict(value);
            }

            if (action === "click") {
                const { label } = payload;
                // Simple heuristic matching
                if (label.toLowerCase().includes("otp")) {
                    if (step === "aadhaar") setStep("otp");
                    else setStep("details");
                }
                if (label.toLowerCase().includes("submit")) setStep("success");
            }
        };

        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, [step]); // Depend on step to know context

    return (
        <div className="min-h-screen bg-[#f0f9f0] flex flex-col font-sans">
            {/* Header */}
            <header className="bg-[#2e7d32] text-white p-4 shadow-md flex items-center gap-3">
                <Sprout className="w-10 h-10" />
                <div>
                    <h1 className="text-xl font-bold">PM-KISAN Samman Nidhi</h1>
                    <div className="text-xs text-green-100">Ministry of Agriculture & Farmers Welfare</div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-4 max-w-2xl mx-auto w-full mt-8">

                {/* Step 1: Aadhaar */}
                {step === "aadhaar" && (
                    <div className="bg-white p-8 rounded-lg shadow-lg border-t-4 border-[#2e7d32]">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <UserCheck className="w-6 h-6 text-[#2e7d32]" /> New Farmer Registration
                        </h2>
                        <form onSubmit={handleAadhaarSubmit} className="space-y-6">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Aadhaar Number</label>
                                <input
                                    type="text"
                                    value={aadhaar}
                                    onChange={(e) => setAadhaar(e.target.value)}
                                    placeholder="XXXX XXXX XXXX"
                                    className="w-full p-4 border border-gray-300 rounded focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32] outline-none text-xl tracking-widest"
                                    maxLength={12}
                                    required
                                />
                            </div>
                            <button type="submit" className="w-full bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold py-3 rounded transition-colors shadow">
                                Get OTP
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 2: OTP */}
                {step === "otp" && (
                    <div className="bg-white p-8 rounded-lg shadow-lg border-t-4 border-[#2e7d32]">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <Smartphone className="w-6 h-6 text-[#2e7d32]" /> Verify OTP
                        </h2>
                        <p className="text-gray-600 mb-4">OTP sent to registered mobile number linked to Aadhaar {aadhaar}</p>
                        <form onSubmit={handleOtpSubmit} className="space-y-6">
                            <div>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    placeholder="Enter OTP (1234)"
                                    className="w-full p-4 border border-gray-300 rounded focus:border-[#2e7d32] outline-none text-center text-2xl tracking-widest"
                                    maxLength={4}
                                    required
                                />
                            </div>
                            <button type="submit" className="w-full bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold py-3 rounded transition-colors shadow">
                                Verify & Proceed
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 3: Residential Details */}
                {step === "details" && (
                    <div className="bg-white p-8 rounded-lg shadow-lg border-t-4 border-[#2e7d32]">
                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <MapPin className="w-6 h-6 text-[#2e7d32]" /> Rural Details
                        </h2>
                        <form onSubmit={handleDetailsSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">State</label>
                                    <select
                                        value={state}
                                        onChange={(e) => setState(e.target.value)}
                                        className="w-full p-2 border rounded mt-1"
                                        required
                                    >
                                        <option value="">Select State</option>
                                        <option value="KA">Karnataka</option>
                                        <option value="TN">Tamil Nadu</option>
                                        <option value="MH">Maharashtra</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">District</label>
                                    <input type="text" value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full p-2 border rounded mt-1" required />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Block</label>
                                    <input type="text" value={block} onChange={(e) => setBlock(e.target.value)} className="w-full p-2 border rounded mt-1" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Village</label>
                                    <input type="text" value={village} onChange={(e) => setVillage(e.target.value)} className="w-full p-2 border rounded mt-1" required />
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-[#2e7d32] text-white font-bold py-3 rounded mt-4">
                                Next: Land Details
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 4: Land Details */}
                {step === "land" && (
                    <div className="bg-white p-8 rounded-lg shadow-lg border-t-4 border-[#2e7d32]">
                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <FileText className="w-6 h-6 text-[#2e7d32]" /> Land Records
                        </h2>
                        <form onSubmit={handleFinalSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Survey No / Khata No</label>
                                <input type="text" value={surveyNo} onChange={(e) => setSurveyNo(e.target.value)} className="w-full p-2 border rounded mt-1" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Area (in Hectares)</label>
                                <input type="number" step="0.01" value={area} onChange={(e) => setArea(e.target.value)} className="w-full p-2 border rounded mt-1" required />
                            </div>
                            <button type="submit" className="w-full bg-[#1b5e20] hover:bg-green-900 text-white font-bold py-3 rounded mt-4 shadow-lg">
                                Submit Application
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 5: Success */}
                {step === "success" && (
                    <div className="bg-white p-8 rounded-lg shadow-lg border-t-4 border-[#2e7d32] text-center">
                        <CheckCircle className="w-20 h-20 text-[#2e7d32] mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-[#2e7d32]">Application Submitted Successfully</h2>
                        <p className="text-gray-600 mt-2">Your Farmer ID is: <strong>KA-2026-8392</strong></p>
                        <p className="text-sm text-gray-500 mt-4">You will receive SMS updates shortly.</p>
                        <button onClick={() => window.location.reload()} className="mt-8 text-green-700 underline">
                            Apply for another farmer
                        </button>
                    </div>
                )}

            </main>
        </div>
    );
}
