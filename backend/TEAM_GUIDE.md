# TripMate - Team Guide (2 members)

Members:
- Alizay Ayyub (241090) - Backend, Database, CRUD APIs, Google Maps API
- Eman Amir (241897) - Frontend, UI, Figma, JavaScript

Both members: requirements, testing, documentation, final presentation.

## 1. Task division (Sprint plan from proposal)

| Week | Sprint work | Alizay (Backend) | Eman (Frontend) |
|---|---|---|---|
| 1 | Requirements and planning | Yes | Yes |
| 2 | Figma UI design | Review | Lead |
| 3 | Database design and backend setup | Lead | Review |
| 4 | Login, register, profile | Auth APIs | Login/register pages |
| 5 | Trips, destinations, places | Trip, destination, place APIs | Trip pages |
| 6 | Itinerary, activities, accommodation | Those 3 APIs | Itinerary pages |
| 7 | Expenses, companions, reviews | Those 3 APIs | Expense and review pages |
| 8 | Google Maps | Maps API routes | Map display page |
| 9 | JavaScript and UI improvements | Bug fixes | Lead |
| 10 | Testing and responsive design | Postman testing | Phone view |
| 11 | React/Vue (only if needed) | Optional | Optional |
| 12 | Final testing, report, presentation | Both | Both |

## 2. Jira (step by step)

Menu ke naam Jira ke update ke sath thode different ho sakte hain.

### A. Account banana (dono members apna alag account banayen)
1. https://www.atlassian.com/software/jira par jayen > **Start free**.
2. Apni email se signup karen, password banayen, aur email verify karen.
3. **Site name** poochha jayega, jaise `tripmate-241090` (unique hona chahiye). Yeh aapka workspace link banega.
4. Team type mein **Software development** choose karen.

### B. Project banana (sirf ek member karega, Alizay)
1. Top menu **Projects** > **Create project**.
2. Template: **Scrum** > Next.
3. Name: `TripMate`, Key: `TRIP` > Create.

### C. Members add karna (Eman, instructor)
1. Project ke andar left side par **Project settings** > **People** (ya **Access**).
2. **Add people** par click karen, email likhen, aur role choose karen (**Administrator** ya **Member**).
3. Add karne ke baad woh log email invite accept karen aur Jira mein login karen.
4. Instructor ka email bhi isi tarah add karen.

### D. Epics banana (bade modules)
1. Left side **Backlog** kholen > top par **+ Create**.
2. Type: **Epic** > Summary: Auth, Trips, Destinations, Places, Itinerary, Activities, Accommodation, Expenses, Companions, Reviews, Bookings, Plan Tour, Recommendations, Google Maps, Frontend UI, Testing.

### E. Tasks banana aur assign karna
1. **+ Create** > Type: **Task** > Summary (jaise "Create register API").
2. **Epic** select karen (jis module ka task hai).
3. **Assignee**: Alizay (backend) ya Eman (frontend).
4. Description mein kaam likhen > Create.

### F. Sprint banana
1. Backlog mein **Create sprint** (Sprint 1, Sprint 2 ...).
2. Tasks ko drag karke sprint mein daalen > **Start sprint** > duration 1 week.

### G. Daily kaam update karna
1. Board par card drag karen: **To Do** > **In Progress** > **Done**.
2. Proof ke liye task kholen > **Attach** (paperclip) se screenshot ya zip upload karen, ya comment mein GitHub commit ka link likhen.

### H. Submission link
Board kholen, address bar se link copy karen. Yeh **Jira link** submission mein jayega.

## 3. GitHub: daily push (both members must do this)

### One-time setup (Alizay creates the repo)
1. Alizay goes to https://github.com > **New repository** > name: `tripmate` > Private > Create.
2. Repo page > **Settings > Collaborators > Add people** > add the instructor's GitHub username.
3. Eman also needs to be added: **Settings > Collaborators** > add Eman's GitHub username (she accepts the invite from email).
4. Copy the repo link: `https://github.com/<username>/tripmate`. This is your **GitHub link** for submission.

### Install Git (each member, once)
Download from https://git-scm.com and install with default options.

### Each member, first time only
```
git clone https://github.com/<username>/tripmate.git
cd tripmate
```
Copy the backend files into this folder (everything from the zip except node_modules and .env).

### Every day (both members)
```
git add .
git commit -m "Day 3: added trips API"
git push
```
- First time it asks for login. Use your GitHub username and a **Personal Access Token** as password (GitHub > Settings > Developer settings > Personal access tokens > Generate).
- Write a different commit message every day (what you did that day).
- Do not commit `.env` or `node_modules` (the `.gitignore` file already blocks them).

Tip: Eman should push frontend files in a `frontend/` folder, Alizay pushes backend in the main folder. Pull before you push if the other member pushed: `git pull`.

## 4. Submission checklist

- [ ] Backend zip (`tripmate-backend.zip`) - runs with `npm install` and `npm start`, database connected
- [ ] Jira board link (instructor added)
- [ ] GitHub repo link (instructor added as collaborator, both members have commits on different days)
- [ ] Project Requirement and Design Document (PDF with all diagrams)
- [ ] Both member names and roll numbers on the cover

## 5. Demo login for testing
Register a user using Postman (see README.md section 4), then login.
