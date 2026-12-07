# 🚀 SaathPadho

### Seekho. Likho. Code Karo. Saath Mein.

**SaathPadho** is an all-in-one collaborative learning and productivity platform designed for students and friends. It brings virtual study rooms, collaborative note-taking, real-time whiteboards, group task management, and a shared coding environment into one unified workspace.

Instead of switching between multiple applications, students can study, discuss, brainstorm, practice programming, and track their progress together.

> One space. Many minds. Endless possibilities.

---

## 🌟 Why SaathPadho?

Students often use different platforms for studying, coding, discussions, sharing notes, and managing tasks.

This creates distractions and makes collaboration difficult.

SaathPadho aims to solve this problem by providing a unified digital environment where students can learn and build things together in real time.

Whether you're preparing for exams, solving DSA problems, building projects, or studying with friends, SaathPadho brings everything under one roof.

---

## ✨ Key Features

### 📚 1. Collaborative Study Rooms
- Create and join virtual study rooms.
- Invite friends and collaborate in dedicated spaces.
- Manage room members and permissions.
- See who's currently online.
- Maintain a shared learning environment.

### 📝 2. Real-Time Collaborative Notes
- Multiple users can edit the same notes.
- Changes synchronize in real time.
- Share and organize study materials.
- Maintain persistent notes for each study room.

### 🎨 3. Collaborative Whiteboard
- Shared digital whiteboard for brainstorming.
- Draw diagrams and explain concepts.
- Visualize ideas together.
- Collaborate on problem-solving activities.

### 💻 4. Collaborative IDE — Code Together

A shared coding environment that allows multiple students to practice programming simultaneously.

**Features:**
- Shared code editor for all study room members.
- Real-time code synchronization.
- Live cursors and collaborative editing.
- Support for multiple programming languages.
- Execute code directly inside the platform.
- View compilation errors and program output.
- Shared execution results for room members.
- Save and revisit code.

**Supported Languages (Planned):**
- C
- C++
- Java
- Python
- JavaScript

### 🧪 5. Test Case Validation
- Run programs against predefined test cases.
- Create custom input and expected output.
- Validate program output automatically.
- Display passed and failed test cases.
- Support hidden test cases for coding challenges.
- Track execution status and errors.

### 📋 6. Group Task Management
- Create and assign tasks.
- Track pending and completed tasks.
- Manage group goals and deadlines.
- Monitor team productivity.

### ⏱️ 7. Shared Pomodoro Timer
- Start synchronized study sessions.
- Follow focus and break intervals.
- Encourage consistent study habits.
- Track study session duration.

### 💬 8. Room-Based Discussions
- Discuss concepts with friends.
- Ask questions and resolve doubts.
- Share ideas and learning resources.
- Communicate within study rooms.

### 📊 9. Productivity Tracking
- Track individual study activity.
- Monitor task completion.
- View study session history.
- Analyze group productivity.

---

## 🏗️ System Architecture

SaathPadho follows a client-server architecture with a dedicated real-time communication and code execution layer.

```mermaid
flowchart TB
    A[React.js Frontend]

    A --> B[Node.js + Express Backend]

    B --> C[Authentication & Room Management]
    B --> D[Study Platform Modules]
    B --> E[Collaborative IDE]
    B --> F[Execution & Validation Service]

    D --> G[Socket.IO]
    E --> H[Yjs + WebSocket]

    F --> I[Judge0 / Sandboxed Execution]

    B --> J[(PostgreSQL)]
    B --> K[(Redis)]

    G --> L[Real-Time Updates]
    H --> L
    I --> M[Test Case Results]
```

### Architecture Components

| Component | Responsibility |
|---|---|
| React.js | User interface and frontend |
| Node.js | Backend runtime |
| Express.js | REST API and business logic |
| Socket.IO | Real-time room communication |
| Monaco Editor | VS Code-like coding interface |
| Yjs | Collaborative code synchronization |
| PostgreSQL | Persistent application data |
| Redis | Caching and real-time coordination |
| Judge0 | Code compilation and execution |
| Sandboxed Runner | Isolated program execution |

