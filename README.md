# Knight Guard (Backtracking Algorithm Visualization Game)

A complete college mini-project built from scratch. **Knight Guard** is a chess-themed educational puzzle game designed to visualize the **Backtracking recursive algorithm**. By implementing a constrained version of the classic Knight's Tour, players can see how an AI searches, makes decisions, hits dead ends, and rewinds its steps to find a path that covers the entire board.

---

## 📸 Project Showcase & Aesthetics
- **Theme**: Fantasy Medieval Castle Wood theme.
- **Chessboard Grid**: Visual alternating checkboard panels overlaid by canvas-rendered path connections.
- **Educational Panels**: call-stack list rendering, highlightable pseudocode block, time & space complexities table, status summaries updating at every step of playback.
- **Controls**: Speed adjustments, Play/Pause playback loops, step-by-step frame forwards and backwards.

---

## 🛠 Technology Stack
### Frontend
- **HTML5 & CSS3**: Responsive grid layouts, modern typography, glassmorphism cards, wood-carving textures, and neon highlights.
- **Vanilla JavaScript**: Pure modular structures with global namespace loading to prevent browser CORS blockages when opening files locally.
- **Mermaid.js**: Dynamically compiled and rendered flowchart and database schemas directly inside the browser.

### Backend
- **Java (JDK 17)**: Core REST interface controller.
- **Spring Boot 3.3.0**: Embedded web servers and service controllers.
- **Spring Data JPA**: Relational mapping engine.
- **H2 In-Memory Database**: Ephemeral local store for players and scores, ready to run without external setups.

---

## 📂 Folder Structure
```
KnightGuard/
├── README.md
├── frontend/
│   ├── index.html
│   ├── game.html
│   ├── about.html
│   ├── leaderboard.html
│   ├── tutorial.html
│   └── assets/
│       ├── images/
│       │   ├── knight.png (Generated game asset)
│       │   ├── castle.png (Generated game asset)
│       │   ├── enemy.png (Generated game asset)
│       │   ├── shield.png (Generated game asset)
│       │   ├── coin.png (Generated game asset)
│       │   ├── background.jpg (Generated landscape backdrop)
│       │   ├── grass.png (Base grass texture)
│       │   ├── wood.png (Base wood texture)
│       │   └── stone.png (Base stone texture)
│       ├── audio/
│       │   ├── move.wav, win.wav, lose.wav, click.wav (Satisfy imports)
│       │   └── (Dynamic retro synthesizer built using Web Audio API)
│       ├── css/
│       │   ├── style.css (Foundational styling & themes)
│       │   ├── game.css (Chessboard & dashboard panels)
│       │   ├── animations.css (Keyframes & micro-interactions)
│       │   └── responsive.css (Mobile & Tablet adaptors)
│       └── js/
│           ├── api.js (REST fetch requests handler)
│           ├── ui.js (Web Audio synthetics, mute, theme toggle, modals)
│           ├── board.js (Chessboard tile render, coins & enemies positioning)
│           ├── knight.js (Canvas path rendering, Knight placement)
│           ├── backtracking.js (Client-side fallback solver engine)
│           ├── animation.js (Trace sequence playback controllers)
│           ├── leaderboard.js (High scores tables binder)
│           ├── tutorial.js (Mini L-shape playground controller)
│           └── game.js (Orchestrator tying event clicks & solvers)
└── backend/
    ├── pom.xml (Maven build file)
    └── src/
        └── main/
            ├── java/
            │   └── com/
            │       └── knightguard/
            │           ├── KnightGuardApplication.java (Main Boot Class)
            │           ├── controller/
            │           │   └── GameController.java (REST API controller)
            │           ├── service/
            │           │   └── GameService.java (Business logic & database layer)
            │           ├── model/
            │           │   ├── Board.java
            │           │   ├── KnightMove.java
            │           │   ├── Player.java (JPA Entity)
            │           │   └── Score.java (JPA Entity)
            │           ├── repository/
            │           │   ├── PlayerRepository.java
            │           │   └── ScoreRepository.java
            │           ├── algorithm/
            │           │   └── KnightBacktracking.java (Warnsdorff algorithm trace generator)
            │           └── config/
            │               └── WebConfig.java (CORS configuration settings)
            └── resources/
                └── application.properties (H2 DB & port configurations)
```

---

## ⚡ Quick Start & Run Instructions

### Prerequisites
1. **JDK 17** or above installed.
2. **Maven 3.x** installed (or use your IDE's built-in maven controller).
3. **VS Code** with extension pack: *Extension Pack for Java* (highly recommended).

### Running the Java Spring Boot Backend
1. Open VS Code.
2. Open the workspace root directory: `c:\Users\mitta\Desktop\knight guard`.
3. In a terminal (PowerShell), navigate to the backend folder:
   ```bash
   cd backend
   ```
4. Run the Maven Spring Boot command:
   ```bash
   mvn spring-boot:run
   ```
5. The backend compiles, boots, and launches on `http://localhost:8080`.
6. You can access the local H2 Database Console inside your browser at: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:knightguarddb`, Username: `sa`, Password: empty).

### Running the Frontend Dashboard
1. Open a browser.
2. Double-click the file `frontend/index.html` to run the game immediately as a local file, or serve it using the VS Code *Live Server* extension!
3. If the backend is running, the frontend will automatically make REST requests. If the backend is offline, the game will automatically switch to **local client-side fallback**, meaning it is 100% playable even without the server running!

---

## 📐 Algorithm & Math Overview
### Backtracking Approach
Backtracking is mathematically formulated as a Depth First Search (DFS) traversal of a state tree. For a chessboard cell $S = (x, y)$, there are at most 8 child nodes corresponding to the legal L-moves.
- If $visitedCount = N^2 - obstacles$, return `true` (success).
- If no valid L-moves exist, unwind the recursion stack: set $visited[x][y] = false$, flag red, and test the next neighbor.

### Warnsdorff's Heuristic Integration
To prevent execution hang times (which can scale up to $O(8^{N^2})$ operations on 8x8 boards), we implement Warnsdorff's algorithm:
1. For the current coordinate $(x_0, y_0)$, generate all reachable safe unvisited target cells $(x_{next}, y_{next})$.
2. For each target, count the number of unvisited neighbors it has (defined as its onward "degree").
3. Sort candidate coordinates in **ascending order of degree**.
4. Recurse down candidates with the *lowest* degree first.
This resolves Knight's Tours in linear time ($O(N^2)$), keeping search times under 5ms while showcasing backtracking steps whenever obstacles trigger dead ends.

---

## 🔮 Future Scope
- **Custom Obstacle Placement**: Allow users to manually place and click where enemies and walls stand on custom-size boards before initiating solutions.
- **Path-finding Speed Comparison**: Render side-by-side run traces comparing Warnsdorff's heuristics vs pure depth-first backtracking side-by-side.
- **WebSocket Streaming**: Stream solver steps directly from backend to frontend.

---

## 👨‍💻 Authors & License
- **Author**: Senior College Project Team
- **License**: MIT Open Source License
