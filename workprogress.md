# Work progress

What is done, what is next, and what is waiting on a decision. Newest work goes at the top of the log.

**Status:** live at `https://mahekgiri.com` since 31 December 2026. The old WordPress site is kept on a temporary Hostinger address. A full backup of it was downloaded and checked.

## To do

| Task | Waiting on |
|---|---|
| Create the Google Business Profile, ask clients for reviews, and correct the Clutch profile (team size and services) | Owner |
| Add the website link to the MG True Backup plugin header | Owner |
| Upload one picture in the live admin and check that it shows | Owner |
| Read and approve the text the design did not include: service, country, city and privacy pages, and the blog guides | Owner |
| Confirm experience: the new design says "4+ years", the old WordPress site says "5+ years" | Owner |
| Replace the temporary York Chutes link (`tempurl.host`) | Owner |
| Add street address and Google Business Profile link in Settings | Owner |
| List other Indian cities really served, then add pages for them | Owner |
| Keep a safe copy of `AUTH_SECRET` from the Hostinger settings. Without it, saved messages can't be read | Owner |
| Ask Google to read the home and About pages again (Search Console, URL inspection, Request indexing). Google still shows the old WordPress text | Owner |
| Delete the 12 "TEST please delete" entries | Owner's yes |
| Send the GUJ Patolas address after its launch, so the case study can link to it | Owner |
| Optional: sign in to the Hostinger connector | Owner |

## Log

### 1 January 2027: maintenance

- Small improvements to request handling, permissions and alerts. Tested on a local copy: 81 pages unchanged, all sign-in, role, upload and form tests passed.

### Hosting upkeep (1 January 2027)

- DMARC changed to `p=quarantine`, so fake email from this domain goes to spam.
- Updated two plugins on the old WordPress site. It still loads.

### 1 January 2027

- New design version applied. Each of the 15 website projects has a full page: a 3D screen, the problem, the client's details, needs to press that light up their answers, a map of the site, similar websites and the next project.
- Five service pages (Google and Meta Ads, SEO, CRM and CMS, SaaS, WordPress) have an example to play with beside the heading, moving cards and a scale that says if the service fits.
- GUJ Patolas case study: climbing steps, moving numbers, a picture to zoom into, staff roles to try and a counter sale to try.
- Questions are answered in a small chat on every page that has them. GUJ Patolas is first in the Work menu.
- All new parts can be edited in the admin. Checked: 48 page views on phone and desktop with every button pressed, 44 screen sizes, 136 links, menus, accessibility, and saving all 81 pages without losing a field.
- Website pictures are no longer trimmed at the sides: the 3D wall, project list, hover preview, cards and home slides now follow the shape of each picture.
- Clicking "Work" or "Services" in the top menu now opens that page. The panel still opens on hover, and the small arrow opens it by keyboard or touch.
- New, sharper pictures for the 14 websites that have one: 1920 px wide instead of about 1040, taken from the live sites without pop-ups. A smaller copy is used on phones, in the menu and in lists.
- The 3D wall on the Work page no longer drops to half resolution.
- Added the GUJ Patolas case study (custom online store and shop management) to Work, with cards on the Work, custom CRM and SaaS pages. It says clearly that the store is not launched yet.
- Checks passed: 81 pages and 122 links with no broken ones.
- Added five service pages for worldwide searches: AI agent development, n8n automation, AI chatbots, AEO and GEO. They are linked from the services, AI and SEO pages and from each other.
- Checks passed: 80 pages and 116 links with no broken ones, and the new pages on phone and computer with no accessibility or width problems.
- Google's AI answer still calls the founder an employee, because it uses its saved copy of the old WordPress home and About pages.
- The About page now answers "Who is Mahekgiri Gosai (Mahek Giri)?" first, and its search title and description name the founder. The 2024 step no longer reads like a current job.
- The sitemap was added to Google Search Console by the owner.

### Words people search for, three new pages (1 January 2027)

