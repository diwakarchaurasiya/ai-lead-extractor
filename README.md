# GrowEasy CRM — AI CSV Lead Extractor & Dashboard

An intelligent, full-stack lead ingestion pipeline and customer relationship management (CRM) dashboard. Instead of forcing manual column mapping during CSV uploads, GrowEasy CRM utilizes Google Gemini AI models to parse any arbitrary CSV contact format in optimized batches, standardize and validate columns, and load them into a CRM dashboard.

The application uses **React/Next.js** for the frontend, **Node.js/Express** for the backend, and **MongoDB** for data storage.

---

## 🚀 Key Features

### 1. Ingestion & Mapping
- **Smart AI Column Mapping**: Upload any CSV containing contact details (regardless of header names, e.g. `Ph`, `Cell`, `First Name`, `Full Name`). Gemini AI automatically aligns them to CRM properties.
- **Batch Processing**: Large CSVs are split into batches of 50 records to fit context size limits and optimize request throughput.
- **Data Sanitization**: Automatically validates email strings and standardizes phone formats (stripping formatting artifacts like dashes and parentheses) on insertion.

### 2. Multi-Model API Fallback
- Cycles through 4 Gemini models in sequence to prevent limit issues on the developer sandbox (e.g. 20-request-per-day tier limitations):
  1. `gemini-2.5-flash`
  2. `gemini-2.5-flash-lite`
  3. `gemini-3.5-flash`
  4. `gemini-3.1-flash-lite`
- Maintains in-memory session index tracking (`currentModelIndex`) to remember the last successful model. Subsequent batches skip known-exhausted models, avoiding timeout delays.

### 3. Lead Dashboard
- **CRM Leads Directory**: View and manage imported contacts in a structured table.
- **Filters & Search**: Fuzzy search by name, email, or mobile. Filter by lead source (e.g., `meridian_tower`, `eden_park`) and CRM status.
- **Lead Controls**: Add new leads manually, edit existing records in-place, or delete leads.

### 4. Sandbox Environment Security
- Hard-coded authentication page with immediate auto-fill helper button.
- Default credentials:
  - **Email**: `admin@gmail.com`
  - **Password**: `admin123`
- Session states are safely persisted in `localStorage` client-side, with full compatibility for Next.js Server-Side Rendering (SSR).

---

## 🛠️ Architecture

```mermaid
sequenceDiagram
    actor User
    participant App as Next.js Web App
    participant Express as Express API (Node.js)
    participant LLM as Google Gemini API
    participant DB as MongoDB

    User->>App: Submits credentials / Logins
    App->>App: Validates credentials, sets localStorage
    User->>App: Uploads arbitrary CSV
    App->>App: Parses CSV locally (PapaParse) & shows preview
    User->>App: Confirms Ingest
    App->>Express: POST /api/process-csv { rows }
    rect rgb(93, 46, 70)
        note over Express,LLM: Batched AI Mapping (50 rows / batch)
        Express->>LLM: Try Model (starting from current index)
        alt Success
            LLM-->>Express: Returns structured JSON { records, skipped }
        else Model Exhausted (429/403)
            Express->>LLM: Fallback to next model in list
            LLM-->>Express: Returns structured JSON
        end
    end
    Express->>Express: Standardizes numbers & cleans records
    Express->>DB: Bulk insert valid leads
    DB-->>Express: Returns inserted data
    Express-->>App: HTTP 200 { uploaded, imported, skipped, records, skippedRecords }
    App->>User: Displays success metrics & results
```

---

## 💻 Tech Stack

### Frontend
- **Framework**: Next.js 13+ (using App Router, TypeScript)
- **Styling**: Tailwind CSS & Vanilla CSS configurations
- **Components**: Reusable Tailwind widgets, Lucide React icons, and Shadcn/ui (Button, Dialog, Card, Input, Label, Select, Table, Toast).
- **Libraries**: `papaparse` for high-performance browser CSV parsing.

