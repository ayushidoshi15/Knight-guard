(function() {
    window.KnightGuardLeaderboard = {
        async init() {
            // Setup theme and mute toggles on page load
            if (window.KnightGuardUI) {
                window.KnightGuardUI.init();
            }

            const tableBody = document.getElementById("leaderboard-body");
            if (!tableBody) return;

            tableBody.innerHTML = "<tr><td colspan='6' style='text-align: center;'>Loading scores...</td></tr>";

            // Fetch scores from backend
            let scores = [];
            if (window.KnightGuardAPI) {
                scores = await window.KnightGuardAPI.getLeaderboard();
            }

            // If empty or backend failed, merge/fallback to localStorage
            const localScores = JSON.parse(localStorage.getItem("game_scores") || "[]");
            if (scores.length === 0) {
                scores = localScores.sort((a, b) => b.score - a.score).slice(0, 10);
            } else {
                // Sync backend scores to local storage as cache
                localStorage.setItem("game_scores", JSON.stringify(scores));
            }

            tableBody.innerHTML = "";

            if (scores.length === 0) {
                tableBody.innerHTML = "<tr><td colspan='6' style='text-align: center;'>No scores recorded yet. Be the first!</td></tr>";
                return;
            }

            scores.forEach((item, index) => {
                const tr = document.createElement("tr");
                
                // Medals for top 3
                let rankText = index + 1;
                if (index === 0) rankText = "🥇";
                else if (index === 1) rankText = "🥈";
                else if (index === 2) rankText = "🥉";

                const date = item.timestamp ? new Date(item.timestamp).toLocaleDateString() : new Date().toLocaleDateString();

                tr.innerHTML = `
                    <td class='rank-col'>${rankText}</td>
                    <td><strong>${escapeHtml(item.playerName || item.username || "Brave Knight")}</strong></td>
                    <td>${item.boardSize}x${item.boardSize}</td>
                    <td>${item.moves}</td>
                    <td>${item.timeSpent}s</td>
                    <td class='score-col'>${item.score} pts ${item.solvedByAlgorithm ? "<span class='badge-ai'>AI</span>" : ""}</td>
                `;
                tableBody.appendChild(tr);
            });
        }
    };

    function escapeHtml(str) {
        return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    // Auto init when window loads
    window.addEventListener("DOMContentLoaded", () => {
        window.KnightGuardLeaderboard.init();
    });
})();
