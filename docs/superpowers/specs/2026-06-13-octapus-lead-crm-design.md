# Octapus.ae Lead CRM — Design Spec
**Date:** 2026-06-13  
**Author:** Jishad  
**Status:** Approved

---

## Overview

Internal web app for Octapus.ae to manage leads and generate AI-written outreach messages (LinkedIn, email, WhatsApp). Used solo by Jishad. No automated sending — messages are copy-pasted manually to avoid platform bans.

**Goal:** Go from zero structured outreach to a daily system that tracks every prospect and generates personalized pitches for Octapus.ae's 8 services.

---

## Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | React + TypeScript | Matches octapus.ae codebase |
| Backend/DB | Supabase | Already used in octapus.ae |
| AI | Claude API (claude-sonnet-4-6) | Pitch generation |
| Styling | Tailwind + shadcn/ui | Light theme: slate-50 bg, indigo/blue accent, soft shadows |

---

## Architecture

Standalone app (separate repo from octapus.ae). No public-facing routes — internal tool only. Auth via Supabase (single user).

```
src/
  routes/
    dashboard.tsx
    leads/
      index.tsx        # Kanban board
      [id].tsx         # Lead profile
      [id].pitch.tsx   # AI pitch generator
    follow-ups.tsx
  components/
    leads/
    pitch/
    dashboard/
  lib/
    supabase/
    ai/
```

---

## Data Model

### `leads` table
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| company_name | text | Required |
| industry | text | e.g. "Restaurant", "Real Estate" |
| website | text | |
| contact_name | text | |
| contact_email | text | |
| contact_phone | text | WhatsApp number |
| linkedin_url | text | |
| pipeline_stage | enum | `new \| contacted \| replied \| proposal_sent \| won \| lost` |
| estimated_value | numeric | AED |
| source | text | Where lead came from |
| notes | text | Free-form notes |
| created_at | timestamptz | |
| last_contacted_at | timestamptz | |

### `outreach` table
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| lead_id | uuid | FK → leads |
| channel | enum | `linkedin \| email \| whatsapp` |
| service_pitched | text | Which Octapus.ae service |
| message_body | text | AI-generated message |
| generated_at | timestamptz | |
| sent_at | timestamptz | Nullable — set when user marks sent |
| response_notes | text | User notes on reply |

### `follow_ups` table
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| lead_id | uuid | FK → leads |
| due_date | date | |
| note | text | |
| completed | boolean | Default false |

---

## Pages & UI

### `/dashboard`
- Stats cards: Total leads, Contacted this week, Win rate %, Total pipeline (AED)
- Recent activity feed
- Overdue follow-ups alert

### `/leads` — Kanban Board
- 6 columns: New / Contacted / Replied / Proposal Sent / Won / Lost
- Drag cards between stages
- Quick-add lead button (opens modal)
- Click card → navigates to `/leads/:id`

### `/leads/:id` — Lead Profile
- All lead details (editable inline)
- Outreach history (past generated messages + sent dates)
- Follow-up section (set due date + note)
- "Generate Pitch" button → navigates to pitch page

### `/leads/:id/pitch` — AI Pitch Generator
- Select channel: LinkedIn DM / Cold Email / WhatsApp
- Select service to pitch (dropdown of Octapus.ae's 8 services)
- "Generate" → calls Claude API → displays message
- Copy to clipboard button
- "Mark as Contacted" button → updates `last_contacted_at`, moves stage to `contacted`, saves message to outreach history

### `/follow-ups`
- Two sections: Overdue (red) + Upcoming (sorted by due date)
- Mark complete button per item
- Click → opens lead profile

---

## AI Pitch Generation

**Prompt context injected per generation:**
- Company: Octapus.ae — UAE digital agency (SaaS, custom software, websites, branding, marketing, content, automation, growth)
- Lead: company name, industry, website, contact name
- Service being pitched
- Channel (tone adapts: LinkedIn = professional, WhatsApp = casual/brief, Email = structured)

**Output format per channel:**
- LinkedIn: 150–200 words, no subject line
- Email: Subject line + 200–250 word body
- WhatsApp: 80–100 words, informal, ends with question

---

## Octapus.ae Services (for pitch dropdown)
1. SaaS Solutions
2. Custom Software
3. Website Development
4. Branding
5. Marketing Solutions
6. Content Creation
7. Automation
8. Digital Business Growth

---

## Key User Flows

### Add a lead
1. Click "Add Lead" on kanban
2. Fill: company name, industry, contact name, phone/email/LinkedIn
3. Save → appears in "New" column

### Generate & send outreach
1. Open lead → click "Generate Pitch"
2. Select channel + service
3. AI generates message
4. Copy → paste into LinkedIn/email/WhatsApp manually
5. Click "Mark as Contacted" → stage updates, message saved to history
6. Set follow-up date

### Daily workflow
1. Check `/follow-ups` for overdue items
2. Open each lead → generate new pitch or review history
3. Send messages manually
4. Log responses in notes
5. Move stages on kanban as deals progress

---

## Out of Scope
- Automated sending (no LinkedIn API, no email sending, no WhatsApp Business API)
- Team/multi-user access
- Invoice or contract management
- Client portal
