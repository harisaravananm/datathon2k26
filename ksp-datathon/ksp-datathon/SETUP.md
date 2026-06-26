# KSP Crime Analytics Platform — Setup Guide
## Zoho Catalyst Deployment · Datathon 2026

---

## Prerequisites
- Node.js v18+ — https://nodejs.org
- npm v9+
- Zoho account — https://accounts.zoho.in/register
- Catalyst CLI: `npm install -g @zohocloud/catalyst-cli`

---

## Step 1 — Zoho Catalyst Project Init

```bash
# Login to Catalyst
catalyst login

# Create new Catalyst project (choose "Web App" when prompted)
catalyst init ksp-crime-analytics
cd ksp-crime-analytics

# Verify connection
catalyst whoami
```

---

## Step 2 — Data Store Table Setup (Catalyst Console)

Open https://catalyst.zoho.in → your project → **Data Store** → **+ Create Table**

Create all 8 tables below:

### Table 1: `crime_incidents`
| Column               | Type        | Notes              |
|----------------------|-------------|--------------------|
| crime_id             | Single Line | Unique, e.g. CR00001 |
| fir_number           | Single Line |                    |
| crime_type           | Single Line | Theft, Robbery ... |
| crime_subtype        | Single Line |                    |
| date_of_occurrence   | Date-Time   |                    |
| district             | Single Line |                    |
| police_station       | Single Line |                    |
| latitude             | Number      | Decimal            |
| longitude            | Number      | Decimal            |
| address              | Multi Line  |                    |
| description          | Multi Line  |                    |
| status               | Single Line | Under Investigation|
| severity             | Single Line | High/Medium/Low    |

### Table 2: `offenders`
| Column            | Type        |
|-------------------|-------------|
| offender_id       | Single Line |
| name              | Single Line |
| alias             | Single Line |
| age               | Number      |
| gender            | Single Line |
| district          | Single Line |
| modus_operandi    | Multi Line  |
| prior_convictions | Number      |
| risk_level        | Single Line |
| is_repeat_offender| Boolean     |

### Table 3: `victims`
| Column    | Type        |
|-----------|-------------|
| victim_id | Single Line |
| crime_id  | Single Line |
| age       | Number      |
| gender    | Single Line |
| district  | Single Line |

### Table 4: `crime_offender_links`
| Column      | Type        |
|-------------|-------------|
| crime_id    | Single Line |
| offender_id | Single Line |
| role        | Single Line |

### Table 5: `offender_network`
| Column          | Type        |
|-----------------|-------------|
| offender1_id    | Single Line |
| offender2_id    | Single Line |
| connection_type | Single Line |
| strength        | Number      |

### Table 6: `socioeconomic_data`
| Column             | Type   |
|--------------------|--------|
| district           | Single Line |
| population         | Number |
| urbanization_rate  | Number |
| poverty_index      | Number |
| literacy_rate      | Number |
| unemployment_rate  | Number |

### Table 7: `crime_alerts`
| Column      | Type        |
|-------------|-------------|
| alert_id    | Single Line |
| district    | Single Line |
| crime_type  | Single Line |
| alert_level | Single Line |
| message     | Multi Line  |
| is_active   | Boolean     |

### Table 8: `crime_predictions`
| Column          | Type        |
|-----------------|-------------|
| district        | Single Line |
| crime_type      | Single Line |
| risk_score      | Number      |
| predicted_count | Number      |
| confidence      | Number      |
| forecast_period | Single Line |

---

## Step 3 — Deploy the API Function

```bash
cd functions/crimeAnalyticsAPI
npm install

# From the root project directory:
catalyst deploy --only functions
```

In Catalyst Console → **Functions** → select `crimeAnalyticsAPI` → **URL Mapping**:
- Map `/api/*` to this function

---

## Step 4 — Build & Deploy the React Frontend

```bash
cd client
npm install
npm run build          # Creates client/dist/

# Upload dist contents to Catalyst Console:
# Hosting → Slate → Upload Files → select all files inside dist/
```

Set the **default page** to `index.html` in Catalyst Slate settings.

---

## Step 5 — Seed Mock Data

```bash
# From project root:
node database/seed.js
```

This inserts 847 crime incidents, 20 offenders, and supporting data into the Data Store.

---

## Step 6 — Run Locally (Development)

```bash
# Terminal 1 — API
cd functions/crimeAnalyticsAPI
npm run dev            # Runs on http://localhost:3001

# Terminal 2 — React App
cd client
npm run dev            # Runs on http://localhost:5173
```

---

## Environment Variables

Create `functions/crimeAnalyticsAPI/.env` for local dev:
```
PORT=3001
NODE_ENV=development
CATALYST_PROJECT_ID=<from Catalyst Console>
```

---

## Catalyst Console Links
- Dashboard: https://catalyst.zoho.in
- Functions: Catalyst Console → Functions
- Data Store: Catalyst Console → Data Store
- Hosting (Slate): Catalyst Console → Web → Hosting
- Zia Services: Catalyst Console → AI & ML → Zia Services
