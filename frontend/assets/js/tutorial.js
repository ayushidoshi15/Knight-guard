(function() {
    window.KnightGuardTutorial = {
        boardSize: 5,
        currentX: 2,
        currentY: 2,
        gridElement: null,

        init() {
            if (window.KnightGuardUI) {
                window.KnightGuardUI.init();
            }

            this.gridElement = document.getElementById("demo-board");
            if (!this.gridElement) return;

            this.renderDemoBoard();
            this.showMoves(this.currentX, this.currentY);
        },

        renderDemoBoard() {
            this.gridElement.innerHTML = "";
            this.gridElement.style.setProperty('--board-size', this.boardSize);

            for (let r = 0; r < this.boardSize; r++) {
                for (let c = 0; c < this.boardSize; c++) {
                    const tile = document.createElement("div");
                    tile.classList.add("tile");
                    
                    if ((r + c) % 2 === 0) {
                        tile.classList.add("light-tile");
                    } else {
                        tile.classList.add("dark-tile");
                    }

                    tile.dataset.x = r;
                    tile.dataset.y = c;

                    const content = document.createElement("div");
                    content.classList.add("tile-content");
                    tile.appendChild(content);

                    tile.addEventListener("click", () => {
                        window.KnightGuardUI.playClick();
                        this.currentX = r;
                        this.currentY = c;
                        this.showMoves(r, c);
                    });

                    this.gridElement.appendChild(tile);
                }
            }
        },

        showMoves(x, y) {
            // Clear content and styling from all tiles
            const tiles = this.gridElement.querySelectorAll(".tile");
            tiles.forEach(tile => {
                tile.classList.remove("current-tile", "valid-move-hover");
                const content = tile.querySelector(".tile-content");
                if (content) content.innerHTML = "";
            });

            // Put knight at (x, y)
            const centerTile = this.gridElement.querySelector(`.tile[data-x='${x}'][data-y='${y}']`);
            if (centerTile) {
                centerTile.classList.add("current-tile");
                const content = centerTile.querySelector(".tile-content");
                if (content) {
                    content.innerHTML = "<div class='knight-piece'></div>";
                }
            }

            // Highlighting moves
            const dx = [2, 2, -2, -2, 1, 1, -1, -1];
            const dy = [1, -1, 1, -1, 2, -2, 2, -2];
            let moveCount = 0;

            const formulaList = document.getElementById("move-formulas");
            if (formulaList) formulaList.innerHTML = "";

            for (let i = 0; i < 8; i++) {
                const nx = x + dx[i];
                const ny = y + dy[i];

                if (nx >= 0 && nx < this.boardSize && ny >= 0 && ny < this.boardSize) {
                    moveCount++;
                    const targetTile = this.gridElement.querySelector(`.tile[data-x='${nx}'][data-y='${ny}']`);
                    if (targetTile) {
                        targetTile.classList.add("valid-move-hover");
                        const content = targetTile.querySelector(".tile-content");
                        if (content) {
                            content.innerHTML = `<span class='badge-info' style='z-index:10; font-size:0.7rem;'>Move ${moveCount}</span>`;
                        }
                    }

                    if (formulaList) {
                        const li = document.createElement("li");
                        li.style.margin = "0.3rem 0";
                        li.innerHTML = `Move ${moveCount}: (x ${dx[i] >= 0 ? "+" + dx[i] : dx[i]}, y ${dy[i] >= 0 ? "+" + dy[i] : dy[i]}) &rarr; Target: <strong>(${nx}, ${ny})</strong>`;
                        formulaList.appendChild(li);
                    }
                }
            }
        }
    };

    window.addEventListener("DOMContentLoaded", () => {
        window.KnightGuardTutorial.init();
    });
})();