---

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Monaco Editor

### Backend
- Node.js
- Express.js
- REST APIs

### Real-Time Communication
- Socket.IO
- WebSockets
- Yjs
- y-websocket

### Database & Caching
- PostgreSQL
- Redis

### Code Execution
- Judge0 API / Piston
- Isolated execution environments

### Development Tools
- Git
- GitHub
- VS Code
- Postman

---

## 🔄 How Collaborative Coding Works

1. A user creates or joins a study room.
2. Members open the Collaborative IDE.
3. The shared code editor becomes available to all authorized members.
4. Changes made by any member synchronize using Yjs.
5. Any authorized member can execute the shared code.
6. The backend sends the code to an isolated execution service.
7. The program executes and returns its output.
8. Test cases are evaluated against expected results.
9. Execution results are shared with all room members.

---

## 🗂️ Proposed Project Structure

```text
SaathPadho/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── modules/
│       │   ├── study-room/
│       │   ├── notes/
│       │   ├── whiteboard/
│       │   ├── collaborative-ide/
│       │   ├── task-manager/
│       │   ├── pomodoro/
│       │   └── analytics/
│       ├── hooks/
│       ├── services/
│       ├── context/
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   │   ├── collaboration/
│   │   ├── code-execution/
│   │   └── test-validation/
│   ├── sockets/
│   ├── utils/
│   └── server.js
│
├── database/
│   └── schema.sql
│
├── docs/
│   └── architecture.md
│
├── .env.example
├── .gitignore
└── README.md
```

*This is the proposed structure; it can evolve as the implementation grows.*

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Redis (if using Redis locally)
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd SaathPadho
```

### 2. Setup Frontend

```bash
cd client
npm install
npm run dev
```

### 3. Setup Backend

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the server directory.

```env
PORT=5000

DATABASE_URL=your_postgresql_connection_string

REDIS_URL=your_redis_connection_string

JWT_SECRET=your_secret_key

JUDGE0_API_URL=your_judge0_api_url
JUDGE0_API_KEY=your_judge0_api_key
```

Configure the credentials and services according to your deployment.

### 5. Start the Backend

```bash
npm run dev
```

The frontend and backend can now run locally, once their respective configurations and application code are in place.

---

## 🔐 Security Considerations

Security is especially important because SaathPadho allows users to execute custom programs.

- Never execute user-submitted code directly on the application server.
- Use isolated sandbox environments for code execution.
- Apply CPU, memory, execution-time, and output-size limits.
- Restrict network and filesystem access.
- Validate room membership and user permissions on the backend.
- Protect APIs using authentication and authorization.
- Keep API keys and credentials in environment variables.

---

## 🗺️ Development Roadmap

- [ ] User authentication and authorization
- [ ] Study room creation and management
- [ ] Room invitations and member management
- [ ] Real-time collaborative notes
- [ ] Collaborative whiteboard
- [ ] Group task management
- [ ] Shared Pomodoro timer
- [ ] Room-based chat and discussions
- [ ] Monaco Editor integration
- [ ] Multi-language code execution
- [ ] Real-time collaborative coding using Yjs
- [ ] Live cursors and user presence
- [ ] Automated test case validation
- [ ] Custom and hidden test cases
- [ ] Shared execution results
- [ ] Study analytics and progress tracking
- [ ] Testing, optimization and deployment

---

## 🎯 Vision

Our vision is to make learning more interactive, engaging, and collaborative.

We believe studying doesn't have to be a solo activity. Friends should be able to learn concepts, solve problems, write code, and build projects together in one shared digital space.

**SaathPadho — Because learning is better together.**

---

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome!

If you have ideas for improving SaathPadho, feel free to open an issue or submit a pull request.

1. Fork the repository.
2. Create a new feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

---

## 📜 License

This project is currently under development. A license can be added before public distribution.

---

**Made with ❤️ for students, by students.**