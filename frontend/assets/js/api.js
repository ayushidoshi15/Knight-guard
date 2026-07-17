(function() {
    const BASE_URL = "http://localhost:8080/api/game";
    const AUTH_URL = "http://localhost:8080/api/auth";

    window.KnightGuardAPI = {
        async fetchPost(endpoint, body) {
            try {
                const response = await fetch(`${BASE_URL}${endpoint}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(body)
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.warn(`Backend fetch failed on ${endpoint}: ${error.message}. Using client fallback.`);
                return { success: false, error: error.message };
            }
        },

        async fetchPostAuth(endpoint, body) {
            try {
                const response = await fetch(`${AUTH_URL}${endpoint}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(body)
                });
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || `HTTP error! status: ${response.status}`);
                }
                return data;
            } catch (error) {
                console.warn(`Auth fetch failed on ${endpoint}: ${error.message}.`);
                return { success: false, message: error.message };
            }
        },

        async register(username, password) {
            return await this.fetchPostAuth("/register", { username, password });
        },

        async login(username, password) {
            return await this.fetchPostAuth("/login", { username, password });
        },

        async fetchGet(endpoint) {
            try {
                const response = await fetch(`${BASE_URL}${endpoint}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.warn(`Backend fetch failed on ${endpoint}: ${error.message}. Returning empty data.`);
                return [];
            }
        },

        async start(size, startX, startY) {
            return await this.fetchPost("/start", { size, startX, startY });
        },

        async reset(sessionId) {
            return await this.fetchPost("/reset", { sessionId });
        },

        async move(sessionId, x, y) {
            return await this.fetchPost("/move", { sessionId, x, y });
        },

        async hint(sessionId) {
            return await this.fetchPost("/hint", { sessionId });
        },

        async backtrack(sessionId) {
            return await this.fetchPost("/backtrack", { sessionId });
        },

        async getLeaderboard() {
            return await this.fetchGet("/leaderboard");
        },

        async getHistory() {
            return await this.fetchGet("/history");
        },

        async submitScore(username, boardSize, moves, timeSpent, coinsCollected, points, solvedByAlgorithm) {
            return await this.fetchPost("/score", {
                username,
                boardSize,
                moves,
                timeSpent,
                coinsCollected,
                points,
                solvedByAlgorithm
            });
        }
    };
})();
