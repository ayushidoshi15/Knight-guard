(function() {
    const DX = [2, 2, -2, -2, 1, 1, -1, -1];
    const DY = [1, -1, 1, -1, 2, -2, 2, -2];
    const MAX_STEPS = 20000; // Prevent browser freeze

    window.KnightGuardSolver = {
        solve(size, startX, startY, enemies, useHeuristic = true) {
            const visited = Array.from({ length: size }, () => Array(size).fill(false));
            const obstacles = Array.from({ length: size }, () => Array(size).fill(false));
            
            if (enemies) {
                enemies.forEach(e => {
                    if (e.x >= 0 && e.x < size && e.y >= 0 && e.y < size) {
                        obstacles[e.x][e.y] = true;
                    }
                });
            }

            const targetCount = (size * size) - (enemies ? enemies.length : 0);
            const steps = [];
            const currentPath = [];
            const finalPath = [];
            let stepCounter = 0;

            // Mark Start
            visited[startX][startY] = true;
            currentPath.push({ x: startX, y: startY });
            stepCounter++;
            steps.push({
                type: "VISIT",
                x: startX,
                y: startY,
                stepIndex: stepCounter,
                depth: 1,
                path: [...currentPath]
            });

            function isValid(x, y) {
                return x >= 0 && x < size && y >= 0 && y < size && !visited[x][y] && !obstacles[x][y];
            }

            function countDegree(x, y) {
                let count = 0;
                for (let i = 0; i < 8; i++) {
                    const nx = x + DX[i];
                    const ny = y + DY[i];
                    if (isValid(nx, ny)) count++;
                }
                return count;
            }

            function getCandidates(x, y) {
                const list = [];
                for (let i = 0; i < 8; i++) {
                    const nx = x + DX[i];
                    const ny = y + DY[i];
                    if (isValid(nx, ny)) {
                        const deg = useHeuristic ? countDegree(nx, ny) : 0;
                        list.push({ x: nx, y: ny, degree: deg });
                    }
                }
                if (useHeuristic) {
                    list.sort((a, b) => a.degree - b.degree);
                }
                return list;
            }

            let limitReached = false;

            function recurse(x, y, count) {
                if (count === targetCount) {
                    return true;
                }
                if (stepCounter >= MAX_STEPS) {
                    limitReached = true;
                    return false;
                }

                const candidates = getCandidates(x, y);

                for (const candidate of candidates) {
                    const nx = candidate.x;
                    const ny = candidate.y;

                    // Visit
                    visited[nx][ny] = true;
                    currentPath.push({ x: nx, y: ny });
                    stepCounter++;
                    steps.push({
                        type: "VISIT",
                        x: nx,
                        y: ny,
                        stepIndex: stepCounter,
                        depth: count + 1,
                        path: [...currentPath]
                    });

                    if (recurse(nx, ny, count + 1)) {
                        return true;
                    }

                    if (stepCounter >= MAX_STEPS) {
                        return false;
                    }

                    // Backtrack
                    visited[nx][ny] = false;
                    currentPath.pop();
                    stepCounter++;
                    steps.push({
                        type: "BACKTRACK",
                        x: nx,
                        y: ny,
                        stepIndex: stepCounter,
                        depth: count,
                        path: [...currentPath]
                    });
                }
                return false;
            }

            const success = recurse(startX, startY, 1);
            if (success) {
                finalPath.push(...currentPath);
                steps.push({
                    type: "SUCCESS",
                    x: startX,
                    y: startY,
                    stepIndex: stepCounter,
                    depth: targetCount,
                    path: [...currentPath]
                });
            } else {
                steps.push({
                    type: "FAIL",
                    x: startX,
                    y: startY,
                    stepIndex: stepCounter,
                    depth: currentPath.length,
                    path: [...currentPath]
                });
            }

            return {
                success,
                steps,
                finalPath,
                totalSteps: stepCounter,
                limitReached
            };
        }
    };
})();
