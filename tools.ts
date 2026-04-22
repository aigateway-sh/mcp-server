// src/mcp/tools.ts — MCP tool schemas exposed to MCP clients.
// These are the agent-facing primitives. Every tool maps 1:1 to a canonical
// modality so clients get one idiomatic surface per capability.

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export const MCP_TOOLS: MCPTool[] = [
  {
    name: 'chat',
    description:
      'Run a chat completion. Routes across 100+ text models (OpenAI, Anthropic, Google, Mistral, Meta, xAI, DeepSeek, Qwen, Moonshot, and edge models). Pass `model` for exact selection or omit to auto-route by the `routing` preference.',
    inputSchema: {
      type: 'object',
      properties: {
        messages: {
          type: 'array',
          description: 'Chat history in OpenAI format: [{ role, content }, ...]',
          items: {
            type: 'object',
            properties: {
              role: { type: 'string', enum: ['system', 'user', 'assistant', 'tool'] },
              content: { type: 'string' },
            },
            required: ['role', 'content'],
          },
        },
        model: { type: 'string', description: 'e.g. "openai/gpt-5.2" or "anthropic/claude-4-sonnet". Omit to auto-route.' },
        routing: { type: 'string', enum: ['cost', 'speed', 'quality', 'auto'], description: 'Auto-routing preference when model is omitted.' },
        max_tokens: { type: 'number' },
        temperature: { type: 'number' },
        response_format: {
          type: 'object',
          properties: { type: { type: 'string', enum: ['text', 'json_object'] } },
        },
      },
      required: ['messages'],
    },
  },
  {
    name: 'embed',
    description: 'Produce embeddings for one or more texts. Used by RAG pipelines, semantic search, and classifiers.',
    inputSchema: {
      type: 'object',
      properties: {
        input: {
          oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
          description: 'Text or array of texts to embed.',
        },
        model: { type: 'string' },
      },
      required: ['input'],
    },
  },
  {
    name: 'generate_image',
    description: 'Generate an image from a text prompt. Returns URL(s) or base64. Supports FLUX, SDXL, Leonardo, DALL-E, and more.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string' },
        model: { type: 'string' },
        size: { type: 'string', description: 'e.g. "1024x1024"' },
        quality: { type: 'string', enum: ['draft', 'standard', 'hd'] },
        n: { type: 'number', default: 1 },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'transcribe',
    description: 'Speech-to-text. Supply audio as a URL or base64. Returns the transcript and optional word-level segments.',
    inputSchema: {
      type: 'object',
      properties: {
        audio_url: { type: 'string' },
        audio_b64: { type: 'string' },
        audio_format: { type: 'string', description: 'mp3, wav, webm, flac' },
        language: { type: 'string', description: 'ISO-639-1 code; omit to auto-detect.' },
        model: { type: 'string' },
      },
    },
  },
  {
    name: 'speak',
    description: 'Text-to-speech. Returns audio as a URL (stored in R2) or inline base64.',
    inputSchema: {
      type: 'object',
      properties: {
        input: { type: 'string' },
        voice: { type: 'string' },
        model: { type: 'string' },
        response_format: { type: 'string', enum: ['mp3', 'wav', 'opus'], default: 'mp3' },
        speed: { type: 'number', default: 1.0 },
      },
      required: ['input'],
    },
  },
  {
    name: 'translate',
    description: 'Translate text between languages using a dedicated translation model.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string' },
        source_lang: { type: 'string', description: 'ISO-639-1; defaults to "en"' },
        target_lang: { type: 'string' },
        model: { type: 'string' },
      },
      required: ['text', 'target_lang'],
    },
  },
  {
    name: 'classify',
    description: 'Classify text into a single label (sentiment, topic, intent, etc.) with a confidence score.',
    inputSchema: {
      type: 'object',
      properties: {
        input: { type: 'string' },
        model: { type: 'string' },
      },
      required: ['input'],
    },
  },
  {
    name: 'moderate',
    description: 'Flag input text for unsafe content categories.',
    inputSchema: {
      type: 'object',
      properties: {
        input: {
          oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
        },
        model: { type: 'string' },
      },
      required: ['input'],
    },
  },
  {
    name: 'rerank',
    description: 'Given a query and a list of candidate documents, score each for relevance. Useful for RAG re-ranking stages.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        documents: { type: 'array', items: { type: 'string' } },
        model: { type: 'string' },
      },
      required: ['query', 'documents'],
    },
  },
  {
    name: 'ocr',
    description: 'Extract text from an image (receipts, documents, screenshots).',
    inputSchema: {
      type: 'object',
      properties: {
        image_url: { type: 'string' },
        image_b64: { type: 'string' },
        model: { type: 'string' },
      },
    },
  },
  {
    name: 'detect_objects',
    description: 'Return bounding boxes + labels for objects in an image.',
    inputSchema: {
      type: 'object',
      properties: {
        image_url: { type: 'string' },
        image_b64: { type: 'string' },
        model: { type: 'string' },
      },
    },
  },
  {
    name: 'generate_video',
    description: 'Generate a video from a text prompt (async). Returns a job ID. Poll with `get_job` or provide `webhook_url` for push notification.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string' },
        model: { type: 'string' },
        duration: { type: 'number', description: 'Seconds' },
        aspect_ratio: { type: 'string', description: 'e.g. "16:9"' },
        resolution: { type: 'string' },
        image_url: { type: 'string', description: 'Seed image for image-to-video.' },
        webhook_url: { type: 'string', description: 'HTTPS URL to POST on completion.' },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'generate_music',
    description: 'Generate a music clip from a text prompt (async). Returns a job ID.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string' },
        model: { type: 'string' },
        duration: { type: 'number' },
        webhook_url: { type: 'string' },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'generate_3d',
    description: 'Generate a 3D asset (e.g. GLB) from text or a seed image (async).',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string' },
        model: { type: 'string' },
        image_url: { type: 'string' },
        webhook_url: { type: 'string' },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'get_job',
    description: 'Poll the status of an async job (video, music, 3D).',
    inputSchema: {
      type: 'object',
      properties: { job_id: { type: 'string' } },
      required: ['job_id'],
    },
  },
  {
    name: 'cancel_job',
    description: 'Cancel a queued async job. No-op if the job is already terminal.',
    inputSchema: {
      type: 'object',
      properties: { job_id: { type: 'string' } },
      required: ['job_id'],
    },
  },
  {
    name: 'list_models',
    description: 'List available models, optionally filtered by modality or provider prefix.',
    inputSchema: {
      type: 'object',
      properties: {
        modality: { type: 'string' },
        provider: { type: 'string' },
        limit: { type: 'number', default: 100 },
      },
    },
  },
  {
    name: 'search_models',
    description: 'Free-text search over the model catalog (matches name, provider, capabilities).',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        modality: { type: 'string' },
        limit: { type: 'number', default: 20 },
      },
      required: ['query'],
    },
  },
];
