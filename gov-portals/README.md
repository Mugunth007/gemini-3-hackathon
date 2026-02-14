# Government Service Agent (Gemini 2.0 Flash)

An AI-powered voice and text agent that helps users navigate government portals (IRCTC and PM-KISAN) using natural language. Built with Next.js and Google's Gemini 2.0 Flash model.

## Features

-   **Multilingual Support**: Speaks and understands English, Hindi, Tamil, and Kannada.
    -   *If you speak English, it replies in English.*
    -   *If you speak a local language, it replies in that language.*
-   **Mock Portals**:
    -   **/mock-irctc**: Simulate train ticket booking (Search, List, Passenger Details, Payment).
    -   **/mock-pmkisan**: Simulate farmer registration (Aadhaar, OTP, Land Details).
-   **Voice & Text Input**: Interact using your microphone or keyboard.
-   **Agentic Control**: The AI directly navigates pages, fills forms, and clicks buttons based on your commands.

## Setup

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/Start-up-007/gov-portals.git
    cd gov-portals
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Variables**:
    Create a `.env.local` file in the root directory and add your Google AI Studio API Key:
    ```env
    GEMINI_API_KEY=AIzaSy...  # Get this from https://aistudio.google.com/app/apikey
    NEXT_PUBLIC_GEMINI_MODEL=gemini-2.0-flash
    ```

4.  **Run the development server**:
    ```bash
    npm run dev
    ```

5.  **Open the App**:
    Navigate to [http://localhost:3000](http://localhost:3000).

## Usage

1.  Click the microphone button and speak your request (e.g., "Book a ticket to Chennai").
2.  Or type your request in the text box.
3.  The agent will navigate to the appropriate portal (IRCTC/PM-KISAN) and start filling in details.
4.  You can provide details step-by-step or all at once.

## Tech Stack

-   **Frontend**: Next.js 15, Tailwind CSS, Lucide React
-   **AI**: Google Gemini 2.0 Flash (via Google AI Studio REST API)
-   **Backend**: Next.js API Routes
