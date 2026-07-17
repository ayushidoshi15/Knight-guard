(function() {
    window.KnightGuardBoard = {
        gridElement: null,
        size: 8,

        init(gridId) {
            this.gridElement = document.getElementById(gridId);
        },

        render(size, onTileClick) {
            this.size = size;
            if (!this.gridElement) return;

            this.gridElement.innerHTML = "";
            this.gridElement.style.setProperty('--board-size', size);

            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) {
                    const tile = document.createElement("div");
                    tile.classList.add("tile");
                    
                    // Alternating checkerboard color
                    if ((r + c) % 2 === 0) {
                        tile.classList.add("light-tile");
                    } else {
                        tile.classList.add("dark-tile");
                    }

                    tile.dataset.x = r;
                    tile.dataset.y = c;

                    // Content overlay container
                    const content = document.createElement("div");
                    content.classList.add("tile-content");
                    tile.appendChild(content);

                    // Click handler
                    tile.addEventListener("click", () => {
                        if (onTileClick) onTileClick(r, c);
                    });

                    this.gridElement.appendChild(tile);
                }
            }
        },

        getTile(x, y) {
            if (!this.gridElement) return null;
            return this.gridElement.querySelector(`.tile[data-x='${x}'][data-y='${y}']`);
        },

        getTileContent(x, y) {
            const tile = this.getTile(x, y);
            return tile ? tile.querySelector(".tile-content") : null;
        },

        placeEnemies(enemies) {
            if (!enemies) return;
            enemies.forEach(enemy => {
                const container = this.getTileContent(enemy.x, enemy.y);
                if (container) {
                    container.innerHTML = "<div class='enemy-piece animate-float'></div>";
                }
            });
        },

        placeCoins(coins) {
            if (!coins) return;
            coins.forEach(coin => {
                const container = this.getTileContent(coin.x, coin.y);
                if (container) {
                    container.innerHTML = "<div class='coin-piece animate-spin-pulse'></div>";
                }
            });
        },

        placeCastle(x, y) {
            const container = this.getTileContent(x, y);
            if (container) {
                container.innerHTML = "<div class='castle-piece'></div>";
            }
        },

        setTileState(x, y, stateClass, active = true) {
            const tile = this.getTile(x, y);
            if (!tile) return;

            if (active) {
                tile.classList.add(stateClass);
            } else {
                tile.classList.remove(stateClass);
            }
        },

        clearTileStates() {
            if (!this.gridElement) return;
            const tiles = this.gridElement.querySelectorAll(".tile");
            tiles.forEach(tile => {
                tile.className = "tile";
                const r = parseInt(tile.dataset.x);
                const c = parseInt(tile.dataset.y);
                if ((r + c) % 2 === 0) {
                    tile.classList.add("light-tile");
                } else {
                    tile.classList.add("dark-tile");
                }
                const content = tile.querySelector(".tile-content");
                if (content) content.innerHTML = "";
            });
        },

        highlightValidMoves(currentX, currentY, visited, enemies) {
            // Remove previous highlights
            const tiles = this.gridElement.querySelectorAll(".tile");
            tiles.forEach(t => t.classList.remove("valid-move-hover"));

            if (currentX === null || currentY === null) return;

            const dx = [2, 2, -2, -2, 1, 1, -1, -1];
            const dy = [1, -1, 1, -1, 2, -2, 2, -2];

            for (let i = 0; i < 8; i++) {
                const nx = currentX + dx[i];
                const ny = currentY + dy[i];

                if (nx >= 0 && nx < this.size && ny >= 0 && ny < this.size) {
                    // Check visited
                    const isVisited = visited[nx][ny];
                    
                    // Check enemy
                    const isEnemy = enemies.some(e => e.x === nx && e.y === ny);

                    if (!isVisited && !isEnemy) {
                        const tile = this.getTile(nx, ny);
                        if (tile) tile.classList.add("valid-move-hover");
                    }
                }
            }
        }
    };
})();
