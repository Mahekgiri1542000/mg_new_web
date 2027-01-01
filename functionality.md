# Functionality

Everything the website and its admin can do. Update this file whenever a feature is added, changed or removed.

## Public website

| Feature | What it does |
|---|---|
| Home hero | Rolling words and pieces visitors can drag and throw |
| Menu | Large Services panel (three columns with a live preview) and Work panel (case study and website pictures). Works with mouse, keyboard and touch. On phones they open as lists |
| Light and dark mode | Remembers each visitor's choice |
| Services | Moving service cards with example screens, a service finder, and a page for each service |
| AI solutions | Agent demo that waits for approval, with a live 3D robot that follows the mouse, thinks, celebrates and waves (also on the home page), job picker and example flows |
| Shopify | Demo store where visitors switch parts on and off |
| 3D block story | Home page opening: one set of blocks becomes a mountain, a robot, an automation, a shop, a dashboard and the logo while the visitor scrolls. Buttons jump between the parts. Text, links, shapes and order are edited under Pages, Home |
| Dashboard start page | What needs attention, messages waiting for an answer with a 30-day chart, page counts with add buttons, recent edits, pages that could rank better |
| Find anything | Ctrl K, or the box in the menu. Opens any page, post, service, place, work item or admin screen. Authors only find their own posts |
| Form entries screen | List and message side by side. Status, reply by email, delete, search, filter by form, export |
| Email to the team | A branded email for each form or chat message, with every answer and buttons to reply, open WhatsApp or call. Needs Email connected under Alerts |
| Email to the visitor | A branded thank-you with the next steps. Words and on/off are under Settings, Email to visitors. A preview of both is under Alerts |
| Mountain climb | A look for the Steps section with four steps: a ball climbs past flags while the visitor scrolls and becomes the sun. Used on Home and Contact, with its own pictures on each |
| Moving cards | A look for service cards, cards, rows and columns. Each card plays one of 20 small examples, chosen in the admin, with editable words |
| Tool board | Visitors pick a job and see which tools do it in three steps, and can swap the AI model. Jobs are edited in the admin |
| Website slides | A look for picked websites: one is open, the next opens by itself, with arrows and pause |
| Robot job machine | On AI solutions: hand a job to the robot and it prints what we would build |
| AI scale | A look for the two lists: visitors press the lines that are true and a scale shows if AI fits |
| Gates | A look for four points: a ball rolls through and each gate opens |
| AI shopping chat | A look for four ticks on Shopify: a product answer fills in step by step |
| Moving logo | The logo builds itself when a page opens, moves every 6 seconds and jumps when pointed at. It stays still for visitors who prefer less motion |
| Step builds | Each step of "How a project runs" has a small build that grows |
| 3D scenes | Home, Shopify and about stories that change while scrolling. A still picture is shown to visitors who prefer less motion. Devices without a graphics card get still pictures, so the page stays fast |
| Work | 3D wall, industry filter, globe with clients, a case study for each site, and longer case studies (GUJ Patolas online store, GoHighLevel automation) |
| Project pages | For each website: 3D screen, problem, client details, needs that light up the parts answering them, site map, similar websites, next project |
| Service examples | Beside the heading of five services: ad cost calculator, search and AI answer, who sees what, first version planner, page editor. Choose it in the service form |
| Fit scale | Visitors press the lines that are true for them and a scale gives advice. The advice texts can be edited |
| Case study demos | Picture to zoom into, staff roles to try, counter sale to try. Each is a section in the page builder |
| Questions as a chat | Pick a question and the answer comes back in a chat. On phones they open as a list |
| Follow-up simulator | On the GoHighLevel case study: visitors play a lead and see what the automation does |
| Locations | Country, city and local service pages, each listing every service |
| Every service, anywhere | Pick a country to see all services, local time and shared hours |
| Required form fields | Name, email, phone or WhatsApp, type of work and message. The brief also needs a budget and launch time. Marked with a star. Can be changed in the admin under Forms |
| Chat helper | Answers visitors day and night from the text on the site. Takes a message when it does not know the answer |
| Footer clock | Live time in Rajkot |
| Footer animation | A moving line of website parts in the chosen colours. Pauses under the mouse, stays still for visitors who prefer less motion, and can be switched off in Settings |
| Site animations | Sections rise while scrolling, buttons press in and spring back with colour spreading from the touch, cards tilt under the mouse, small vibration on phones that support it. Switch off in Design, Animation. Always off for visitors who prefer less motion |
| Sitemap page | Every published page in one list, updated automatically |
| Blog | Search, featured guide, topic filters and a "show more" button |
| Blog topics | A page for each topic with a reading order and quick answers |
| Blog guides | Cover, reading bar, contents list, steps, checklists, code to copy, notes, share buttons and related guides |
| Time zones | Live chart of shared working hours, using the hours in Settings |
| Contact form | Three-step brief on the contact page, with a letter that writes itself. More forms can be made in the admin |