### Backend
- **Framework**: Express.js server written in TypeScript (`ts-node-dev` for hot-reload dev cycles).
- **ORM & Database**: Mongoose connecting to MongoDB.
- **HTTP client**: Native Fetch API calls targeting the Google Generative Language endpoints.

---

## 📊 Database Schema (`Lead` Model)

Each lead matches the following properties:

| Property | Type | Enum Options / Validations |
| :--- | :--- | :--- |
| `name` | `String` | Raw string (trimmed). |
| `email` | `String` | Lowcase sanitized. |
| `country_code` | `String` | Mobile dial code prefix (e.g., `91` or `+1`). |
| `mobile_without_country_code` | `String` | Phone digits only (excluding country code). |
| `company` | `String` | Company name. |
| `city` | `String` | City name. |
| `state` | `String` | State name. |
| `country` | `String` | Country name. |
| `lead_owner` | `String` | Sales/marketing representative assigned. |
| `crm_status` | `String` | `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`, `BAD_LEAD`, `SALE_DONE`, or `null`. |
| `crm_note` | `String` | Custom notes or comments. |
| `data_source` | `String` | `leads_on_demand`, `meridian_tower`, `eden_park`, `varah_swamy`, `sarjapur_plots`, or `null`. |
| `possession_time` | `String` | Expected possession timeline. |
| `description` | `String` | General descriptive details. |

---

## ⚙️ Project Setup & Installation

### Prerequisites
- Node.js (v18+)
- MongoDB running locally (`mongodb://127.0.0.1:27017/groweasy_crm`) or a remote connection URI.

---

### Backend Configuration

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependency packages:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/groweasy_crm
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *(Compiles using TypeScript and hot-reloads on file edits)*

---

### Frontend Configuration

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependency packages:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the `frontend/` directory:
   ```env
   NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📡 API Documentation

### Ingestion API
- **Endpoint**: `POST /api/process-csv`
- **Body**: `{ rows: Record<string, string>[] }`
- **Response (200)**:
  ```json
  {
    "uploaded": 100,
    "accepted": 80,
    "imported": 80,
    "rejected": 20,
    "skipped": 20,
    "records": [...],
    "skippedRecords": [...]
  }
  ```

### Leads Directory APIs
- **GET /api/leads**: Retrieves a filtered list of CRM leads.
  - Query parameters: `search` (name, email, mobile), `crm_status`, `data_source`.
- **POST /api/leads**: Manually creates a new lead.
  - Requires at least one of: `name`, `email`, or `mobile_without_country_code`.
- **PATCH /api/leads/:id**: Modifies an existing lead by database ID.
- **DELETE /api/leads/:id**: Deletes a lead by database ID.
- **GET /health**: Returns `{ status: "healthy" }`.

---

## 📦 Project Directory Structure

```
├── backend/                  # Node.js + Express + TypeScript Backend
│   ├── src/
│   │   ├── config/           # Database configurations (db.ts)
│   │   ├── controllers/      # Route logic handlers (csvController.ts, leadController.ts)
│   │   ├── models/           # Mongoose Data Schemas (Lead.ts)
│   │   ├── routes/           # Express API Router endpoints (csvRoutes.ts, leadRoutes.ts)
│   │   └── index.ts          # Server entry point
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                 # Next.js + React + Tailwind Frontend
│   ├── app/                  # Next.js app pages (page.tsx, layout.tsx, globals.css)
│   ├── components/           # UI Component definitions
│   │   ├── ui/               # Primitive Shadcn/ui elements (button, input, table, etc.)
│   │   ├── LoginForm.tsx     # Custom sandbox credentials login component
│   │   ├── LeadsDirectory.tsx# CRM directory list, filter, edit, delete component
│   │   ├── UploadBox.tsx     # CSV drag and drop layout
│   │   ├── PreviewTable.tsx  # Ingest raw preview grid
│   │   └── ResultTable.tsx   # Processing summary statistics report
│   ├── package.json
│   └── tsconfig.json
```