- Checked Google: we are first for "mahekgiri", but Google still shows the old WordPress text. For "web development company in Rajkot" the map, an AI answer and directories come first.
- Country and city pages now use the words people search for, such as "web development company in Rajkot".
- New pages: SEO company in Rajkot, Shopify development company in India, AI agent development company in India. 75 pages in total.
- Bing and other IndexNow engines are told at once when a page is published. Google does not use this; it needs Search Console.
- A list of free places for real backlinks, with text to paste, was given to the owner. Each needs the owner's own account.

### Speed and search check on mahekgiri.com (1 January 2027)

- Google PageSpeed on the live home page before this update: SEO, accessibility and best practices 100, speed 62 on phones and 60 on computers.
- Cause: devices without a graphics card drew the 3D blocks with the main processor, which froze the page for seconds. They now get a picture of each shape instead. Everyone else keeps the 3D. The check runs in the background.
- Google PageSpeed on live after the fix: home page 100 on phones and 98 on computers, Shopify page 96 on phones.
- `www.mahekgiri.com` now forwards to `mahekgiri.com`, so search engines see one address.
- York Chutes has a real case study, written only from what its website shows.
- Six blog topic pages have more questions and answers. Topic, services, work and places pages have clearer main headings. The privacy page has a full search description.
- All 72 pages checked: titles, descriptions, headings, picture texts, structured data, links.

### Email alerts work on live (31 December 2026)

- The security update is live. Checked: 72 pages, 108 links, forms, and refusal of repeated, foreign and oversized requests.
- Email alerts are on. A contact form and a chat message on the live site both sent the team email and the thank-you email. The first security alert also arrived.
- Checked in Chrome: dashboard, form entries, my account and activity.

### Stronger security (31 December 2026)

- Compared email and form protection with the same larger agency. They use a strict DMARC record and Cloudflare's form check. DMARC is a domain setting for the owner. For forms we built our own check, so no outside account is needed.
- Visitors' messages are now encrypted in the database. Older messages are encrypted the first time someone opens the dashboard or Form entries, and readable traces are wiped from the file.
- Added a one-time form check, spam sorting, security alerts, a code for two-step changes, protection against copied sign-in cookies, and limits on large or frequent requests.
- Attacked the local copy: replayed and forged forms, requests from another website, SQL and script injection, file leaks, all 35 admin actions without signing in, and a flood. None got through.
- A separate code review found no serious hole. Four small bugs it noticed were fixed.
- Checks passed: 37 attack, 16 sign-in and alert, 40 admin, 72 pages, 64 accessibility views.

### Search update after comparing with a larger agency (31 December 2026)

- Compared 215 pages of another Rajkot agency with our 72 on titles, descriptions, headings, schema, links, length and speed. No text was copied.
- We were already ahead on: country versions (hreflang), question data, broken pages, description lengths, page speed. They are ahead on: number of pages, words per page, free tools.
- 8 service pages now have about twice the text: who it suits, what is included, steps that fit that service, and more real questions. The SEO and ads pages no longer describe a website build.
- 9 local pages have more useful detail.
- 14 case studies have clear titles instead of "Automotive WordPress Site, Case #14".
- Every service page links to related guides and services. Every project links to its service and similar projects. New guides appear there on their own.
- Added favicon.ico, an Apple icon, a 192 px icon and a PNG logo for Google's business data.
- Still to do by the owner: Google Search Console and Bing Webmaster codes under Settings, Google Business Profile, replace the temporary York Chutes link.

### New dashboard design (31 December 2026)

