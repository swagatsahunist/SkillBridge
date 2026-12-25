SkillBridge

Learn One. Teach One. Grow Together.

SkillBridge is a student-to-student skill exchange app built with the MERN stack (MongoDB, Express.js, React, and Node.js). Students can list the skills they know, list what they want to learn, find classmates with matching interests, and swap learning requests.

Why I built this

Students often want to learn practical skills but do not know which classmates can help. At the same time, they usually have skills others want to learn. SkillBridge puts everything in one place so students can teach each other instead of relying only on paid courses.

- Create a profile and list skills you can teach
- Add skills you want to learn
- Find students with complementary skills
- Send and manage skill exchange requests

 Features

Demo user switcher
The navbar lets you switch between student profiles and saves your choice in `localStorage` so it persists across refreshes. Note: This is only for demo and testing. There is no password login, JWT authentication, or access control, so do not use it for real accounts or private data.

Dashboard
Shows database totals (students and requests), recent signups, popular skills, and match suggestions.

Explore students
Browse other student profiles with search (by name or skill) and filters for department and teaching skills. Click any profile for full details.

Smart matches
Compares what you want to learn against what others can teach (and vice versa), then sorts everyone by a compatibility score.

My profile
Create or edit your name, email, department, bio, teaching skills, and learning interests.

Exchange requests
Send requests to other students, view sent and received requests, and update their status. The backend blocks invalid actions like messaging yourself or sending duplicate pending requests.

Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Config | dotenv |
| Tools | VS Code, Code0 extension, Git |

Project structure:

skillbridge/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── api.js
│   │   ├── components.jsx
│   │   ├── pages.jsx
│   │   └── matching.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env.example
├── README.md
└── .gitignore


Database schema

Student
| Field | Description |
| --- | --- |
| `name` | Required string |
| `email` | Required, unique string |
| `department` | Student's department |
| `bio` | Short description |
| `skillsToTeach` | Array of skills the student can teach |
| `skillsToLearn` | Array of skills the student wants to learn |
| `createdAt`, `updatedAt` | Managed automatically by Mongoose timestamps |

Skills are stored as trimmed lists. Matching ignores capitalization and extra spaces.

ExchangeRequest
| Field | Description |
| --- | --- |
| `sender` | Reference to the student sending the request |
| `receiver` | Reference to the student receiving it |
| `skillOffered` | Skill the sender offers to teach |
| `skillRequested` | Skill the sender wants to learn |
| `message` | Optional note |
| `status` | `Pending`, `Accepted`, `Rejected`, or `Completed` |
| `createdAt`, `updatedAt` | Managed automatically by Mongoose timestamps |

API reference

All routes use the `/api` prefix.

Health
| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check server and database connection |

Students
| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/students` | List students (supports `search`, `department`, and `skill` queries) |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Create a student profile |
| PUT | `/api/students/:id` | Update a student profile |
| DELETE | `/api/students/:id` | Delete a student and their requests |

Example queries:
```text
GET /api/students?search=rahul
GET /api/students?department=Computer Science
GET /api/students?skill=Python
```

Exchange requests
| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/requests` | List all requests |
| GET | `/api/requests/sent/:studentId` | List requests sent by a student |
| GET | `/api/requests/received/:studentId` | List requests received by a student |
| POST | `/api/requests` | Create a request |
| PATCH | `/api/requests/:id/status` | Update request status |
| DELETE | `/api/requests/:id` | Delete a request |

Status flow:
```text
Pending -> Accepted -> Completed
   \
    -> Rejected
```

