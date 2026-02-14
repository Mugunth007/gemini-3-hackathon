"use client";

import { useState, useEffect } from "react";
import { Train, Calendar, User, CreditCard, Search, CheckCircle } from "lucide-react";

export default function MockIRCTC() {
    const [step, setStep] = useState<"search" | "list" | "passenger" | "payment" | "success">("search");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [date, setDate] = useState("");
    const [selectedTrain, setSelectedTrain] = useState<any>(null);
    const [passengerName, setPassengerName] = useState("");
    const [age, setAge] = useState("");

    const trains = [
        { id: "12601", name: "MANGALORE MAIL", dep: "20:00", arr: "05:30", price: 450 },
        { id: "20601", name: "VANDE BHARAT EXP", dep: "06:00", arr: "12:30", price: 1250 },
        { id: "12607", name: "LALBAGH EXP", dep: "06:30", arr: "11:45", price: 280 },
    ];

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setStep("list");
    };

    const handleBook = (train: any) => {
        setSelectedTrain(train);
        setStep("passenger");
    };

    const handlePassengerSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setStep("payment");
    };

    const handlePayment = () => {
        // Simulate payment processing
        setTimeout(() => {
            setStep("success");
        }, 1500);
    };

    // Listen for Agent Commands
    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            const { action, payload } = event.data;
            if (!action) return;

            console.log("Mock IRCTC Received:", action, payload);

            if (action === "fill") {
                const { label, value } = payload;
                const normalizedLabel = label.toLowerCase();

                if (normalizedLabel.includes("from")) setFrom(value);
                if (normalizedLabel.includes("to")) setTo(value);
                if (normalizedLabel.includes("date")) setDate(value);
                if (normalizedLabel.includes("name")) setPassengerName(value);
                if (normalizedLabel.includes("age")) setAge(value);
            }

            if (action === "click") {
                const { label } = payload;
                const normalizedLabel = label.toLowerCase();

                if (normalizedLabel.includes("search")) setStep("list");
                if (normalizedLabel.includes("book")) {
                    // Just pick the first train for demo purposes if specific one isn't matched
                    handleBook(trains[0]);
                }
                if (normalizedLabel.includes("pay")) handlePayment();
            }
        };

        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            {/* Header */}
            <header className="bg-[#213d77] text-white p-4 shadow-md flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Train className="w-8 h-8" />
                    <h1 className="text-xl font-bold tracking-wider">IRCTC Next Generation</h1>
                </div>
                <div className="text-sm">Welcome, User</div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-4 max-w-3xl mx-auto w-full">

                {/* Step: Search */}
                {step === "search" && (
                    <div className="bg-white p-6 rounded-lg shadow-lg mt-8">
                        <h2 className="text-2xl font-bold text-[#213d77] mb-6 flex items-center gap-2">
                            <Search className="w-6 h-6" /> Book Ticket
                        </h2>
                        <form onSubmit={handleSearch} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-700 font-medium mb-1">From</label>
                                    <input
                                        type="text"
                                        value={from}
                                        onChange={(e) => setFrom(e.target.value)}
                                        placeholder="Enter Source Station"
                                        className="w-full p-3 border border-gray-300 rounded focus:border-[#213d77] outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 font-medium mb-1">To</label>
                                    <input
                                        type="text"
                                        value={to}
                                        onChange={(e) => setTo(e.target.value)}
                                        placeholder="Enter Destination Station"
                                        className="w-full p-3 border border-gray-300 rounded focus:border-[#213d77] outline-none"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-1">Date</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded focus:border-[#213d77] outline-none"
                                    required
                                />
                            </div>
                            <button type="submit" className="w-full bg-[#fb792b] hover:bg-[#e66a20] text-white font-bold py-3 rounded mt-4 transition-colors">
                                Search Trains
                            </button>
                        </form>
                    </div>
                )}

                {/* Step: List */}
                {step === "list" && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-[#213d77]">Trains from {from} to {to}</h2>
                            <button onClick={() => setStep("search")} className="text-sm text-blue-600 underline">Modify Search</button>
                        </div>
                        {trains.map((train) => (
                            <div key={train.id} className="bg-white p-4 rounded-lg shadow border-l-4 border-[#213d77] flex justify-between items-center">
                                <div>
                                    <div className="font-bold text-lg">{train.name} ({train.id})</div>
                                    <div className="text-gray-600 text-sm flex gap-4 mt-1">
                                        <span>Dep: <strong>{train.dep}</strong></span>
                                        <span>Arr: <strong>{train.arr}</strong></span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-xl text-green-600">₹{train.price}</div>
                                    <button
                                        onClick={() => handleBook(train)}
                                        className="bg-[#213d77] text-white px-4 py-2 rounded text-sm mt-2 hover:bg-blue-900"
                                    >
                                        Book Now
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Step: Passenger */}
                {step === "passenger" && selectedTrain && (
                    <div className="bg-white p-6 rounded-lg shadow-lg">
                        <h2 className="text-xl font-bold text-[#213d77] mb-4 flex items-center gap-2">
                            <User className="w-5 h-5" /> Passenger Details
                        </h2>
                        <div className="bg-blue-50 p-3 rounded mb-4 text-sm">
                            Booking: <strong>{selectedTrain.name}</strong> • Ticket Price: ₹{selectedTrain.price}
                        </div>
                        <form onSubmit={handlePassengerSubmit} className="space-y-4">
                            <div>
                                <label className="block text-gray-700 font-medium mb-1">Passenger Name</label>
                                <input
                                    type="text"
                                    value={passengerName}
                                    onChange={(e) => setPassengerName(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded focus:border-[#213d77] outline-none"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-700 font-medium mb-1">Age</label>
                                    <input
                                        type="number"
                                        value={age}
                                        onChange={(e) => setAge(e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded focus:border-[#213d77] outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 font-medium mb-1">Gender</label>
                                    <select className="w-full p-3 border border-gray-300 rounded focus:border-[#213d77] outline-none">
                                        <option>Male</option>
                                        <option>Female</option>
                                        <option>Transgender</option>
                                    </select>
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-[#fb792b] text-white font-bold py-3 rounded mt-4">
                                Continue to Payment
                            </button>
                        </form>
                    </div>
                )}

                {/* Step: Payment */}
                {step === "payment" && selectedTrain && (
                    <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                        <h2 className="text-xl font-bold text-[#213d77] mb-6 flex items-center justify-center gap-2">
                            <CreditCard className="w-6 h-6" /> Payment Gateway
                        </h2>
                        <div className="mb-6">
                            <div className="text-gray-600">Total Amount to Pay</div>
                            <div className="text-4xl font-bold text-green-600">₹{selectedTrain.price}</div>
                        </div>
                        <button
                            onClick={handlePayment}
                            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-lg shadow transition-transform transform active:scale-95"
                        >
                            Pay & Book Ticket
                        </button>
                        <button onClick={() => setStep("passenger")} className="text-sm text-gray-500 mt-4 underline">Cancel</button>
                    </div>
                )}

                {/* Step: Success */}
                {step === "success" && selectedTrain && (
                    <div className="bg-white p-8 rounded-lg shadow-lg text-center border-t-4 border-green-500">
                        <div className="flex justify-center mb-4">
                            <CheckCircle className="w-16 h-16 text-green-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-[#213d77] mb-2">Booking Confirmed!</h2>
                        <p className="text-gray-600 mb-6">Your ticket has been sent to your email.</p>

                        <div className="bg-gray-100 p-4 rounded text-left space-y-2 mb-6 text-sm">
                            <div className="flex justify-between"><span>PNR Number:</span> <strong>823-4592391</strong></div>
                            <div className="flex justify-between"><span>Train:</span> <strong>{selectedTrain.name}</strong></div>
                            <div className="flex justify-between"><span>Passenger:</span> <strong>{passengerName} ({age})</strong></div>
                            <div className="flex justify-between"><span>Date:</span> <strong>{date}</strong></div>
                        </div>

                        <button
                            onClick={() => setStep("search")}
                            className="bg-[#213d77] text-white px-6 py-2 rounded shadow hover:bg-blue-900"
                        >
                            Book Another Ticket
                        </button>
                    </div>
                )}

            </main>
        </div>
    );
}
