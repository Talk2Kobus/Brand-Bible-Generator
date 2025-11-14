# Brand Bible Generator

An AI-powered application that instantly crafts a complete brand identity based on a simple description of your company's mission. Describe your vision, and the Brand Bible Generator will produce a comprehensive dashboard with logos, a color palette, typography pairings, and realistic mockups.

![Brand Bible Generator UI](https://storage.googleapis.com/aistudio-ux-team/project-metaphor/brand_placeholder.png)
*(Placeholder image, represents the initial state of the app)*

## ✨ Features

- **AI-Powered Concepts**: Leverages Gemini to brainstorm creative and relevant brand concepts.
- **Logo & Marks Generation**: Creates a primary logo and two secondary brand marks using Imagen.
- **Color Palette**: Generates a 5-color palette with defined hex codes and usage descriptions.
- **Typography Pairings**: Suggests professional Google Font pairings for headers and body text.
- **Realistic Mockups**: Visualizes your brand in action with generated business card and letterhead mockups.
- **Download & Share**: Download your complete Brand Bible as a structured `.json` file for re-editing, or as a professionally formatted, shareable PDF.
- **Load & Edit**: Upload a previously saved `.json` file to instantly view and continue working on your brand identity.
- **Responsive Design**: A clean, modern, and responsive user interface built with Tailwind CSS.
- **Copy-to-Clipboard**: Easily copy color hex codes for use in your design tools.

## 📚 Documentation

For a deeper dive into the project's architecture and AI implementation, please refer to the following documents:

- **[Technical Specifications](./SPECIFICATIONS.md)**: Detailed information on functional requirements, data flow, and component architecture.
- **[AI Agents Documentation](./AGENTS.md)**: A breakdown of the AI models, prompts, and schemas used for generation.

## 🛠️ Tech Stack

- **Frontend**: [React](https://reactjs.org/), [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **PDF Generation**: [jsPDF](https://github.com/parallax/jsPDF)
- **AI**: [Google Gemini API](https://ai.google.dev/docs)
  - **Text Generation**: `gemini-2.5-flash`
  - **Image Generation**: `imagen-4.0-generate-001`

## 📂 Project Structure

The project is organized to separate concerns, making it scalable and maintainable.

```
/
├── public/               # Static assets
├── src/
│   ├── components/       # Reusable React components
│   ├── services/         # Modules for external API calls
│   ├── types.ts          # TypeScript type definitions
│   ├── App.tsx           # Main application component
│   └── index.tsx         # Application entry point
├── index.html            # Main HTML file
├── metadata.json         # App metadata
├── README.md             # This file
├── AGENTS.md             # AI agent documentation
└── SPECIFICATIONS.md     # Technical specifications
```

## 🚀 Getting Started

To run this project locally, follow these steps:

### Prerequisites

- Node.js and npm (or your preferred package manager)
- A Google Gemini API key

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd brand-bible-generator
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    The application expects the Gemini API key to be available as an environment variable named `API_KEY`. The `geminiService.ts` file reads this directly from `process.env.API_KEY`. You will need to configure your development environment to provide this variable.

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

The application should now be running on your local development server.