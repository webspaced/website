# WebSpaced

A Next.js App Router site with a single-page home, service and company pages, a small MDX blog, and a contact API. The standalone preview.html is an offline layout demo. It includes the production fonts and uses hash links and native form checks. Sending is disabled.

## Local setup

Use Node.js 22 LTS or newer and npm. The initial install requires internet access. Fonts are self-hosted. The development and production scripts use webpack for Windows compatibility. In PowerShell run

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open http://localhost:3000. Keep .env.local private. Commit the generated package-lock.json after verifying the installed dependencies. Use npm ci on subsequent clean installs.

## Environment

| Variable | Purpose |
| --- | --- |
| SITE_URL | Set to your production HTTPS origin for canonical, social and sitemap URLs. |
| GOOGLE_SCRIPT_URL | Deployed Google Apps Script Web App URL (`https://script.google.com/macros/s/.../exec`) that logs enquiries/newsletter signups to Google Sheets and sends Gmail notifications. |
| GOOGLE_SCRIPT_SECRET | Random shared secret matching the `WEBHOOK_SECRET` Script Property in Google Apps Script. |
| RESEND_API_KEY | Optional. Private Resend key with sending permission (for branded custom-domain emails). |
| MAIL_FROM | Optional. Sender address on a verified Resend domain. |
| CONTACT_TO | Optional. Destination inbox for Resend emails (e.g. `webspaced.work@gmail.com`). |
| UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN | Set both for shared rate limiting across Vercel instances. Without these, limits are per process and reset on restart. |
| NEXT_PUBLIC_PLAUSIBLE_DOMAIN | Optional analytics domain. Leave blank to disable collection and the consent prompt. |
| NEXT_PUBLIC_WHATSAPP | Optional number including country code (e.g. `919843582000`). Leave blank to hide the link. |

The form posts JSON to /api/contact. It checks field values, a honeypot and a five-request fixed window of ten minutes. Local runs share one limit. With `GOOGLE_SCRIPT_URL` and `GOOGLE_SCRIPT_SECRET` set (using `google-apps-script/Code.gs`), every enquiry or newsletter signup is appended to Google Sheets (`Enquiries` / `Newsletter` tabs) and emailed via Gmail to `webspaced.work@gmail.com` with a confirmation receipt sent to the visitor. If Resend is also configured, Google Sheets logs the row (`sendEmail: false`) and Resend handles email delivery to avoid duplicates. Success means upstream acceptance. Test delivery to both the Sheet and inboxes before launch.

## Customization

- Edit data/site.ts for brand copy, capabilities, engagement options, FAQ, contact details, social links, budget bands and legal drafts. Search for PLACEHOLDER and confirm all public commitments, especially code ownership. Empty social links stay hidden. Replace the example email, phone, location and hours before launch. The contact form requires name, email, service, engagement model, budget and project details. Phone and company are optional.
- Edit data/posts.ts and matching data/*.mdx files. Only use trusted, reviewed local MDX. Replace sample content, remove placeholder labels and noindex in both blog routes, then set `features.blog = true` in data/site.ts (which reveals the footer link and adds published posts to app/sitemap.ts).
- Adjust the color variables in styles/globals.css and section layouts in styles/content.css. The header and footer use public/logo.png. The layered hero mark is in components/ui/Architecture.tsx. Desktop pointer tracking loads from lib/rotation.ts. Update styles/interactive.css to change the section layouts and motion. Update app/icon.svg when changing the mark. Update public/logo.png, apple.png, icon-512.png and share.png for structured data, device icons and social cards.
- Layout and navigation live in app/layout.tsx and components/ui. Sections live in components/sections. Motion and reduced-motion behavior live in hooks/useMotionEffects.ts and the stylesheets.

## Release checks

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd start
```

The endpoint tests mock outbound delivery. Check keyboard navigation, reduced motion, dark mode, mobile menu, and a real submission on a staging deployment. Run Lighthouse against the production build. To deploy, import the repository in Vercel with the Next.js preset, set environment variables per environment and deploy from the root. Confirm the production host in robots.txt and sitemap.xml. Never commit secrets or include preview.html in public.



## Scroll and motion

The page keeps native touch, wheel, keyboard and anchor scrolling. The two-pixel reading indicator is independent of the animation controls. The server-rendered hero SVG stays in its own column. Only the copy and selected secondary illustrations shift on scroll from 840px up. Fine pointers at these widths rotate the artwork in lib/rotation.ts. It returns to rest after 750ms of inactivity or on pointer exit. Reveals replay at either viewport edge. The button at the end of the technology strip pauses motion. Reduced-motion visitors get a static layout and the complete timeline. No sections are pinned.

- Edit styles/story.css for entrance timing, depth and easing.
- Edit lib/entrances.ts for the reveal targets and stagger.
- Edit lib/scrollStory.ts for GSAP scroll distances and the timeline.
- The hooks/useMotionEffects.ts hook handles route changes, motion preferences and cleanup. The complex animation bundle loads only on the homepage when motion is enabled.

## Motion regression check

With Chrome installed, run `npm install --no-save --package-lock=false playwright` and then `node tests/motion.cjs` to test the included offline preview. For the running app, use `node tests/motion.cjs http://localhost:3000`. This checks initial visibility, cursor response, return to rest, layout, repeated scroll reversals, timeline progress, reduced motion and console errors.
