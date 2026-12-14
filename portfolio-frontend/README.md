src/app/
├── core/                         # app-wide singletons
│   ├── guards/                   # auth-guard, guest-guard (existing)
│   ├── interceptors/             # auth.interceptor (existing)
│   └── services/
│       ├── seo.service.ts        # sets <title>, meta description, Open Graph tags
│       └── theme.service.ts      # applies light/dark from the user's settings
│
├── shared/                       # reusable by portal AND website
│   ├── components/               # data-table, pagination (existing)
│   │   └── ui/                   # section-heading, tag-chip, skeleton, empty-state
│   ├── models/                   # api-response.model + shared types
│   └── pipes/                    # date-range, truncate, ...
│
├── features/
│   ├── auth/                     # login, register (existing)
│   ├── portal/                   # your admin area (existing)
│   │
│   ├── marketing/                # the landing page at "/" (what the platform is + Sign up)
│   │   └── home/
│   │
│   └── website/                  # NEW: the public portfolio at /u/:username
│       ├── website.routes.ts
│       ├── layout/
│       │   ├── website-layout/   # header + <router-outlet> + footer
│       │   ├── header/           # logo, section links, theme toggle
│       │   └── footer/
│       ├── models/
│       │   └── public-portfolio.model.ts
│       ├── services/
│       │   ├── public-portfolio.service.ts   # GET /api/public/:username
│       │   └── contact.service.ts            # POST /api/messages
│       ├── state/
│       │   └── portfolio.store.ts            # signal store: load once, share everywhere
│       ├── resolvers/
│       │   └── portfolio.resolver.ts         # loads data before the page renders (SSR-friendly)
│       ├── sections/             # one small component per block
│       │   ├── hero/
│       │   ├── about/
│       │   ├── skills/
│       │   ├── projects-grid/
│       │   ├── experience-timeline/
│       │   ├── education/
│       │   ├── certificates/
│       │   └── contact-form/
│       └── pages/
│           ├── portfolio-page/   # composes all sections into one scrolling page
│           ├── project-detail/   # /u/:username/projects/:slug
│           └── not-found/        # unknown username


http://localhost:4200/u/ram#about