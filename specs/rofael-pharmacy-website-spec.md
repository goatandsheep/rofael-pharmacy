# Rofael Pharmacy Website Specification

Status: Draft  
Date: 2026-12-14  
Repository: `goatandsheep/rofael-pharmacy`

## 1. Purpose

Build and maintain one shared React/Vite website that serves two independent pharmacy locations:

- Malton Pharmacy: `maltonpharmacy.ca`
- Goreway Medical Pharmacy: `gorewaypharmacy.ca`

The site must present the correct location, services, hours, contact details, forms, metadata, sitemap, and search-engine content for the active domain. Goreway Medical Pharmacy is the default location when no recognized domain or development location is selected.

## 2. Evidence and source of truth

This specification was synthesized from:

- Open GitHub issues: #43, #41, #40, #35, #34, and #12
- Closed GitHub issues: #38, #30, #15, #14, and #11
- Commit history, especially:
  - `dcc64f0` — services, per-domain service data, patient forms, privacy policy, and SEO changes
  - `0a7f2fc` — domain-specific sitemap generation from `CNAME`
  - `49b7c48` — centralized pharmacy data
  - `579a9ba` and `6249c44` — dynamic domain behavior
  - `7328f06` — prescription transfer page
  - `bd71eb1` — Turnstile security
  - `1a490be` — Ontario Drug Benefit form link
  - `c8216cf` — accessibility updates
- Past prompts covering:
  - Action-oriented page-banner photos
  - A domain-specific service JSON file
  - SEO, AEO, and GEO optimization
  - A single services hub instead of one page per service
  - Goreway fallback behavior
  - Redirecting unknown routes to the homepage
  - Domain-specific sitemap generation
  - Privacy-oriented removal of Google dependencies

When requirements conflict, the most recent explicit prompt or issue comment takes precedence, and the specification should be updated before implementation.

## 3. Goals

1. Provide a fast, accessible, responsive website for both pharmacy locations.
2. Keep location-specific content controlled by domain and a small data/configuration layer.
3. Let the client confirm the services offered by each location without changing application code.
4. Make the site understandable to search engines, answer engines, and generative search systems.
5. Provide secure, reliable online forms for medication pickup and prescription transfer.
6. Keep pharmacy hours accurate through automated Google Places updates without exposing an API key in the browser.
7. Preserve privacy and minimize unnecessary third-party dependencies.
8. Make the site easy to verify and deploy for each domain.

## 4. Non-goals

- Do not create a separate page for every individual service.
- Do not duplicate the entire site into separate Malton and Goreway codebases.
- Do not expose Google Places API keys or form secrets in the browser bundle.
- Do not add a service to the visible website until the client confirms it is offered.
- Do not use fabricated reviews, ratings, service availability, or operating hours.
- Do not use a generic 404 page for unknown routes; unknown routes redirect to the homepage.

## 5. Domains and location selection

### 5.1 Supported domains

The website supports:

- `maltonpharmacy.ca`
- `gorewaypharmacy.ca`

The domain may be represented by `CNAME` during build/deployment and by `window.location.hostname` while the application runs.

### 5.2 Default behavior

- Goreway Medical Pharmacy is the default location.
- An unknown hostname must use Goreway configuration.
- A missing or unknown domain entry in `pharmacy-services.json` must fall back to the Goreway service array.
- In development, a location switcher may override the hostname for testing.

### 5.3 Location-specific values

The active location must control:

- Pharmacy name
- Domain
- Address
- Phone number
- Map URL and map embed URL
- Review URL
- Weekly and special hours
- Logo
- Service array
- Vaccination availability or referral behavior
- Metadata and structured data

## 6. Services

### 6.1 Data source

The service selection is controlled by `src/data/pharmacy-services.json`.

Each domain has an array of service names:

- `maltonpharmacy.ca`
- `gorewaypharmacy.ca`

The array is the source of truth for which services appear on the services page.