Dashboard
| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/dashboard/stats` | Get totals, recent students, and popular skills |

Setup instructions

Requirements
- Node.js 18 or later (includes npm)
- MongoDB Atlas account and cluster
- VS Code or another editor

1. Install dependencies

Open the `skillbridge` folder in VS Code, then install packages in two separate terminals:

```powershell
# Terminal 1 (Backend)
cd backend
npm install
```

```powershell
# Terminal 2 (Frontend)
cd frontend
npm install
```

2. Configure MongoDB

1. Sign in to MongoDB Atlas and open your cluster.
2. Under **Database Access**, create a database user with a username and password.
3. Under **Network Access**, add your IP address (use **Add Current IP Address** for local dev).
4. Copy the connection string from your cluster's connect options.
5. Create a `.env` file inside `backend/` using the format below (URL-encode special characters in your password, and do not keep angle brackets):

```env
MONGO_URI=mongodb+srv://<database-user>:<encoded-password>@<cluster-address>/skillbridge?retryWrites=true&w=majority
PORT=5000
CLIENT_URL=http://localhost:5173
```

Never commit `backend/.env` to GitHub. Keep it listed in `.gitignore` and use `.env.example` as a blank template.

3. Seed sample data (optional)

From the `backend` folder, run:

```powershell
npm run seed
```

The script is safe to run multiple times without duplicating sample records. If you hit a connection or auth error, double-check your `MONGO_URI`, credentials, and Atlas Network Access list.

4. Run the app

Keep both terminals running:

```powershell
# Terminal 1 (Backend - port 5000)
cd backend
npm run dev
```

```powershell
# Terminal 2 (Frontend - port 5173)
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. If a script is missing, check the `scripts` section in the respective `package.json`.



How Smart Matches work

Matching runs in `frontend/src/matching.js` using simple rules rather than AI or external APIs. For every pair of students, it checks both ways:

1. Your `skillsToLearn` vs. their `skillsToTeach`
2. Your `skillsToTeach` vs. their `skillsToLearn`

Skills are trimmed, empty values are dropped, and duplicates or case differences are ignored.

$$\text{Compatibility Score} = \frac{\text{Matched learning requirements}}{\text{Total learning requirements of both students}} \times 100$$

This gives a rule-based percentage, not a guarantee of a successful swap. You are excluded from your own matches, results sort from highest score to lowest, and pairs with no matching or listed requirements score `0`.

Current limitations

- The user switcher is for demos only, not secure authentication.
- No real-time chat or notifications (email or push).
- Skill matching uses exact names after normalization and does not catch related terms.
- Compatibility scores measure overlapping skill tags, not exchange completion odds.


Code0 review notes

Smart matching (`frontend/src/matching.js)

Checked duplicate handling, empty arrays, case sensitivity, and score math. Code0 recommended normalizing names, removing duplicates, and guarding against empty lists. The existing logic already covered these, so it was kept as is.

*Backend API (`backend/server.js)

Reviewed profile validation, self-request checks, duplicate pending requests, and error handling. Code0 suggested validating required fields, blocking self/duplicate requests, and guarding status transitions. Existing logic was verified and retained.

React pages (`frontend/src/pages.jsx`)

Reviewed readability, state management, and UI consistency across the Dashboard, Explore, Smart Matches, Profile, and Requests pages. Code0 suggested reusing shared components and keeping action feedback clear. Existing structure was kept.

Code Structure Improvement using Code0:

Prompt: Check for any flaws or errors in code structure and suggest me wherever improvement is required.

Code0 response:
Bottom line
The code is clean, consistent, and well-structured for a demo/MVP — validation, error handling, normalization, and status guards are all handled thoughtfully. The real issues are architectural: no auth/authorization, no pagination, no timeouts, duplicated schemas, dead proxy config, and no tests. None of these are blocking for a local demo, but all should be addressed before treating this as production-ready.


README_SkillBridge.md structure optimization using Code0:
prompt: Check my README_SkillBridge.md file and let me know if it can be more optimised and structured in a better way.

Response:
Your README is already functional and informative. The main opportunities are:
- **Standardizing formatting** (code-fence language identifiers, consistent tables)
- **Structuring for scannability** (grouped features, checklist before setup, clear limitation/roadmap separation)
- **Adding a quick-prerequisites checklist** so readers know what's needed before they start

None of these are critical — the project works as-is — but any of the above would make it more professional and easier for new contributors (or your future self) to pick up.

Future improvements

- Add real authentication (registration, login, role-based access).
- Add real-time messaging between matched students.
- Add email or push notifications for requests.
- Upgrade matching to recognize related skills, not just exact matches.
- Write automated tests for API routes and matching logic.
