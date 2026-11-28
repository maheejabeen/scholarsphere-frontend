# ScholarSphere — Frontend

React + Vite + JavaScript website for **ScholarSphere – Digital Knowledge Platform and Content Access
Management System** (B.Tech CSE academic project).

## Requirements
- Node.js 22.12 or newer (tested with the project laptop's v22.17.1 line) and npm
- The ScholarSphere backend running (API Gateway on `http://localhost:8080`), see the backend README

## Configuration
Copy `.env.example` to `.env` only if the gateway is not on `http://localhost:8080`:
```
VITE_API_BASE_URL=http://localhost:8080
```
This is the only setting. **Never put secrets in frontend `.env` files**: everything in them is
visible in the browser.

## Commands (run in this folder)
| Command | What it does |
|---|---|
| `npm install` | Install dependencies (first time only) |
| `npm run dev` | Start the development site at http://localhost:5173 |
| `npm test` | Run the unit tests (Vitest) |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally |

## Pages and access rules
| Access | Routes |
|---|---|
| Public | `/` Home · `/about` About Us · `/about/team/:member` team profiles · `/help` Help Center · `/platform` Our Mission & Platform · `/membership` Membership & Benefits · `/login` · `/register` |
| Signed in | `/library` and `/library/books`, `/journals`, `/research-papers`, `/learning-resources` · `/library/content/:id` resource details · `/explore` · `/featured` · `/recently-added` · `/popular` · `/bookmarks` · `/reading-history` · `/dashboard` · `/account` · `/subscription/*` |
| ADMIN role | `/admin` (Grant PREMIUM form) |

Signed-out visitors who open a signed-in page are sent to Sign In and returned to that page afterwards.
**These route guards only shape the interface. The backend checks the token and permissions on every API
call.**

## How it talks to the backend (all through the API Gateway)
| Feature | Endpoint |
|---|---|
| Register / sign in | `POST /api/auth/register`, `POST /api/auth/login` |
| Catalogue, details | `GET /api/content`, `GET /api/content/{id}` |
| Access decision (cards) | `GET /api/access/check/{id}` |
| Open a resource (records history) | `POST /api/access/open/{id}` |
| Plans, my plan | `GET /api/access/subscription/plans`, `GET /api/access/subscription/my` |
| Grant PREMIUM (ADMIN) | `POST /api/access/subscription/grant` |
| Bookmarks | `GET/POST /api/usage/bookmarks`, `DELETE /api/usage/bookmarks/{contentId}` |
| Reading history | `GET /api/usage/me` |
| Popular | `GET /api/usage/popular?limit=10` |

## Project structure
```
src/
  api/          content.js (request helper, content + access calls), usage.js, auth.js
  auth/         AuthContext (in-memory session), RequireAuth (route guard)
  components/   AppLayout (navigation), NavDropdown, CatalogView (shared catalogue),
                ContentCard, ResourceRow, StateBlocks (loading/empty/error)
  data/         catalogConfig.js (types, topics, featured list), teamMembers.js, libraryPreviewItems.js
  hooks/        useCatalog.js
  pages/        one file per page
  tests/        unit tests (npm test)
```

## Honest limitations
- The sign-in is kept in memory only: **refreshing the page signs you out** (deliberate security choice).
- Sign Out clears the browser; the token stays valid on the server until it expires (24 hours).
- Cards marked **UI PREVIEW** are labelled demonstration samples, not real publications.
- No PDFs or full text are attached to resources yet; "Open resource" shows the resource's details and
  records the visit.
- Featured Knowledge is a manual list (`src/data/catalogConfig.js`, `featuredContentIds`), empty by default.