### 6.2 Display behavior

- The services page must display only services present in the active domain's array.
- `Other` is a client-review placeholder and must not appear on the website.
- Services that are not recognized by the application must not be silently shown.
- If the active domain is missing from the JSON, use Goreway's array.
- The service page must remain a single comprehensive services hub.
- The online-services section must show only selected online services.
- Core and specialty service sections must show only selected services.

### 6.3 Required service information

Each visible service must have:

- A clear user-facing name
- A concise description
- A clear explanation of who it is for
- Eligibility or preparation details when relevant
- A call to action or next step when applicable

Descriptions must not imply that a service is available if it is absent from the active domain's JSON.

### 6.4 Existing service list

The current JSON contains 29 real service entries plus `Other`. The application must preserve the ability to remove any entry after client confirmation.

## 7. Pages and navigation

### 7.1 Required routes

- `/` — homepage
- `/location` — location and hours
- `/services` — comprehensive services hub
- `/pickup-form` — medication pickup request
- `/prescription-transfer` — prescription transfer request
- `/forms` — patient forms and senior resources
- `/privacy-policy` — privacy policy

Unknown routes must redirect to `/` using a replace navigation so the browser history is not polluted.

### 7.2 Homepage

The homepage must:

- Identify the active pharmacy name and location
- Explain the pharmacy's core value proposition
- Link to services, medication pickup, and location/hours
- Use location-specific contact details
- Avoid claims that are not supported by the active pharmacy configuration

### 7.3 Location and hours

The location page must:

- Show the active address, phone number, directions link, and embedded map
- Show current weekly hours
- Show applicable special/holiday hours
- Preserve the last successful hours snapshot when a fetch fails
- Never silently replace good hours with fallback or fabricated hours

### 7.4 Services page

The services page must:

- Use the active domain's service array
- Include a clear H1 and introductory text
- Include semantic landmarks and labeled sections
- Include visible FAQs for common patient questions
- Include location-specific NAP details
- Link to the pickup and transfer forms where those services are selected
- Include FAQ structured data that matches visible content

### 7.5 Patient forms page

The patient forms page must consolidate relevant patient forms and resources, including the Ontario Drug Benefit/senior form information previously located in the services page.

### 7.6 Privacy policy

The privacy policy must explain:

- What information the forms collect
- Why it is collected
- How it is submitted and processed
- Turnstile/captcha processing
- Third-party services used
- Contact details for privacy questions

## 8. Forms

### 8.1 Medication pickup form

The pickup form must collect:

- Full name
- Phone number
- Email
- Prescription/RX number
- Preferred pickup time
- Optional message
- Honeypot field
- Turnstile token

The form must:

- Validate required fields before submission
- Validate phone and email formats
- Focus the first invalid field
- Require a valid Turnstile token
- Submit to the configured endpoint
- Show success and error states
- Reset the form after success
- Reset Turnstile after submission

### 8.2 Prescription transfer form

The transfer form must collect:

- Full name
- Date of birth
- Phone number
- Email
- Previous pharmacy name
- Previous pharmacy phone number
- Previous prescription number
- Optional message
- Honeypot field
- Turnstile token

The form must:

- Validate required fields
- Reject future dates of birth
- Validate phone numbers and email
- Focus the first invalid field
- Require a valid Turnstile token
- Submit the `prescription-transfer` form type
- Show success and error states
- Reset the form after success

### 8.3 Form security

- Include a honeypot field that is hidden from users and bots cannot identify by normal user interaction.
- Include Cloudflare Turnstile.
- Verify Turnstile on the server-side submission path.
- Never expose a Turnstile secret in the browser bundle.
- Do not log sensitive form values.
- Reject unsupported or oversized uploads if an upload feature is re-enabled.

### 8.4 Prescription image upload

GitHub issue #38 requested an optional prescription image upload with:

- JPEG or PNG only
- Maximum size of 5 MB
- Server-side validation

