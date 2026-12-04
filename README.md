# CircuitAI

CircuitAI is an electronics assistant for identifying components, explaining circuits, troubleshooting hardware, and learning electronics through text, images, and voice input.

The app uses a Next.js backend to communicate with GroqCloud. The Groq API key stays server-side and is never exposed to the browser.

## Features

- Text conversations about electronics
- Image-based component and circuit analysis
- Voice recording with Groq Whisper transcription
- Markdown responses with code highlighting
- Electronics-friendly formatting for units such as `kΩ`, `μ`, and `±`
- Chat history saved locally in the browser
- Light and dark theme support
- Responsive desktop and mobile layout

## Requirements

- Node.js 18.18 or newer
- npm
- A GroqCloud API key

## Installation

```powershell
npm install --legacy-peer-deps
```

Create `.env.local` in the project root:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=qwen/qwen3.8-27b
GROQ_API_URL=https://api.groq.com/openai/v1/chat/completions
GROQ_TRANSCRIPTION_MODEL=whisper-large-v3-turbo
GROQ_TRANSCRIPTION_URL=https://api.groq.com/openai/v1/audio/transcriptions
```

Never commit `.env.local` or expose `GROQ_API_KEY` with a `NEXT_PUBLIC_` prefix.

## Development

Start the development server:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production

Create a production build:

```powershell
npm run build
```

Start the production server:

```powershell
npm run start
```

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Chat interface and conversation history |
| `/settings` | Groq connection test and application information |
| `/api/chat` | Text and vision chat requests |
| `/api/transcribe` | Audio transcription requests |
| `/api/health` | Groq configuration and model availability check |

## Usage

1. Configure the Groq variables in `.env.local`.
2. Start the development server.
3. Select **New chat** to begin a conversation.
4. Ask an electronics question, upload up to three supported images, or record a voice note.
5. Select a chat from the sidebar to return to its conversation.

Supported image types are JPG, PNG, and WEBP. Each image must be 3 MB or smaller. Audio transcription accepts browser-supported WebM recordings and common audio formats supported by Groq.

## Project Structure

```text
src/
  app/                    Next.js routes, layout, and API handlers
  components/             Chat, layout, settings, brand, and voice UI
  context/                Application and conversation state
  hooks/                  Reusable browser interaction hooks
  lib/                    Types, storage, formatting, and Groq helpers
```

## Troubleshooting

### Groq models are unavailable

Open `/settings` and select **Test connection**. Confirm that the configured model IDs are available to the Groq API key. Model access can vary by account and plan.

### Audio transcription fails

Confirm that `GROQ_TRANSCRIPTION_MODEL` is set to `whisper-large-v3-turbo`, restart the development server after changing `.env.local`, and check the browser microphone permission.

### Hydration warnings in development

Some browser extensions modify the root HTML before React loads. Disable extensions for localhost when debugging hydration warnings.

## Security Notes

The API routes currently require a valid server-side Groq key but do not provide application-level user authentication or production-grade rate limiting. Add authentication, request quotas, and abuse protection before exposing the app publicly.

Do not commit API keys, paste active keys into issues, or include secrets in client-side environment variables.

## License

Add the project license and attribution terms before public distribution.