- Live on the Hostinger test site since 31 December 2026 (`9253c3b`), checked there after the push.
- A dark side panel in both light and dark mode replaces the top bar, so every screen has more room.
- Find anything (Ctrl K): jump to any page, post, service or screen. It still warns about unsaved edits.
- Start page: messages waiting for an answer come first and can be read there, with the 30-day chart beside the number. Page counts have a plus button to add a new one.
- Form entries: list on the left, full message on the right. On phones the message opens on its own with a way back.
- Tabs look different from buttons, search sits beside the page title, second buttons are quieter.
- Fixed: boxes and buttons touching on the sign-in, new password and two-step pages.
- Checked: 40 admin tests, 11 new click tests, 56 views for accessibility, all links.

### Clearer dashboard (31 December 2026)

- New menu: one clear icon per item, form entries and alerts at the top, everything visible without scrolling on a normal laptop screen. On phones it opens from the header.
- The dashboard starts with what needs attention, such as alerts being off, then messages and recent edits.
- Lists have Edit and View buttons and a coloured dot for the status. On phones they show as cards instead of a cut-off table.
- Main buttons are in the accent colour, delete confirmations are red, and Save stays visible on long pages (Menus and Settings).
- Fixed: Search button under its box, labels and buttons touching on My account and Forms, buttons out of line.
- Alerts: Email comes first, in three short steps. The mail server fields are hidden unless needed.
- Checked: 40 admin tests, 56 views for accessibility in dark and light on computer and phone.
- Found on the live site: Email under Alerts was off, which is why no email arrived.

### Two branded emails (31 December 2026)

- Tested both live forms (project brief and chat): both send. No email arrived in the business mailbox, so email sending still has to be connected under Alerts on the live site.
- New email to the team: name, message, all answers, and buttons to reply by email, open WhatsApp or call.
- New email to the visitor: thank you, what happens next, what they picked, and buttons for WhatsApp and email.
- Both follow the colours chosen under Design and work on phones. Both can be seen under Alerts. "Send a test" sends both.
- The visitor email never repeats free text or a name with a link in it, and one address gets at most two a day, because bots use such forms to send adverts to strangers.
- Live on the test site since 31 December 2026. Tested again there: both forms send, but no email arrives until the owner connects Email under Alerts.
- The words of the visitor email are under Settings, Email to visitors, with a switch to turn it off.

### Moving sections from the updated design (31 December 2026)

- Applied the owner's newest design to six pages: Home, AI solutions, Shopify, About, Contact and the GoHighLevel case study.
- Home: "What we do" cards each play a small example. "Tools behind the work" is a board where visitors pick a job and swap GPT and Claude. "Selected work" is a slide show of six websites. "How a project runs" is a mountain climb.
- AI solutions: visitors give a job to the robot and it prints the plan. "Is AI the right tool?" is a scale. "How we keep it safe" is four gates. Other cards have moving examples.
- Shopify: moving service cards, and a shopping chat that fills in while the four steps are done.
- About: moving cards. Contact: its own mountain climb. Case study: the four rules as gates.
- Admin: every part is a Look on its section, with the older look still there. Cards have a "Moving example" and "Words in the example". The tool board has editable jobs and AI models.
- Pages nobody edited are updated in full. Pages edited in the admin keep their own text and only get the new looks. Old versions are under History.
- Checked: 34 accessibility views, menus, forms, chat, 40 admin tests, phone, tablet, light mode and reduced motion.
- Tested again and pushed to GitHub and the live test site when the owner asked (31 December 2026).

### New logo, block story and raised buttons (31 December 2026)

- Applied the owner's updated design to the website and the admin.
- New logo (M with an orange sun) in the header, footer, city skyline, About 3D sign, browser icon, share pictures and admin. On the website it builds itself, moves every 6 seconds and jumps when pointed at.
- Home page opens with one set of 3D blocks that becomes a mountain, a robot, an automation, a shop, a dashboard and the logo while scrolling. A row of buttons jumps between the parts.
- Buttons are raised and press down when clicked. Cards lift when pointed at. The main admin buttons look the same.
- The colors stay black, white and orange. "Sand and orange" and "Sand and amber" are ready under Design.
- Changed from the design: the row of parts stops before the chat button, and the blocks fill the screen on tall tablets.
- The old home opening and the old scroll story are hidden, not deleted. The old home page is saved under History.
- Fixed: with an extra menu item the header no longer breaks onto two lines on small laptops.
- Tested again in full and pushed to GitHub and the Hostinger test site on 31 December 2026.

