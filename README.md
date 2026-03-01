# doc-spaces-rag

A Next.js app to query LLMs with document context through RAG (Retrieval-Augmented Generation). Organize PDFs into spaces, upload documents, and chat with an LLM that grounds every answer in your files and cites the source page.

<img src="public/diagram.png" width=900/>

## Features

- **Spaces** - Organize documents into named spaces. Each space has its own document library and independent chat history.
- **PDF upload & async indexing** - Upload a PDF and a Supabase Edge Function immediately processes it in the background: extracts per-page text with `unpdf`, batch-embeds all pages as 512-dimensional vectors via `gemini-embedding-001`, and stores the chunks in Supabase. Document status updates in real time via Supabase Realtime.
- **RAG chat** - Queries are embedded with the same model, then a cosine similarity search (`match_chunks` RPC, threshold 0.5, top 5 chunks) retrieves the most relevant pages. The chunks and the query are passed to a Gemini model which streams a grounded response back, citing the document name and page number.
- **Fallback answers** - When no relevant chunks are found above the similarity threshold, the model transparently informs the user and answers from its own knowledge.
- **Auth** - Supabase Auth with server-side session handling. All API routes and edge functions validate the JWT and enforce per-user data isolation.

## Stack

- **Framework** - Next.js 16 (App Router)
- **Auth, Storage & Vector DB** - Supabase (Auth, Storage, Postgres + pgvector, Realtime, Edge Functions)
- **LLM & Embeddings** - Google Gemini via `@google/genai` (`gemini-embedding-001` + `gemini-2.5-flash`)
- **PDF parsing** - `unpdf`
- **UI** - Radix UI Themes, Tailwind CSS v4
- **State** - Zustand
