(function() {
    window.KnightGuardKnight = {
        currentX: null,
        currentY: null,
        canvas: null,
        ctx: null,

        init(canvasId) {
            this.canvas = document.getElementById(canvasId);
            if (this.canvas) {
                this.ctx = this.canvas.getContext("2d");
            }
        },

        place(board, x, y) {
            // Remove previous knight
            if (this.currentX !== null && this.currentY !== null) {
                const prevContent = board.getTileContent(this.currentX, this.currentY);
                if (prevContent) {
                    const kp = prevContent.querySelector(".knight-piece");
                    if (kp) kp.remove();
                }
                board.setTileState(this.currentX, this.currentY, "current-tile", false);
            }

            this.currentX = x;
            this.currentY = y;

            const nextContent = board.getTileContent(x, y);
            if (nextContent) {
                // Clear any collectibles on arrival
                nextContent.innerHTML = "<div class='knight-piece'></div>";
            }
            board.setTileState(x, y, "current-tile", true);
        },

        drawPath(path, boardSize) {
            if (!this.canvas || !this.ctx) return;

            const rect = this.canvas.parentElement.getBoundingClientRect();
            // Sync canvas resolution with display size
            const size = Math.min(rect.width, rect.height) - 30; // accounting for chessboard-wrapper padding
            this.canvas.width = size;
            this.canvas.height = size;

            this.ctx.clearRect(0, 0, size, size);

            if (!path || path.length < 2) return;

            const tileSz = size / boardSize;

            this.ctx.beginPath();
            
            // Start from first node center
            const startX = (path[0].y + 0.5) * tileSz;
            const startY = (path[0].x + 0.5) * tileSz;
            this.ctx.moveTo(startX, startY);

            for (let i = 1; i < path.length; i++) {
                const px = (path[i].y + 0.5) * tileSz;
                const py = (path[i].x + 0.5) * tileSz;
                this.ctx.lineTo(px, py);
            }

            // Style line: glowing green line
            this.ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--visited-color').trim() || "#2e7d32";
            this.ctx.lineWidth = Math.max(3, tileSz * 0.08);
            this.ctx.lineCap = "round";
            this.ctx.lineJoin = "round";
            
            // Drop shadow glow
            this.ctx.shadowColor = getComputedStyle(document.documentElement).getPropertyValue('--visited-glow').trim() || "rgba(46, 125, 50, 0.6)";
            this.ctx.shadowBlur = 10;

            this.ctx.stroke();
            this.ctx.shadowBlur = 0; // Reset shadow
        },

        clearPath() {
            if (this.canvas && this.ctx) {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            }
            this.currentX = null;
            this.currentY = null;
        }
    };
})();