### 3D robot on the agent demo (30 December 2026)

- Checked the design again. Only the home and AI solutions pages had changed: the still robot above the agent demo is now a live 3D robot.
- It follows the mouse, blinks, thinks while the agent works, celebrates when the job is approved and waves when clicked. It follows the brand color from Design.
- The still picture stays for visitors who prefer less motion or save data, and until the 3D part is ready.
- Sent to GitHub and the Hostinger test site on 30 December 2026.

### New design: AI-first agency (30 December 2026)

- Rebuilt every page from the updated design: home, AI solutions, Shopify, services, work, GoHighLevel case study, about, contact, blog, blog topics and articles. Country, city, service, sitemap, privacy and "not found" pages use the same look.
- The site now speaks as the agency Mahekgiri ("we").
- 3D scenes: the scattered tools that become one system (home), a store that builds itself (Shopify), a city of the founder's path (about), the work wall, the globe and the case study board.
- Things to try: AI agent demo, job picker, flow demo, service finder, demo store and follow-up simulator.
- Large Services and Work menus from the latest version of the design, with a preview that follows the mouse. On phones they open as lists.
- New pages: AI solutions, Shopify and the GoHighLevel case study. New blog topic Shopify and four new guides.
- Admin: new dashboard with new messages, live pages, a 30-day message chart, shortcuts, recent edits and pages that could rank better. New look with pictures and plain names in the menu. The Services and Work menus, their text and both footer lists can be edited under Menus.
- Removed with the old design: the short ticket form, the editor demo, the backup picker and the version list.
- The first build with this version moves the live content to the new design once. Old versions of the pages stay under History, old settings are kept, and messages, people, alerts and pictures are not touched. Tested on copies of two old databases; a second build changes nothing.
- The first text on the home page now shows after about 1.3 seconds on a slow phone, down from about 3.2 during this rebuild.
- Checked: 72 pages and 105 links, accessibility on 17 page types in both modes, desktop, tablet and phone sizes, form, chat and menu in Chrome and in the iPhone browser engine, sign-in, roles and the editor.
- Final test before going live: all 40 admin checks, forms, chat and menus on three devices, and 27 test posts published while pages were being loaded. No open bugs found.
- Sent to GitHub and the Hostinger test site on 30 December 2026.

### Phone and tablet test

- Opened all 65 pages plus the "not found" page at 7 sizes: small phone, iPhone, Android, phone sideways, iPad, small tablet and tablet sideways. 462 views, none with sideways scrolling, cut-off text, tiny buttons or broken pictures.
- Used by touch: menus, light/dark, country tabs, work filter, questions, chat and both forms. Forms were also really sent at phone and tablet size on a test copy.
- Fixed: on phones, "Next" in the project form left people partway down the new step. It now brings the top of the step into view.
- Fixed: jumping straight to the bottom of a page left the skipped parts hidden until scrolling back. They now show at once.
- Run on a local copy, because Hostinger's bot protection stops large tests on the live address.
- The two fixes are not on the live site yet: waiting for the owner to say push.

### Menu fix and animations

- Header menu: "./services" and "./work" now light up as one piece with their arrow. Before, the word and the arrow had different colours.
- Sections and cards rise into place while scrolling, on every page.
- Buttons and cards press in under a finger or the mouse, spring back, and a soft colour spreads from the exact point touched. Phones that support it give a tiny vibration.
- With a mouse, project cards tilt towards the pointer and the main buttons lean towards it.
- Design, Animation, Off switches all of it off. Visitors who ask their device for less motion don't get it, and the page is complete without scripts.
- Checked on a production build: 12 pages for motion, every country tab, 65 pages for broken links, 154 screen views, both forms, chat, admin and design. Home page load on a slow phone is unchanged at about 2 seconds.
- Live on the test address since 2026-12-29 and checked there.