This feature is currently deprioritized. It must remain disabled unless explicitly re-enabled by a future approved specification.

## 9. Hours automation

### 9.1 Automated update

A GitHub Actions workflow must:

- Fetch current regular and special hours from Google Places
- Use the correct location based on the repository branch or domain
- Commit a generated snapshot only when data changes
- Dispatch the deployment workflow after a successful update

### 9.2 Failure behavior

If fetching fails:

- Preserve the existing `pharmacy-hours.json`
- Do not overwrite it with fallback or fabricated values
- Report the failure to the workflow agent or logs
- Do not deploy an hours update from failed data

### 9.3 Holiday behavior

- Special hours are limited to a relevant date range, currently approximately one month before to one month after the current date.
- Holiday overrides may be used when Google Maps does not provide a complete holiday range.
- Overrides must be explicit and reviewable in `src/data/holiday-overrides.json`.

## 10. SEO, AEO, and GEO

### 10.1 Metadata

Every recognized page must have:

- A domain-specific title
- A domain-specific description
- A canonical URL
- `index, follow` robots metadata
- Open Graph title, description, URL, locale, and image
- Twitter card title, description, and image
- English Canadian language metadata

Unknown routes must use `noindex, follow` until they redirect to the homepage.

### 10.2 Structured data

The site must provide:

- A `Pharmacy` entity with active-domain NAP details
- Address and geographic coordinates
- Opening hours
- Logo/image
- A service offer catalog derived from the active domain's JSON
- `FAQPage` structured data for visible FAQ content

Structured data must not contain fabricated ratings or review counts.

### 10.3 Search content

The services page must answer common patient questions directly:

- What services are available?
- How do I request a medication pickup?
- How do I transfer a prescription?
- Where is the pharmacy located?
- When is the pharmacy open?
- Which services require eligibility or confirmation?

### 10.4 Sitemap and robots

- `CNAME` determines the active domain during build.
- `scripts/generate-domain-files.mjs` copies the matching domain sitemap to `dist/sitemap.xml`.
- The build script generates a domain-specific `dist/robots.txt`.
- The active domain's robots file points to its own sitemap.
- The sitemap contains only URLs for the active domain.
- The site must not publish a multi-domain sitemap index to a single domain deployment.

### 10.5 Individual service pages

Individual service pages are not required. They should be created only if:

- The service has meaningful search demand
- The service has distinct user intent
- There is enough unique, useful content
- The service has a clear conversion or eligibility workflow

The comprehensive services hub remains the primary service page.

## 11. Privacy and third-party dependencies

GitHub issue #41 requests removal of Google fonts and other unnecessary Google dependencies for privacy.

The implementation must:

- Remove Google Fonts from the site.
- Prefer system fonts or locally hosted assets.
- Minimize third-party requests.
- Keep Google Maps only when necessary for directions and map functionality.
- Use the privacy policy to disclose third-party processing.
- Avoid loading third-party resources that do not provide a clear user benefit.

## 12. Delivery

GitHub issue #35 requests delivery support.

Before implementation, confirm:

- Which domain offers delivery
- Delivery radius
- Eligible products and prescriptions
- Fees
- Minimum order
- Delivery schedule
- Coverage boundaries
- Whether delivery is a form, phone service, or separate page

The implementation must use domain-specific configuration and must not show delivery availability until confirmed.

## 13. Visual design and accessibility

### 13.1 Visual requirements

- Use action-oriented people photos for non-home page banners.
- Use a healthcare professional holding a door open for the Location & Hours banner.
- Preserve the title and contextual description in the banner.
- Use readable overlays and responsive image cropping.
- Keep the existing blue/orange pharmacy color scheme unless a future design issue changes it.

### 13.2 Accessibility requirements

