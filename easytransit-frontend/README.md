# EasyTransit Admin and Driver Frontend

Next.js (App Router), React and TypeScript frontend for the **Admin** and **Driver** portals of EasyTransit.
It talks only to the existing EasyTransit backend (Node.js, Express, Supabase). It never connects to Supabase directly
and holds no secrets.

The Passenger frontend is built separately. This project leaves room for it (`src/modules/passenger`, `src/app/passenger`)
and does not touch it.

## Requirements

- Windows 10 or 11 with PowerShell
- Node.js 20.9 or newer (22 LTS recommended). Check with `node -v`
- npm (installed with Node.js)
- The EasyTransit backend running locally or reachable on Render

## 1. Extract into your Transport project

Extract the ZIP so the folder `easytransit-frontend` sits next to your backend folder.

```powershell
cd C:\path\to\Transport
Expand-Archive -Path "$HOME\Downloads\easytransit-frontend.zip" -DestinationPath . -Force
cd .\easytransit-frontend
```

If you extracted with File Explorer, just `cd` into the `easytransit-frontend` folder.

## 2. Install dependencies

```powershell
npm install
```

## 3. Configure the backend URL

```powershell
Copy-Item .env.example .env.local
notepad .env.local
```

| Variable | Purpose | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API | `http://localhost:5000/api` |

For the hosted backend use `https://transportation-management-system-dypl.onrender.com/api`. The `/api` suffix is added
automatically if you leave it out. Restart the dev server after changing this file.

Never put Supabase service-role keys or the OpenRouteService key here. Everything prefixed `NEXT_PUBLIC_` is visible in
the browser. Route calculation runs on the backend, which keeps the ORS key.

## 4. Run locally

Start the backend first (in its own PowerShell window, from the backend folder):

```powershell
npm run dev   # or whatever script your backend uses; it listens on port 5000
```

Then the frontend:

```powershell
npm run dev
```

Open <http://localhost:3000>.

| Page | URL |
| --- | --- |
| Landing page | `/` (Log in and Sign up menus for driver and admin) |
| Driver sign in / register | `/driver/login`, `/driver/register` |
| Driver dashboard | `/driver` |
| Administrator sign in | `/admin/login` |
| Administrator dashboard | `/admin` |

Administrators are separate accounts created on the backend side, so the landing page offers admin **log in** only; there is no admin sign-up because the backend has no admin registration endpoint.

## 5. Backend settings needed for password reset

The reset email link is built by the backend and points at this frontend. In the **backend** `.env` set:

```
DRIVER_PASSWORD_RESET_REDIRECT_URL=http://localhost:3000/driver/reset-password
ADMIN_PASSWORD_RESET_REDIRECT_URL=http://localhost:3000/admin/reset-password
```

In the Supabase dashboard, add both URLs under **Authentication > URL Configuration > Redirect URLs**. For production use
your deployed domain instead. Supabase returns the recovery token in the URL hash; the reset page reads it, removes it
from the address bar and sends it to the backend.

## 6. Production build

```powershell
npm run build
npm run start
```

Other checks:

```powershell
npm run typecheck
npm run lint
```

## 7. Deploy to Vercel

1. Push the frontend to GitHub (the repository root, or a subfolder).
2. In Vercel choose **Add New > Project** and import the repository. If the frontend is in a subfolder, set **Root Directory** to it.
3. Framework preset: **Next.js** (detected automatically). Build command `npm run build`.
4. Under **Environment Variables** add `NEXT_PUBLIC_API_URL` = `https://transportation-management-system-dypl.onrender.com/api`.
5. Deploy. Then set the backend reset-redirect variables (section 5) to the Vercel domain and add them to Supabase redirect URLs.

The backend uses `cors()` with no origin limits, so no CORS change is needed.

## Project structure

```
easytransit-frontend/
  package.json  next.config.mjs  tsconfig.json  tailwind.config.ts  eslint.config.mjs  vercel.json
  .env.example  README.md
  public/                       logo mark
  src/
    app/                        Next.js routes only (thin pages)
      page.tsx                  public landing page (renders modules/landing)
      driver/(auth)/            login, register, forgot-password, reset-password
      driver/(portal)/          dashboard, profile, documents, availability, journeys/new
      admin/(auth)/             login, forgot-password, reset-password
      admin/(portal)/           dashboard, drivers, drivers/[driverId], settings
    modules/
      landing/                  public landing page: header menus, hero, how it works, FAQ, footer
      auth/                     session context, role guard, login/register/reset forms, auth API
      driver/                   driver API, types, profile context, verification helpers, forms
      admin/                    admin API, types, verification queue, rejection dialog
    components/
      ui/                       Button, fields, Alert, Modal, Toast, badges, Logo
      layout/                   AppShell (sidebar and mobile drawer)
      map/                      OpenLayers route map (client only)
    lib/
      api/                      centralized API client and error type
      hooks/                    useResource
      session.ts validation.ts format.ts utils.ts
    config/                     env.ts, navigation.ts
    types/                      shared API and verification types
```

Modules do not import from each other except through `auth`, `lib`, `components`, `config` and `types`, so a
`modules/passenger` folder can be added without conflicts.

## Backend endpoints integrated

All paths are under `/api`.