### Chat helper and message alerts

- New chat helper on every page, day and night. It answers only from the text on the site, so it is free and can't make things up. When it isn't sure it says so and takes a message.
- Tried with about 60 questions, including prices, timing, services and questions it should not answer.
- Chat messages are saved under Form entries with the questions the person asked.
- Settings has a Chat helper tab: on or off, first message, suggested questions and your own answers.
- New Alerts page for the super admin: Telegram, email and a free phone alert (ntfy) in place of SMS. Each has a test button and shows if the last alert failed.
- Passwords and keys are stored encrypted and never sent back to the browser. The phone alert never contains personal details, because ntfy names are not protected by a password.
- The privacy page explains the chat and the alerts.
- Checked: 40 chat and alert checks, plus every earlier test. Telegram and email were tested with stand-in servers; the phone alert was tested for real.
- Live on the test address since 2026-12-29 and checked there.

### Required fields in the forms

- Both forms now have a required "Phone or WhatsApp" field.
- The brief also requires at least one service, a budget and a launch time. "Next" stays on the step until its required fields are filled in.
- Required fields show a star. Company, website, design link and NDA are still optional.
- The privacy page now mentions the phone number.
- Checked on desktop and phone: both forms, sign-in, admin, design page and accessibility.
- Live on the test address since 2026-12-29 and checked there.

### Contact form fix

- Tested both forms on the live test site. Found and fixed a bug in the project brief: the click on "Next" also pressed "Send". Visitors saw errors before typing, and going Back and then Next sent the message by itself.
- Test entries marked "TEST please delete" are in the live admin under Entries and can be removed.
- Live on the test address since 2026-12-29 and checked there.

### New fonts and footer from the updated design

- Headings now use Plus Jakarta Sans and text uses Inter. JetBrains Mono is kept for code.
- Lighter headings with more open spacing, as in the design. The circle that followed the mouse in the home page heading is gone.
- New footer animation: a moving line of website parts (Figma, PHP, WordPress, CMS, SEO, AI, SaaS, Ads, GHL). It pauses under the mouse, follows the chosen colours, and stays still for visitors who prefer less motion. It can be switched off in Settings.
- The large `mahekgiri` name in the footer matches the design's new size.
- Checked: 65 pages and 91 links, 154 page and screen size combinations, accessibility, sign-in, admin and forms. No problems found.
- Compared again with the design, text by text, on six pages (desktop, phone, dark and light). Fixed five small differences: common question headings and code in blog posts, the footer clock line, one contact page link and the related page links.
- Live on the test site since 28 December 2026. Checked there: 65 pages, 91 links, fonts and footer on desktop and phone.

### Design control and form builder

- New Design page: 12 colour combinations that change the whole site in one click, custom colours, saved combinations, 10 fonts, corners, animation and starting mode, with undo.
- Text shades are worked out from the chosen colours, so text stays readable. Combinations that would be hard to read are refused.
- New Forms page: add, remove, reorder and edit fields, and make new forms for any page.
- Form entries: every answer is stored, with search, filters, status and spreadsheet export.
- The server checks each submission against the form as it is saved, so changed or made-up answers are refused.
- Live on the test site since 28 December 2026. Checked there: 65 pages, 91 links, fonts and footer on desktop and phone.

### Services everywhere, live clock and hidden admin

- New "Every service, anywhere" section: all nine services for each country, with live local time and shared hours. It opens on the visitor's own country.
- Country and city pages now list every service.
- The footer clock ticks live, shows whether I am at work, and shows the visitor's own time.
- New `/sitemap/` page for people. Search engines still use `sitemap.xml`.
- The admin can be hidden behind a secret address (`ADMIN_PATH`). Without it, `/admin` looks like any missing page.
- Stronger sign-in: 5 attempts instead of 8, stricter session cookie, and common attack addresses are blocked.
- Later builds update starter content nobody has edited. Edited and deleted items are left alone.
- Published to the test address on 28 December 2026.