- Use semantic HTML landmarks.
- Keep one H1 per page.
- Use descriptive link text.
- Provide meaningful image alt text.
- Preserve keyboard navigation.
- Keep visible focus indicators.
- Keep form labels and error associations.
- Maintain sufficient color contrast.
- Ensure the mobile navigation is operable with keyboard and Escape.
- Avoid color as the only indicator of status or error.

### 13.3 Logo

GitHub issue #12 asks whether the locations should use a standardized Rofael Group logo.

The current site may keep location-specific logos until the client confirms whether a shared logo is required.

## 14. Testing and acceptance criteria

### 14.1 Domain behavior

- [ ] Malton hostname displays Malton configuration.
- [ ] Goreway hostname displays Goreway configuration.
- [ ] Unknown hostname defaults to Goreway.
- [ ] Development location switcher changes the active profile.
- [ ] Missing domain service entries fall back to Goreway services.

### 14.2 Services

- [ ] Each domain displays only its selected services.
- [ ] Removing a service from the JSON removes it from the visible page.
- [ ] `Other` is never visible.
- [ ] Online services are filtered by the domain array.
- [ ] Core and specialty service sections contain only recognized selected services.
- [ ] FAQ answers reflect selected services.

### 14.3 Forms

- [ ] Required fields are validated.
- [ ] Invalid fields receive focus.
- [ ] Turnstile is required.
- [ ] Honeypot is present.
- [ ] Successful submissions show confirmation.
- [ ] Failed submissions show a visible error.
- [ ] Form values reset after success.
- [ ] Turnstile resets after submission.
- [ ] No sensitive form values are logged.

### 14.4 Hours

- [ ] Regular hours are domain-specific.
- [ ] Special hours are domain-specific.
- [ ] Failed fetches preserve the prior snapshot.
- [ ] No fallback hours are silently invented.
- [ ] The workflow reports failures.

### 14.5 SEO/AEO/GEO

- [ ] Recognized pages have domain-specific metadata.
- [ ] Canonical URLs use the active domain.
- [ ] Unknown routes redirect to the homepage.
- [ ] Pharmacy structured data uses active-domain NAP details.
- [ ] Service structured data matches the domain service array.
- [ ] Visible FAQ content matches FAQ structured data.
- [ ] The active domain's sitemap contains only active-domain URLs.
- [ ] `robots.txt` points to the active domain's sitemap.
- [ ] No fabricated ratings or review counts appear.

### 14.6 Build and quality

- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] TypeScript checks pass.
- [ ] No browser console errors occur on recognized routes.
- [ ] Desktop and mobile layouts are verified.
- [ ] Keyboard navigation and form focus behavior are verified.

## 15. Open questions

1. Which services should be removed from each domain's JSON after pharmacist confirmation?
2. What delivery radius, fees, minimum order, and schedule apply to each domain?
3. Should the prescription upload feature remain disabled?
4. Which Google dependencies are acceptable to retain for maps and location functionality?
5. Should the two locations use a shared Rofael Group logo or retain their current location-specific logos?
6. What exact form test cases and test credentials are required?
7. Should the patient forms page include every existing patient form or only the senior/ODB resource?
8. Are the current 29 service descriptions sufficiently accurate for client-facing use?

## 16. Implementation priorities

### P0 — Required before launch

- Confirm and remove unprovided services from both domain JSON arrays.
- Test pickup and transfer forms end-to-end.
- Verify Turnstile and honeypot behavior.
- Verify domain-specific metadata, sitemap, and robots output.
- Verify location and hours for both domains.
- Publish and review the privacy policy.

### P1 — High priority

- Confirm and implement delivery availability and radius.
- Remove Google Fonts and unnecessary Google dependencies.
- Improve service descriptions with client-confirmed eligibility details.
- Add location-specific patient forms and senior resources.

### P2 — Future improvements

- Decide standardized logo behavior.
- Add individual service pages only for high-intent services with enough unique content.
- Add automated form test coverage.
- Add automated SEO artifact checks.