| Area | Endpoint |
| --- | --- |
| Auth (driver) | `POST /auth/driver/register`, `/login`, `/forgot-password`, `/reset-password` |
| Auth (admin) | `POST /auth/admin/login`, `/forgot-password`, `/reset-password`, `/logout` |
| Driver profile | `GET /driver/me`, `POST /driver/profile`, `PUT /driver/profile` (multipart) |
| Driver documents | `GET /driver/documents`, `POST /driver/documents` (multipart) |
| Driver availability | `PATCH /driver/availability`, `PATCH /driver/location`, `GET /driver/location` |
| Journeys | `POST /journey/route`, `POST /journey/routes` |
| Admin | `GET /admin/profile`, `GET /admin/drivers/pending`, `GET /admin/drivers/:driverId`, `PATCH /admin/drivers/:driverId/documents/:documentId/review`, `PATCH /admin/drivers/:driverId/verification` |

## Features

**Landing page:** sticky header with Log in and Sign up menus (driver and administrator), hero, how it works, why EasyTransit, portal chooser, FAQ and footer. Signed-in users see an Open dashboard button instead. It contains no statistics or testimonials, only what the product does. The Passenger team can extend it with a passenger entry point.

**Driver:** registration, sign in, forgot and reset password, profile and vehicle (create and edit, with photographs),
document upload with per-document status and rejection feedback, resubmission of rejected documents, verification
progress, go online or offline (blocked until approved), manual and automatic location updates, journey creation with map
point selection, backend route calculation, and publishing.

**Admin:** sign in, forgot and reset password, verification queue with filter, driver details (vehicle, photographs,
documents with submission history), approve or reject each document, approve or reject the driver with a required
rejection reason, open any driver by ID, profile and password-reset email, protected routes.

## Missing backend dependencies

The PRD describes features the backend does not yet expose. They are **not** faked in the UI:

| Needed | Why it matters |
| --- | --- |
| Admin dashboard statistics, user lists, suspend or reactivate | PRD 5.1 B, C, D. Only the pending-verification queue exists |
| List of all drivers (any verification status) | The queue shows pending drivers only; approved or rejected ones are reachable by ID only |
| Admin change-password endpoint | Admin uses a reset email instead |
| Admin routes, bookings, payments, complaints, reports, notifications | PRD 5.1 E to J |
| Driver journey list, edit and cancel (`GET/PATCH/DELETE /journey/routes`) | Drivers cannot manage journeys after publishing |
| Checkpoints on a journey | PRD 5.2 E. The backend takes one origin and one destination |
| Vehicle type (car, bus, bike) and its seat rules | PRD 5.2 D. The backend stores plate number and seat count only |
| Driver notifications, passenger requests, trips, earnings | PRD 5.2 F to H |
| Token refresh endpoint | Sessions end when the access token expires (about one hour) and the person signs in again |
| Place search (geocoding) | Drivers place points by clicking the map and typing a name |
| Distinct "profile not created" response for `GET /driver/me` | It returns a generic 500, so the UI cannot tell "no profile" from a server fault |
| Driver logout endpoint | Driver sign-out only clears the local session (admin logout is called on the backend) |

Backend behaviours worth knowing: every 5xx response hides its message, including plain validation errors and database
exceptions, so this frontend mirrors the backend rules before sending requests (file types and sizes, seat limits, "all
documents approved before approving a driver"). Rejecting any one document marks the whole vehicle rejected.
Editing a driver profile resets verification to pending.

The SQL migrations in the backend ZIP do not include the `driver_profiles`, `driver_vehicles` or journey tables, so those
schemas were taken from the backend code rather than SQL.

## Brand and images

| Token | Colour | Used for |
| --- | --- | --- |
| `brand` | `#0B6E4F` road green | Buttons, links, focus (white text passes AA contrast) |
| `leaf` | `#10995F` | Green sampled from the logo; accents on dark backgrounds |
| `night` | `#0D1B17` | Sidebars, dark bands, footer |
| `paper` | `#F6F7F4` | Page background |
| `amber` | `#E9B65A` | Reserved for the "pending review" status |

Colours live in `tailwind.config.ts`. The logo files are in `public/brand/` (full, wordmark and icon, each with a `-light`
version for dark backgrounds). Photographs are in `public/images/`. To replace a photo, overwrite the file with one of the
same name, keeping the same aspect ratio. Some supplied photos are small (the licence and phone photos are about 300 px
wide), so they are shown at small sizes; supply larger versions if you want them larger.
Confirm you hold the licence for every photograph before public release.

## Session handling

The access token is kept in `localStorage` (key `easytransit.session.v1`), sent as a Bearer token, and removed on sign
out, on expiry and on any 401 response. No refresh token is stored. Route protection is client-side; the backend
enforces roles on every request.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `npm` is not recognized | Install Node.js LTS from nodejs.org, then open a new PowerShell window |
| `running scripts is disabled on this system` | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or use `cmd /c npm install` |
| "Cannot reach the EasyTransit backend" | Start the backend, check `NEXT_PUBLIC_API_URL` in `.env.local`, restart `npm run dev` |
| First request to Render takes about a minute | Free Render services sleep. Wait and retry; requests time out after 60 seconds |
| Changes to `.env.local` ignored | Stop and restart `npm run dev`; rebuild for production |
| Port 3000 already in use | `npm run dev -- -p 3001` |
| Reset link says it is not usable | Check the two redirect variables and Supabase Redirect URLs (section 5), and open the link on the same domain |
| Map tiles blank | The map loads tiles from openstreetmap.org; check internet access and any ad blocker |
| Location not shared | Allow location access for the site in the browser. It works on `localhost` and HTTPS only |
| `EPERM` or locked files during install | Close editors watching `node_modules`, delete the `node_modules` folder, run `npm install` again |
| Windows long path errors | Extract close to the drive root, or enable long paths in Windows |