### Usernames and one-step publishing

- People can sign in with a username or their email. Both share one attempt limit, and two-step sign-in still applies.
- The build can move an unused super admin to a new email set in Hostinger. Accounts already in use are never changed.
- Saying "push in the both" updates GitHub and Hostinger together, then the live site is checked.

### Hostinger setup

- Test site: `early-gray-heron-71.hostingersite.com`. The current site at `mahekgiri.com` is unchanged.
- The database and pictures are kept in an `mg-data` folder in the hosting home folder, outside the app. Turso is not needed.
- The first build on a new server now fills the empty database and creates the first super admin. Later builds change nothing.

### Hostinger build fix

- The first Hostinger deploy failed: the server's glibc is too old for the Next.js compiler that Turbopack needs.
- The production build now uses Webpack (`next build --webpack`), which works with the fallback compiler.
- Checked the other compiled packages: the database driver needs glibc 2.18 and the image tool needs 2.28.
- Tested a clean copy with the fallback compiler forced on. All tests passed.

### Hostinger preparation

- Added Hostinger's official connector to Claude Code. It still needs the owner to sign in.
- Hostinger replaces the app folder on every deploy, so the database and picture folders can now be set outside it (`DATABASE_URL`, `UPLOADS_DIR`). Tested on the local computer only.

### Design update and two-step sign-in

- Compared every page with the updated design in Chrome.
- Rebuilt the contact form: three steps, a letter that writes itself, and an envelope.
- Rebuilt the blog: search, featured guide, topic filters, six topic pages and the new article page.
- Added 13 guides. The backup guide is word for word from the design. The design only had titles and summaries for the others, so their text was written for this site and needs approval.
- Redesigned the sign-in pages to match the site.
- Two-step sign-in is now required for super admins and admins, with ten backup codes.
- Fixed: squashed pictures on topic pages, lost clicks on the editor toolbar, wrong item highlighted in the article contents, and long cover words cut off.
- Checks passed: 37 admin, 22 sign-in and blog, 12 editor, 154 screen-size views, 65 pages and 91 links.

### 28 December 2026

- Tested the site and admin in Chrome, both automatically and by hand through the Claude extension.
- Fixed bugs found in testing:
  - The menu button was cut off on small phones.
  - Menus stayed open after clicking the current page.
  - Leaving the editor with unsaved changes gave no warning.
  - Links typed without `https://` were silently removed.
  - Clearing a scheduled date did not publish the post.
  - "Start with this" did nothing on pages without a form.
  - LinkedIn and working hours from Settings did not show everywhere.
  - The "Published." message could vanish after the first save.
  - New pages opened slightly scrolled down, which could hide the heading.
  - Bright scrollbars on the dark design, and tight spacing in the admin.
- Stopped loading one font file that English pages do not need.
- Rehearsed going live on the local computer in Chrome, using a fresh copy of the GitHub code and a new empty database. All 37 admin, form and security checks passed, plus 48 pages and 74 links. Not tested: Turso, the hosting itself and lead emails.
- Pushed the first version to GitHub.
- Read the design and chose the black and white version for the whole site.
- Built the public site: home, about, contact, work, services, locations, blog and privacy.
- Imported 14 case studies from the current WordPress site and kept their addresses.
- Wrote 9 service pages, 14 location pages and 2 blog posts.
- Built the admin with four roles, including super admin.
- Added sign-in security, SEO, AEO and GEO features, and country versions.
- Tested 48 pages, all internal links, forms, publishing, roles and sign-in. All passed.
- Fixed during testing: malformed addresses gave a server error, the admin menu overlapped on short screens, and there were small layout gaps.
- Added this file and `functionality.md`, and set up git.
