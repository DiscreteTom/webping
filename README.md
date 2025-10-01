# WebPing

A modern web-based ping tool built with React, TypeScript, and Tailwind CSS.

## Features

- Measures HTTP response time (not pure TCP RTT)
- Modern React UI with TypeScript
- Responsive design with Tailwind CSS
- Real-time ping results with visual feedback

## Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## Note

This tool measures HTTP response time, which includes:
- DNS lookup
- TCP handshake
- TLS negotiation
- HTTP processing

Results are approximate and affected by browser/server overhead.
