(function() {
    let isMuted = false;
    let audioCtx = null;

    // Helper to initialize Audio Context on first interaction (browser restriction)
    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // Synthesize Retro Bleeps
    function synthTone(freq, duration, type = 'sine', gainStart = 0.1) {
        if (isMuted) return;
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            gainNode.gain.setValueAtTime(gainStart, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            console.error("Audio synthesis failed: ", e);
        }
    }

    window.KnightGuardUI = {
        init() {
            this.setupTheme();
            this.setupMuteToggle();
            this.setupFullscreenToggle();
        },

        // --- AUDIO CONTROLLER ---
        playClick() {
            synthTone(600, 0.08, 'triangle', 0.15);
        },

        playMove() {
            // Arpeggio move sound (L-jump effect)
            synthTone(330, 0.1, 'sine', 0.1);
            setTimeout(() => synthTone(440, 0.15, 'sine', 0.1), 60);
        },

        playWin() {
            // Victory Fanfare
            const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
            notes.forEach((freq, i) => {
                setTimeout(() => {
                    synthTone(freq, 0.3, 'square', 0.08);
                }, i * 150);
            });
        },

        playLose() {
            // Sad Descending Chord
            const notes = [392.00, 349.23, 311.13, 246.94]; // G4, F4, Eb4, B3
            notes.forEach((freq, i) => {
                setTimeout(() => {
                    synthTone(freq, 0.4, 'sawtooth', 0.08);
                }, i * 200);
            });
        },

        toggleMute() {
            isMuted = !isMuted;
            localStorage.setItem("game_muted", isMuted);
            return isMuted;
        },

        setupMuteToggle() {
            isMuted = localStorage.getItem("game_muted") === "true";
            const muteBtn = document.getElementById("mute-btn");
            if (muteBtn) {
                muteBtn.innerHTML = isMuted ? "🔈" : "🔊";
                muteBtn.addEventListener("click", () => {
                    const muted = this.toggleMute();
                    muteBtn.innerHTML = muted ? "🔈" : "🔊";
                    this.playClick();
                });
            }
        },

        // --- THEME ENGINE ---
        setupTheme() {
            const currentTheme = localStorage.getItem("theme") || "light";
            document.documentElement.setAttribute("data-theme", currentTheme);
            const themeBtn = document.getElementById("theme-btn");
            if (themeBtn) {
                themeBtn.innerHTML = currentTheme === "dark" ? "☀️" : "🌙";
                themeBtn.addEventListener("click", () => {
                    let nextTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
                    document.documentElement.setAttribute("data-theme", nextTheme);
                    localStorage.setItem("theme", nextTheme);
                    themeBtn.innerHTML = nextTheme === "dark" ? "☀️" : "🌙";
                    this.playClick();
                });
            }
        },

        // --- FULLSCREEN ---
        setupFullscreenToggle() {
            const fsBtn = document.getElementById("fullscreen-btn");
            if (fsBtn) {
                fsBtn.addEventListener("click", () => {
                    this.playClick();
                    if (!document.fullscreenElement) {
                        document.documentElement.requestFullscreen().catch(err => {
                            console.error(`Error attempting to enable fullscreen: ${err.message}`);
                        });
                        fsBtn.innerHTML = "📴";
                    } else {
                        document.exitFullscreen();
                        fsBtn.innerHTML = "📺";
                    }
                });
            }
        },

        // --- SCREEN OVERLAYS ---
        showOverlay(id, data = {}) {
            const overlay = document.getElementById(id);
            if (!overlay) return;

            // Fill text elements if supplied
            for (const [key, value] of Object.entries(data)) {
                const el = overlay.querySelector(`[data-fill='${key}']`);
                if (el) el.textContent = value;
            }

            overlay.classList.add("active");
            if (id === "win-overlay") {
                this.playWin();
            } else if (id === "lose-overlay") {
                this.playLose();
            }
        },

        hideOverlay(id) {
            const overlay = document.getElementById(id);
            if (overlay) overlay.classList.remove("active");
        }
    };
})();