## Admin (`/admin/`)

| Feature | What it does |
|---|---|
| Dashboard | New messages, live pages, blog posts and drafts, a 30-day message chart, shortcuts, latest messages, recent edits and pages that could rank better |
| Pages | Build pages from 48 ready sections: add, move, copy, hide, remove |
| Blog | Write, preview, publish, unpublish and schedule posts. The editor has tables, checklists, notes and code |
| Blog topics | Add topics, choose their picture, and set the reading order |
| Services, locations, work | Add, edit and reorder |
| History | Keeps the last 25 versions of each item |
| Unsaved changes | Asks before you leave the editor without saving |
| Links | Completes addresses typed without `https://`, and email addresses |
| Design | Change the colours of the whole site in one click, pick your own colours, save combinations, choose fonts, corners, animation and the starting mode. Undo goes back up to 20 changes. Also raised or flat cards and buttons, and soft or strong section colors |
| Forms | Add, remove, reorder and edit fields, set required answers, and make new forms to place on any page |
| Form entries | Every submission is stored with all its answers. Search, filter by form, set a status, reply, delete, and export to a spreadsheet |
| Menus | Edit the main menu, the Services and Work panels with their pictures and text, and both footer lists |
| Media | Upload pictures, which are resized and converted to WebP. Authors can describe only their own pictures |
| Redirects | Send old addresses to new ones. Added automatically when a published address changes |
| Alerts | Tells you about new messages by Telegram, email or a free phone alert. Super admin only |
| Settings | Business details, footer, search and AI access |
| Chat helper settings | In Settings: switch it on or off, change the first message and suggested questions, and add your own answers |
| People | Add people with an email and an optional username, change roles, reset sign-in and turn off access |
| Activity | Record of sign-ins and changes, kept for 12 months |
| My account | Username, password, two-step sign-in, backup codes and signed-in devices |

## Roles

| Can do | Super admin | Admin | Editor | Author |
|---|:-:|:-:|:-:|:-:|
| Write blog drafts | Yes | Yes | Yes | Own only |
| Upload pictures | Yes | Yes | Yes | Yes |
| Edit and publish all content | Yes | Yes | Yes | No |
| Menus, leads, redirects, settings | Yes | Yes | No | No |
| People and activity | Yes | No | No | No |

## SEO, AEO and GEO

- Search title, description, share picture and canonical address for every page
- Automatic share pictures
- Bing and other IndexNow search engines are told when a page is published or changed
- One address for the whole site: `www` forwards to the main address
- Structured data for the person, business, services, articles, questions and breadcrumbs
- Separate service pages for AI agents, n8n, AI chatbots, AEO and GEO, each with direct answers and its own search title
- "Work" and "Services" in the top menu are links; hovering, or the small arrow, opens their panel
- Website pictures come in two sizes, and each device loads the one it needs
- The About page says who the founder is in its search title, first answer and structured data
- Country versions (hreflang) for the US, UK, India, Canada, Australia and UAE
- Direct answers at the top of service, location and blog pages
- Related guides and related services on every service page, related projects on every project page, chosen automatically
- Icons for browsers, phones and search results, and a logo for Google's business data
- `sitemap.xml`, `robots.txt`, `feed.xml`, `llms.txt` and `llms-full.txt`
- Switches for AI search tools and AI training
- A checklist beside every page while editing

## Security

- Passwords stored as scrypt hashes, 12 characters or more
- Two-step sign-in, required for super admins and admins, optional for editors and authors
- Each code is accepted once. Ten backup codes cover a lost phone
- Secret sign-in address: `/admin` shows "not found" until it has been opened
- Lockout after 5 wrong passwords in 15 minutes
- Common attack addresses are blocked, and `security.txt` says how to report a problem
- Sessions end after 12 hours without use or 7 days in total
- Permissions checked on the server for every action
- Security headers, with a stricter script policy in the admin
- Text and links cleaned when saved, and pictures re-encoded on upload
- Forms and chat: hidden spam trap, an hourly limit, and a one-time check the browser solves by itself. Visitors see nothing, and no outside service is used
- Adverts and repeated messages are saved with the status "spam" and send no alert
- What visitors write is encrypted in the database (AES-256). It can only be read in the admin. The key is `AUTH_SECRET`, which must be kept safe and never changed
- Alerts by email, Telegram or phone about a sign-in from a new browser, password guessing, and changes to passwords, two-step sign-in, people or alerts
- Making new backup codes or moving two-step sign-in needs the password and a code
- A copied sign-in cookie stops working in another kind of browser
- Requests that are too large or too frequent are turned away

## Not included yet

- "Forgot password" by email. A super admin resets it, or run `npm run admin`
- Analytics
- Pages in other languages
