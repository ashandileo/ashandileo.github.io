# Ashandi Leonadi
Software Product Engineer
Jakarta, Indonesia 13430 | ashandileonadi@gmail.com | +62 852 1639 8875
ashandileonadi.vercel.app | linkedin.com/in/ashandi-leonadi | github.com/ashandileo

## Summary

Software product engineer with 6 years of experience shipping production web and mobile products for clients in Indonesia and Australia. At Zero One Group I work fullstack on client products, starting on Brewly's back office in TanStack Start and moving onto its Go backend mid-project, where I extended the Moka POS integration and shipped features end to end. Before that, I spent nearly five years at Happy5 building web and mobile interfaces for its HR products (Performance and Culture) in React.js and React Native, and freelanced for MapTrack, building an AI form builder and offline-first field applications with Next.js, Supabase and OpenAI.

## Experience

### Zero One Group | Software Product Engineer
Remote (Jakarta), Full-time | Jun 2026 – Present | Go, TanStack Start, TypeScript, Angular, React.js, React Native

- Built the Brewly back office frontend from the login screen up in TanStack Start, covering orders, customers, outlets, banners, loyalty tiers and vouchers, across 100+ merged merge requests.
- Moved onto the Go backend mid-project and shipped features end to end, including the voucher module (list, filters, create and edit, soft delete, T&C templates), refund proof upload and an outlet busy toggle.
- Extended the existing Moka POS integration so refunds and sales types recorded at the till sync back into Brewly, indexed so the order list filters over 2M+ till sales from about 200 outlets.
- Added live order updates for the operations team through a server-sent events stream, so the order list and detail refresh without reloading.
- Fixed security findings across several applications for an enterprise client, built on Angular, React.js and React Native, adapting each fix to its codebase instead of forcing one shared pattern.
- Wrote Gherkin scenarios and collected test evidence with QA on the enterprise client engagement, so every fix was verified and auditable instead of merged on trust.
- Review teammates' pull requests against each ticket's requirements and the codebase's existing conventions, and run product reviews on finished features before release.

### MapTrack | Software Product Engineer
Remote (Australia), Freelance | Oct 2024 – May 2026 | Next.js, TypeScript, Supabase, TanStack DB, OpenAI, Tailwind CSS

- Built an OpenAI-powered form builder that turns a photo or PDF of a paper form into a ready-to-use custom form in the app, replacing the manual form setup admins did by hand.
- Rebuilt the data layer on TanStack DB for offline-first use, so field crews keep recording in low-signal areas and sync automatically once connectivity returns.
- Built an interactive asset map with marker collision handling, layered filters and a detail drawer, so dispatchers inspect a vehicle from the map instead of cross-referencing tables.
- Built an asset audit feature where on-site auditors scan each asset's tag to confirm its location, holder and condition, giving companies a tracked condition history per asset and tidier, consistent audit reports instead of manual checklists.
- Added bulk actions to the asset list, such as multi-select delete and edit, so teams update many assets in one pass instead of one by one.
- Helped build the asset detail sidebar with a rich text comment thread, where users write formatted comments, attach images and mention teammates, keeping discussion about each asset in one place.
- Implemented single sign-on with Microsoft Azure (Entra ID), so client organisations sign in with their existing Microsoft work accounts instead of a separate password.
- Letter of recommendation: https://ashandileonadi.vercel.app/assets/documents/maptrack-recommendation.png

### Happy5
**Frontend Web and Mobile Engineer** | Remote (Jakarta), Full-time | Mar 2021 – Dec 2025 | React.js, React Native, TypeScript, Tailwind CSS

- Built web and mobile interfaces for both Happy5 products, Happy5 Performance and Happy5 Culture, translating Figma designs into pixel-accurate, responsive React.js and Tailwind CSS screens.
- Led frontend code reviews and mentored intern engineers, setting the review conventions and onboarding path for people new to the codebase.
- Migrated legacy JavaScript modules to TypeScript incrementally, so type safety landed across the product without pausing feature delivery.
- Built and documented a reusable component library in Storybook, giving design and engineering one source of truth for shared UI.
- Introduced end-to-end testing with Cypress across the critical HR flows, moving regression detection from production reports into CI.
- Shipped the Performance mobile app in React Native with Tailwind CSS, keeping one design system across iOS and Android from a single codebase.
- Owned the Amplitude analytics integration, instrumenting feature events so product decisions rested on usage data rather than assumption.

**Frontend Web Engineer, Intern** | Remote (Jakarta), Internship | May 2020 – Mar 2021 | React.js, Cypress, @react-pdf/renderer

- Built PDF export of formal performance review results in Happy5 Performance with @react-pdf/renderer, removing a manual copy-and-format step from every review cycle.
- Wrote Cypress end-to-end tests and fixed bugs ahead of release; converted to a full-time frontend role at the end of the internship.

### Freelance | Frontend Engineer
Remote | 2021 – 2024 | Next.js, React.js, React Query, TypeScript

- Short frontend engagements for ITHO Indostock, Rakamin Academy and Kodegiri: rebuilt legacy pages in Next.js, built React components with React Query, and revamped the VRMS web app with a TypeScript migration.

## Skills

- Languages: TypeScript, JavaScript, Go, PHP, SQL
- Frontend: React.js, Next.js, TanStack Start, React Native, Angular, Ionic Capacitor, Tailwind CSS, Shadcn UI, Ant Design, Styled Components, React Hook Form, Zod
- Backend and Data: Laravel, Inertia.js, Supabase, PostgreSQL, SQLite
- AI: OpenAI API, Mistral AI, Retrieval-Augmented Generation (RAG), vector search
- State and Data Management: TanStack Query, TanStack DB, Redux
- Testing and Tooling: Cypress, Gherkin, Storybook, Git, Figma, Amplitude

## Projects

- **Shopbot Assistant** (Next.js, Supabase, OpenAI, WhatsApp Cloud API): AI shopping assistant on WhatsApp for small e-commerce sellers. Retrieval-augmented generation over Supabase vector search grounds every reply in the shop's own catalogue, so recommendations and support answers stay accurate as it changes.
- **Expense Tracker** (Laravel, Inertia.js, React.js, SQLite, Shadcn UI): Personal finance app with spending categorisation and visual breakdowns. Inertia.js gives SPA responsiveness without a separate API layer.
- **Stoqu Inamawangi** (Go, React.js, Next.js): Inventory and order management system for real-time stock movement and customer orders, with a Go backend chosen for concurrent write throughput.

## Education

- **Bachelor of Computer Science**, Binus Online Learning, Indonesia | 2022 – 2026 | GPA 3.69 / 4.00
- **Network Informatics Systems and Applications**, Vocational High School 26 Jakarta, Indonesia | 2017 – 2021
