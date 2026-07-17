(function() {
    // Game States
    let sessionId = null;
    let boardSize = 8; // Default
    let startX = 0;
    let startY = 0;
    
    let currentX = null;
    let currentY = null;
    let visited = [];
    let enemies = [];
    let coins = [];
    let initialCoinsCount = 0;
    
    let score = 0;
    let movesCount = 0;
    let timeSpent = 0;
    let timerInterval = null;
    
    let isGameOver = false;
    let solvedByAlgorithm = false;
    let localGame = false; // Flag if backend is unreachable

    // Visual elements mapping
    let boardInstance = null;
    let knightInstance = null;
    let animInstance = null;

    // Pseudocode mapping index
    // 0: function solveKnightTour(x, y, visitedCount):
    // 1:   if visitedCount == targetCount: return true
    // 2:   for each L-move in 8 possible moves:
    // 3:     nx = x + dx, ny = y + dy
    // 4:     if isValid(nx, ny):
    // 5:       visited[nx][ny] = true
    // 6:       if solveKnightTour(nx, ny, visitedCount+1): return true
    // 7:       visited[nx][ny] = false // Backtrack
    // 8:   return false
    const CODE_LINES = {
        "START": 0,
        "SUCCESS": 1,
        "VISIT": 5,
        "RECURSE": 6,
        "BACKTRACK": 7,
        "FAIL": 8
    };

    function highlightCodeLine(action) {
        const lineIdx = CODE_LINES[action];
        const lines = document.querySelectorAll(".code-line");
        lines.forEach((l, idx) => {
            if (idx === lineIdx) {
                l.classList.add("active");
            } else {
                l.classList.remove("active");
            }
        });
    }

    // Initialize Game on Load
    function init() {
        // Read URL params
        const urlParams = new URLSearchParams(window.location.search);
        const sizeParam = urlParams.get("size");
        if (sizeParam) {
            if (sizeParam === "custom") {
                const customVal = parseInt(urlParams.get("customSize")) || 5;
                boardSize = Math.max(4, Math.min(10, customVal));
            } else {
                boardSize = parseInt(sizeParam) || 8;
            }
        }

        // Setup theme/audio
        window.KnightGuardUI.init();
        
        // Setup modules
        boardInstance = window.KnightGuardBoard;
        knightInstance = window.KnightGuardKnight;
        animInstance = window.KnightGuardAnimation;

        boardInstance.init("chessboard");
        knightInstance.init("path-canvas");
        animInstance.init(boardInstance, knightInstance);

        // Bind control buttons
        document.getElementById("btn-backtrack").addEventListener("click", runBacktrackingSolver);
        document.getElementById("btn-hint").addEventListener("click", getKnightHint);
        document.getElementById("btn-undo").addEventListener("click", undoManualMove);
        document.getElementById("btn-restart").addEventListener("click", restartGame);
        
        // Speed slider
        const speedSlider = document.getElementById("speed-slider");
        if (speedSlider) {
            speedSlider.addEventListener("input", (e) => {
                // Convert value (1-10) to delay (1000ms - 50ms)
                const val = parseInt(e.target.value);
                const delay = Math.max(50, 1050 - (val * 100));
                animInstance.setSpeed(delay);
            });
        }

        // Play/Pause / Step controls
        const btnPlay = document.getElementById("btn-play");
        if (btnPlay) {
            btnPlay.addEventListener("click", () => {
                window.KnightGuardUI.playClick();
                if (animInstance.isPlaying) {
                    animInstance.pause();
                    btnPlay.innerHTML = "▶ Play";
                } else {
                    animInstance.play();
                    btnPlay.innerHTML = "⏸ Pause";
                }
            });
        }

        const btnStepFwd = document.getElementById("btn-step-fwd");
        if (btnStepFwd) {
            btnStepFwd.addEventListener("click", () => {
                window.KnightGuardUI.playClick();
                animInstance.pause();
                if (btnPlay) btnPlay.innerHTML = "▶ Play";
                animInstance.stepForward();
            });
        }

        const btnStepBwd = document.getElementById("btn-step-bwd");
        if (btnStepBwd) {
            btnStepBwd.addEventListener("click", () => {
                window.KnightGuardUI.playClick();
                animInstance.pause();
                if (btnPlay) btnPlay.innerHTML = "▶ Play";
                animInstance.stepBackward();
            });
        }

        // Setup mod overlay buttons
        document.querySelectorAll(".btn-close-overlay").forEach(b => {
            b.addEventListener("click", (e) => {
                window.KnightGuardUI.playClick();
                const id = e.target.closest(".overlay-screen").id;
                window.KnightGuardUI.hideOverlay(id);
            });
        });

        document.querySelectorAll(".btn-submit-score").forEach(b => {
            b.addEventListener("click", submitScoreAndLog);
        });

        // Start session
        setupSession();
    }

    async function setupSession() {
        isGameOver = false;
        solvedByAlgorithm = false;
        score = 0;
        movesCount = 0;
        timeSpent = 0;
        currentX = null;
        currentY = null;
        
        clearInterval(timerInterval);
        animInstance.stop();
        boardInstance.render(boardSize, onTileSelected);
        knightInstance.clearPath();
        
        updateStats();

        // 1. Fetch start from backend API
        let response = null;
        if (window.KnightGuardAPI) {
            // Pick a random starting coordinate
            startX = Math.floor(Math.random() * boardSize);
            startY = Math.floor(Math.random() * boardSize);
            response = await window.KnightGuardAPI.start(boardSize, startX, startY);
        }

        if (response && response.sessionId) {
            // Server setup succeeded
            sessionId = response.sessionId;
            localGame = false;
            
            // Map details from server response
            enemies = response.board.enemies.map(e => ({ x: e.x, y: e.y }));
            coins = response.board.coins.map(c => ({ x: c.x, y: c.y }));
            initialCoinsCount = coins.length;

            currentX = response.currentX;
            currentY = response.currentY;

            visited = Array.from({ length: boardSize }, () => Array(boardSize).fill(false));
            visited[currentX][currentY] = true;
        } else {
            // Server offline: fallback to client session generation
            localGame = true;
            generateClientSession();
        }

        // Render board attachments
        boardInstance.placeEnemies(enemies);
        boardInstance.placeCoins(coins);
        
        // Start position
        boardInstance.setTileState(currentX, currentY, "visited", true);
        knightInstance.place(boardInstance, currentX, currentY);
        
        // Highlight possible moves on start
        boardInstance.highlightValidMoves(currentX, currentY, visited, enemies);

        // Start Timer
        timerInterval = setInterval(() => {
            if (!isGameOver && !animInstance.isPlaying) {
                timeSpent++;
                updateStats();
            }
        }, 1000);
    }

    function generateClientSession() {
        sessionId = "local_" + Date.now();
        startX = Math.floor(Math.random() * boardSize);
        startY = Math.floor(Math.random() * boardSize);
        currentX = startX;
        currentY = startY;

        visited = Array.from({ length: boardSize }, () => Array(boardSize).fill(false));
        visited[startX][startY] = true;

        // Generate static obstacles (enemies) and coins
        enemies = [];
        coins = [];
        const reserved = new Set([`${startX},${startY}`]);

        const obsCount = Math.max(1, Math.floor(boardSize / 2));
        const coinCount = Math.max(1, Math.floor(boardSize / 2));

        while (enemies.length < obsCount) {
            const rx = Math.floor(Math.random() * boardSize);
            const ry = Math.floor(Math.random() * boardSize);
            const key = `${rx},${ry}`;
            if (!reserved.has(key)) {
                enemies.push({ x: rx, y: ry });
                reserved.add(key);
            }
        }

        while (coins.length < coinCount) {
            const rx = Math.floor(Math.random() * boardSize);
            const ry = Math.floor(Math.random() * boardSize);
            const key = `${rx},${ry}`;
            if (!reserved.has(key)) {
                coins.push({ x: rx, y: ry });
                reserved.add(key);
            }
        }
        initialCoinsCount = coins.length;
    }

    // Grid interaction handler
    async function onTileSelected(r, c) {
        if (isGameOver || animInstance.isPlaying) return;

        // Verify click belongs to highlighted set (L-shape check)
        const dx = Math.abs(r - currentX);
        const dy = Math.abs(c - currentY);
        const isLShape = (dx === 2 && dy === 1) || (dx === 1 && dy === 2);
        
        if (!isLShape || visited[r][c] || enemies.some(e => e.x === r && e.y === c)) {
            return; // Invalid move
        }

        if (!localGame && window.KnightGuardAPI) {
            // Run server verification
            const res = await window.KnightGuardAPI.move(sessionId, r, c);
            if (res && res.success) {
                const s = res.session;
                score = s.score;
                movesCount = s.moves;
                currentX = s.currentX;
                currentY = s.currentY;
                
                // Update local coins status
                coins = s.board.coins.map(co => ({ x: co.x, y: co.y }));
                
                // Sync visited matrix
                visited = s.visited;
                
                // Redraw Knight movement
                knightInstance.place(boardInstance, currentX, currentY);
                boardInstance.setTileState(currentX, currentY, "visited", true);
                
                // Draw path canvas
                const pathObj = s.path.map(p => ({ x: p.x, y: p.y }));
                knightInstance.drawPath(pathObj, boardSize);

                window.KnightGuardUI.playMove();

                if (s.gameOver) {
                    endGame(s.victory);
                } else {
                    boardInstance.highlightValidMoves(currentX, currentY, visited, enemies);
                }
            } else {
                console.error("Server denied move: " + (res.message || "Unknown error"));
            }
        } else {
            // Local client-side processing
            executeLocalMove(r, c);
        }
        updateStats();
    }

    function executeLocalMove(r, c) {
        visited[r][c] = true;
        currentX = r;
        currentY = c;
        movesCount++;
        score += 10; // 10 pts per valid move

        // Check Coin Collection
        const coinIdx = coins.findIndex(co => co.x === r && co.y === c);
        if (coinIdx !== -1) {
            coins.splice(coinIdx, 1);
            score += 100; // 100 points coin bonus
        }

        // Draw path
        const currentPath = reconstructPathFromVisited();
        knightInstance.place(boardInstance, r, c);
        boardInstance.setTileState(r, c, "visited", true);
        knightInstance.drawPath(currentPath, boardSize);

        window.KnightGuardUI.playMove();

        // Check Victory
        let visitedTotal = 0;
        for (let i = 0; i < boardSize; i++) {
            for (let j = 0; j < boardSize; j++) {
                if (visited[i][j]) visitedTotal++;
            }
        }

        const targetCount = (boardSize * boardSize) - enemies.length;
        if (visitedTotal === targetCount) {
            score += 1000; // completion bonus
            endGame(true);
        } else {
            // Check if stuck
            if (!hasLocalMovesAvailable()) {
                endGame(false);
            } else {
                boardInstance.highlightValidMoves(currentX, currentY, visited, enemies);
            }
        }
    }

    function reconstructPathFromVisited() {
        // In local mode, since we keep drawing lines, we can track path logs manually.
        // For simplicity, we can just append nodes to a running list.
        // Let's store a running path list:
        if (!window.localPathLog) {
            window.localPathLog = [{ x: startX, y: startY }];
        }
        window.localPathLog.push({ x: currentX, y: currentY });
        return window.localPathLog;
    }

    function hasLocalMovesAvailable() {
        const dx = [2, 2, -2, -2, 1, 1, -1, -1];
        const dy = [1, -1, 1, -1, 2, -2, 2, -2];

        for (let i = 0; i < 8; i++) {
            const nx = currentX + dx[i];
            const ny = currentY + dy[i];
            if (nx >= 0 && nx < boardSize && ny >= 0 && ny < boardSize && !visited[nx][ny]) {
                if (!enemies.some(e => e.x === nx && e.y === ny)) {
                    return true;
                }
            }
        }
        return false;
    }

    async function undoManualMove() {
        if (isGameOver || animInstance.isPlaying) return;
        window.KnightGuardUI.playClick();

        if (!localGame && window.KnightGuardAPI) {
            // Server mode reset and redo is safer, or simple reset to start is fallback.
            // For a better experience, we can reload session state or implement backtracks.
            // Let's implement local undo fallback for simplicity and reliable execution.
        }

        // Local Undo
        if (window.localPathLog && window.localPathLog.length > 1) {
            const popped = window.localPathLog.pop();
            visited[popped.x][popped.y] = false;
            boardInstance.setTileState(popped.x, popped.y, "visited", false);
            
            const prev = window.localPathLog[window.localPathLog.length - 1];
            currentX = prev.x;
            currentY = prev.y;
            movesCount--;
            score = Math.max(0, score - 10);

            knightInstance.place(boardInstance, currentX, currentY);
            knightInstance.drawPath(window.localPathLog, boardSize);
            boardInstance.highlightValidMoves(currentX, currentY, visited, enemies);
            updateStats();
        }
    }

    async function getKnightHint() {
        if (isGameOver || animInstance.isPlaying) return;
        window.KnightGuardUI.playClick();

        let hint = null;
        if (!localGame && window.KnightGuardAPI) {
            const res = await window.KnightGuardAPI.hint(sessionId);
            if (res && res.success) {
                hint = { x: res.x, y: res.y };
            }
        }

        // Client hint calculation fallback
        if (!hint) {
            const dx = [2, 2, -2, -2, 1, 1, -1, -1];
            const dy = [1, -1, 1, -1, 2, -2, 2, -2];
            let bestMove = null;
            let minDegree = 9;

            for (let i = 0; i < 8; i++) {
                const nx = currentX + dx[i];
                const ny = currentY + dy[i];

                if (nx >= 0 && nx < boardSize && ny >= 0 && ny < boardSize && !visited[nx][ny]) {
                    if (!enemies.some(e => e.x === nx && e.y === ny)) {
                        // Count onward degree
                        let deg = 0;
                        for (let j = 0; j < 8; j++) {
                            const nnx = nx + dx[j];
                            const nny = ny + dy[j];
                            if (nnx >= 0 && nnx < boardSize && nny >= 0 && nny < boardSize && !visited[nnx][nny]) {
                                if (!enemies.some(e => e.x === nnx && e.y === nny)) deg++;
                            }
                        }
                        if (deg < minDegree) {
                            minDegree = deg;
                            bestMove = { x: nx, y: ny };
                        }
                    }
                }
            }
            hint = bestMove;
        }

        if (hint) {
            const tile = boardInstance.getTile(hint.x, hint.y);
            if (tile) {
                tile.style.boxShadow = "inset 0 0 15px var(--accent), 0 0 20px var(--accent)";
                setTimeout(() => {
                    tile.style.boxShadow = "";
                }, 800);
            }
        }
    }

    // --- BACKTRACKING AUTOMATED SOLVER ---
    async function runBacktrackingSolver() {
        if (isGameOver) return;
        window.KnightGuardUI.playClick();
        solvedByAlgorithm = true;

        // Clear timer interval to freeze during visualization animation
        clearInterval(timerInterval);

        let solverResult = null;
        if (!localGame && window.KnightGuardAPI) {
            const res = await window.KnightGuardAPI.backtrack(sessionId);
            if (res && res.steps) {
                solverResult = res;
            }
        }

        // Client Fallback Solver
        if (!solverResult) {
            solverResult = window.KnightGuardSolver.solve(boardSize, currentX, currentY, enemies, boardSize >= 6);
        }

        if (solverResult && solverResult.steps) {
            // Load trace steps into animation engine
            animInstance.load(solverResult.steps, updateEducationalPanel, (solved) => {
                endGame(solved);
            });

            // Start playing trace
            animInstance.play();
            const btnPlay = document.getElementById("btn-play");
            if (btnPlay) btnPlay.innerHTML = "⏸ Pause";
        }
    }

    // Callback at each playback frame to update educational stack & labels
    function updateEducationalPanel(step, idx) {
        const stackList = document.getElementById("stack-frames");
        const depthVal = document.getElementById("depth-val");
        const stepVal = document.getElementById("step-val");
        const stackEmpty = document.getElementById("stack-empty");

        if (stepVal) stepVal.textContent = step.stepIndex;
        if (depthVal) depthVal.textContent = step.depth;

        // Update pseudocode panel highlighting
        highlightCodeLine(step.type);

        // Update list stack frames
        if (stackList) {
            // Show stack elements in reverse order (top of stack is first)
            if (stackEmpty) stackEmpty.style.display = "none";
            
            const framesHtml = step.path.slice().reverse().map((p, i) => {
                const depth = step.path.length - i;
                return `
                    <div class="stack-frame">
                        <span>Depth ${depth}: visit(${p.x}, ${p.y})</span>
                        <span>PUSH</span>
                    </div>
                `;
            }).join("");
            
            stackList.innerHTML = framesHtml;
            stackList.scrollTop = 0; // scroll to top
        }
    }

    function endGame(victory) {
        isGameOver = true;
        clearInterval(timerInterval);
        animInstance.pause();

        const timeText = timeSpent + "s";
        const coinScore = (initialCoinsCount - coins.length) + "/" + initialCoinsCount;
        
        // Final score bonus calculations
        let finalScore = score;
        if (victory) {
            const timeBonus = Math.max(0, 1000 - timeSpent * 2);
            finalScore += timeBonus;
        }

        const data = {
            "score": finalScore,
            "moves": movesCount,
            "time": timeText,
            "coins": coinScore
        };

        // Cache score details in elements
        window.finalPoints = finalScore;
        window.finalMoves = movesCount;
        window.finalTime = timeSpent;
        window.finalCoins = initialCoinsCount - coins.length;

        // Display results Overlay Modal
        const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
        const winInput = document.querySelector("#win-overlay input");
        const loseInput = document.querySelector("#lose-overlay input");
        const winLabel = document.querySelector("#win-overlay label");
        const loseLabel = document.querySelector("#lose-overlay label");

        if (loggedInUser) {
            if (winInput) {
                winInput.value = loggedInUser.username;
                winInput.disabled = true;
                winInput.style.opacity = "0.7";
            }
            if (loseInput) {
                loseInput.value = loggedInUser.username;
                loseInput.disabled = true;
                loseInput.style.opacity = "0.7";
            }
            if (winLabel) winLabel.textContent = "Submit Score As:";
            if (loseLabel) loseLabel.textContent = "Submit Score As:";
        }

        if (victory) {
            window.KnightGuardUI.showOverlay("win-overlay", data);
        } else {
            window.KnightGuardUI.showOverlay("lose-overlay", data);
        }
    }

    async function submitScoreAndLog() {
        const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
        let name = "Brave Knight";

        if (loggedInUser) {
            name = loggedInUser.username;
        } else {
            const nameInput = document.activeElement.parentElement.querySelector("input");
            if (nameInput && nameInput.value.trim() !== "") {
                name = nameInput.value.trim();
            }
        }

        const points = window.finalPoints || 0;
        const moves = window.finalMoves || 0;
        const time = window.finalTime || 0;
        const collected = window.finalCoins || 0;

        if (!localGame && window.KnightGuardAPI) {
            await window.KnightGuardAPI.submitScore(
                name,
                boardSize,
                moves,
                time,
                collected,
                points,
                solvedByAlgorithm
            );
        }

        // Update local high score if user logged in
        if (loggedInUser && points > loggedInUser.highScore) {
            loggedInUser.highScore = points;
            localStorage.setItem("loggedInUser", JSON.stringify(loggedInUser));
        }

        // Cache locally in localStorage database
        const localScores = JSON.parse(localStorage.getItem("game_scores") || "[]");
        localScores.push({
            playerName: name,
            boardSize: boardSize,
            moves: moves,
            timeSpent: time,
            coinsCollected: collected,
            score: points,
            solvedByAlgorithm: solvedByAlgorithm,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem("game_scores", JSON.stringify(localScores));

        // Close mod overlay and redirect to leaderboard
        const overlay = document.activeElement.closest(".overlay-screen");
        if (overlay) {
            window.KnightGuardUI.hideOverlay(overlay.id);
        }
        window.location.href = "leaderboard.html";
    }

    function restartGame() {
        window.KnightGuardUI.playClick();
        window.localPathLog = null;
        setupSession();
    }

    function updateStats() {
        const scoreEl = document.getElementById("score-val");
        const movesEl = document.getElementById("moves-val");
        const timerEl = document.getElementById("timer-val");

        if (scoreEl) scoreEl.textContent = score;
        if (movesEl) movesEl.textContent = movesCount;
        if (timerEl) {
            const minutes = Math.floor(timeSpent / 60);
            const seconds = timeSpent % 60;
            timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    // Keyboard bindings for manual play
    document.addEventListener("keydown", (e) => {
        if (isGameOver || animInstance.isPlaying) return;
        
        // Let's implement hotkeys
        if (e.key === "u" || e.key === "U") {
            undoManualMove();
        } else if (e.key === "h" || e.key === "H") {
            getKnightHint();
        } else if (e.key === "r" || e.key === "R") {
            restartGame();
        }
    });

    // Auto init on page load
    window.addEventListener("DOMContentLoaded", () => {
        init();
    });
})();
