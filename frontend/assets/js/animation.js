(function() {
    window.KnightGuardAnimation = {
        steps: [],
        currentIdx: -1,
        board: null,
        knight: null,
        intervalId: null,
        isPlaying: false,
        speedMs: 150, // Default playback interval
        onCompleteCallback: null,
        onStepCallback: null,

        init(board, knight) {
            this.board = board;
            this.knight = knight;
        },

        load(steps, onStep, onComplete) {
            this.stop();
            this.steps = steps;
            this.currentIdx = -1;
            this.onStepCallback = onStep;
            this.onCompleteCallback = onComplete;
        },

        play() {
            if (this.isPlaying || this.steps.length === 0) return;
            this.isPlaying = true;
            this.runTimer();
        },

        pause() {
            this.isPlaying = false;
            if (this.intervalId) {
                clearInterval(this.intervalId);
                this.intervalId = null;
            }
        },

        stop() {
            this.pause();
            this.steps = [];
            this.currentIdx = -1;
        },

        setSpeed(speedMs) {
            this.speedMs = speedMs;
            if (this.isPlaying) {
                this.pause();
                this.play();
            }
        },

        runTimer() {
            this.intervalId = setInterval(() => {
                if (!this.stepForward()) {
                    this.pause();
                    if (this.onCompleteCallback) {
                        const finalStep = this.steps[this.steps.length - 1];
                        this.onCompleteCallback(finalStep.type === "SUCCESS");
                    }
                }
            }, this.speedMs);
        },

        stepForward() {
            if (this.currentIdx >= this.steps.length - 1) return false;
            this.currentIdx++;
            this.applyStep(this.currentIdx);
            return true;
        },

        stepBackward() {
            if (this.currentIdx <= 0) return false;
            
            // To step backward correctly:
            // 1. Reset board tiles states
            // 2. Animate all steps up to currentIdx - 1
            this.currentIdx--;
            this.rebuildUpTo(this.currentIdx);
            return true;
        },

        applyStep(idx) {
            const step = this.steps[idx];
            if (!step) return;

            const { type, x, y, path } = step;

            if (type === "VISIT") {
                this.board.setTileState(x, y, "visited", true);
                this.board.setTileState(x, y, "backtracked", false);
                this.knight.place(this.board, x, y);
                window.KnightGuardUI.playMove();
            } else if (type === "BACKTRACK") {
                this.board.setTileState(x, y, "visited", false);
                this.board.setTileState(x, y, "backtracked", true);
                // Move knight back to the end of the remaining path
                if (path && path.length > 0) {
                    const prev = path[path.length - 1];
                    this.knight.place(this.board, prev.x, prev.y);
                }
                window.KnightGuardUI.playMove();
            } else if (type === "SUCCESS" || type === "FAIL") {
                // Solver terminal actions
            }

            // Draw line canvas path
            this.knight.drawPath(path, this.board.size);

            // Update panel
            if (this.onStepCallback) {
                this.onStepCallback(step, idx);
            }
        },

        rebuildUpTo(idx) {
            // Clear board visited/backtracked indicators
            for (let r = 0; r < this.board.size; r++) {
                for (let c = 0; c < this.board.size; c++) {
                    this.board.setTileState(r, c, "visited", false);
                    this.board.setTileState(r, c, "backtracked", false);
                    this.board.setTileState(r, c, "current-tile", false);
                }
            }

            // Apply all steps sequentially up to index
            for (let i = 0; i <= idx; i++) {
                const step = this.steps[i];
                const { type, x, y } = step;
                if (type === "VISIT") {
                    this.board.setTileState(x, y, "visited", true);
                    this.board.setTileState(x, y, "backtracked", false);
                } else if (type === "BACKTRACK") {
                    this.board.setTileState(x, y, "visited", false);
                    this.board.setTileState(x, y, "backtracked", true);
                }
            }

            // Position knight and draw path for target frame
            const targetStep = this.steps[idx];
            if (targetStep) {
                const { x, y, path } = targetStep;
                this.knight.place(this.board, x, y);
                this.knight.drawPath(path, this.board.size);
                
                if (this.onStepCallback) {
                    this.onStepCallback(targetStep, idx);
                }
            }
        }
    };
})();
