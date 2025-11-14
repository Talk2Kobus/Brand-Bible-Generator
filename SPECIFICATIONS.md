# Technical Specifications: Brand Bible Generator

This document outlines the functional and non-functional requirements, component architecture, and data flow of the Brand Bible Generator application.

## 1. Overview

The Brand Bible Generator is a single-page application (SPA) designed to automate the creation of a comprehensive brand identity. Users provide a mission statement, and the application orchestrates calls to AI models to generate a "Brand Bible" consisting of visual and textual brand guidelines.

## 2. Functional Requirements

### 2.1. User Input
- The application must present a user interface with a text area for users to input their company's mission and vision.
- A "Generate" button initiates the brand creation process.
- The button and input field must be disabled during the generation process to prevent multiple submissions.

### 2.2. Generation Process
- The generation process is a three-step, asynchronous operation:
  1.  **Concept Generation**: The user's mission is sent to a text-generation model (`gemini-2.5-flash`) to create brand concepts (color palette, typography, image prompts).
  2.  **Visual Asset Generation**: The image prompts from Step 1 are used to generate five images in parallel using an image-generation model (`imagen-4.0-generate-001`): one primary logo, two secondary marks, a business card mockup, and a letterhead mockup.
  3.  **Assembly**: The generated concepts and visual assets are combined into a final `BrandBible` data object.
- The UI must display informative loading messages corresponding to the current step of the process.

### 2.3. Output Display
- Once generation is complete, the application must display the `BrandDashboard` component.
- The dashboard must clearly present all elements of the `BrandBible`:
  - Primary Logo
  - Secondary Marks
  - 5-Color Palette (with name, hex code, and usage)
  - Typography Guide (with header and body font names and samples)
  - "Brand in Action" mockups (business card and letterhead)
- The application must dynamically load the generated Google Fonts into the document to accurately display the typography samples.

### 2.4. Interactivity
- Users must be able to copy the hex code of any color in the palette to their clipboard with a single click.
- Visual feedback (e.g., changing button text to "Copied!") should confirm the copy action.

### 2.5. Data Export and Import
- **Download as JSON**: The application must provide a button to download the entire `BrandBible` object as a `brand-bible.json` file. This allows users to save their work for later use.
- **Download as PDF**: The application must provide a button to generate and download a multi-page PDF document summarizing the brand bible. The PDF should be professionally formatted and include logos, color palette, typography, and mockups. A loading state should be indicated on the button during PDF creation.
- **Upload JSON**: The application must provide a mechanism for users to upload a previously saved `brand-bible.json` file. Upon successful upload and parsing, the application should bypass the generation step and immediately display the `BrandDashboard` with the loaded data. Error handling must be in place for invalid file formats or parsing errors.

## 3. Non-Functional Requirements

- **Performance**: The UI should remain responsive during the AI generation process. Parallelizing image generation calls is critical to minimize wait times.
- **UI/UX**: The interface must be clean, intuitive, and visually appealing. It should be fully responsive, providing a seamless experience on devices ranging from mobile phones to desktops.
- **Accessibility**: The application should adhere to basic accessibility standards, including semantic HTML (`<header>`, `<main>`, `<label>`), ARIA roles for dynamic content (e.g., `role="alert"` for errors), and sufficient color contrast.
- **Error Handling**: If an API call or file operation fails, the application must display a clear, user-friendly error message. It should not leave the user in a perpetual loading state.

## 4. Component Architecture

- **`App.tsx`**: The root component. Manages the main application state, including `isLoading`, `error`, `loadingMessage`, and the final `brandBible` object. It orchestrates the calls to `geminiService` and handles the file upload/parsing logic. It passes data to child components.
- **`BrandInputForm.tsx`**: A controlled component that captures the user's mission statement and triggers the generation process via a callback function.
- **`BrandDashboard.tsx`**: A presentational component that receives the `brandBible` object and renders the entire brand identity dashboard. It contains the UI and handlers for downloading the brand bible in JSON and PDF formats. It is composed of smaller, specialized components.
- **`ColorPalette.tsx`**: Renders the grid of color cards, handling the copy-to-clipboard functionality.
- **`TypographyGuide.tsx`**: Renders the typography pairings with font samples.
- **`LoadingSpinner.tsx`**: A reusable component displayed during the generation process.

## 5. Data Flow

The application follows a unidirectional data flow, managed by the state within the `App` component.

### 5.1. Generation Flow
1.  **Input**: The user enters their mission into `BrandInputForm`. On submit, the `onGenerate` prop is called with the mission string.
2.  **State Update (Start)**: `App.tsx`'s `handleGenerate` function sets `isLoading` to `true`, clears any previous `brandBible` and `error` data, and updates the `loadingMessage`.
3.  **API Call (Concepts)**: `handleGenerate` calls `geminiService.generateBrandConcepts(mission)`.
4.  **API Call (Images)**: Upon successful return of `BrandConcepts`, `handleGenerate` triggers `geminiService.generateImage()` for all image prompts in parallel using `Promise.all()`. The `loadingMessage` is updated.
5.  **State Update (Finish)**: Once all images are generated, `handleGenerate` assembles the final `BrandBible` object and updates the state. It sets `isLoading` to `false`.
6.  **Render**: React re-renders the `App` component. Since `brandBible` is now populated and `isLoading` is false, the `BrandDashboard` is displayed with the generated data.
7.  **Error Flow**: If any API call fails, the `catch` block in `handleGenerate` sets the `error` state and sets `isLoading` to `false`, causing an error message to be displayed.

### 5.2. Upload Flow
1. **Input**: The user clicks the "Load Brand Bible from File" button.
2. **File Selection**: A hidden file input is triggered, and the user selects a local `.json` file.
3. **File Reading**: `App.tsx`'s `handleFileChange` function is called. It uses a `FileReader` to read the file content as text.
4. **Parsing & Validation**: The file content is parsed as JSON. The structure is validated to ensure it matches the `BrandBible` type.
5. **State Update**: If the file is valid, the parsed object is set as the `brandBible` state.
6. **Render**: React re-renders, displaying the `BrandDashboard` with the data from the uploaded file.
7. **Error Flow**: If the file cannot be read or parsed, or if it has an invalid format, the `error` state is set and an error message is displayed.