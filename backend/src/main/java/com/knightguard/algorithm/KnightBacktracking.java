package com.knightguard.algorithm;

import com.knightguard.model.KnightMove;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public class KnightBacktracking {

    // Allowed Knight L-shapes
    private static final int[] DX = {2, 2, -2, -2, 1, 1, -1, -1};
    private static final int[] DY = {1, -1, 1, -1, 2, -2, 2, -2};

    private int size;
    private boolean[][] visited;
    private boolean[][] obstacles;
    private int targetCount;
    private int stepCounter;
    private static final int MAX_STEPS = 25000; // Safeguard limit
    
    private List<TraceStep> steps = new ArrayList<>();
    private List<KnightMove> currentPath = new ArrayList<>();
    private List<KnightMove> finalPath = new ArrayList<>();
    private boolean useHeuristic;

    public static class TraceStep {
        private String type; // "VISIT", "BACKTRACK", "SUCCESS", "FAIL"
        private int x;
        private int y;
        private int stepIndex;
        private int depth;
        private List<KnightMove> path;

        public TraceStep(String type, int x, int y, int stepIndex, int depth, List<KnightMove> path) {
            this.type = type;
            this.x = x;
            this.y = y;
            this.stepIndex = stepIndex;
            this.depth = depth;
            this.path = new ArrayList<>(path);
        }

        public String getType() { return type; }
        public int getX() { return x; }
        public int getY() { return y; }
        public int getStepIndex() { return stepIndex; }
        public int getDepth() { return depth; }
        public List<KnightMove> getPath() { return path; }
    }

    public static class BacktrackResult {
        private boolean success;
        private List<TraceStep> steps;
        private List<KnightMove> finalPath;
        private int totalSteps;

        public BacktrackResult(boolean success, List<TraceStep> steps, List<KnightMove> finalPath, int totalSteps) {
            this.success = success;
            this.steps = steps;
            this.finalPath = finalPath;
            this.totalSteps = totalSteps;
        }

        public boolean isSuccess() { return success; }
        public List<TraceStep> getSteps() { return steps; }
        public List<KnightMove> getFinalPath() { return finalPath; }
        public int getTotalSteps() { return totalSteps; }
    }

    public KnightBacktracking(int size, List<KnightMove> enemies, boolean useHeuristic) {
        this.size = size;
        this.visited = new boolean[size][size];
        this.obstacles = new boolean[size][size];
        this.useHeuristic = useHeuristic;
        
        int obstacleCount = 0;
        if (enemies != null) {
            for (KnightMove enemy : enemies) {
                int ex = enemy.getX();
                int ey = enemy.getY();
                if (ex >= 0 && ex < size && ey >= 0 && ey < size) {
                    this.obstacles[ex][ey] = true;
                    obstacleCount++;
                }
            }
        }
        this.targetCount = (size * size) - obstacleCount;
        this.stepCounter = 0;
    }

    public BacktrackResult runSolver(int startX, int startY) {
        if (startX < 0 || startX >= size || startY < 0 || startY >= size || obstacles[startX][startY]) {
            return new BacktrackResult(false, steps, finalPath, 0);
        }

        // Initialize state
        visited[startX][startY] = true;
        KnightMove startMove = new KnightMove(startX, startY);
        currentPath.add(startMove);
        stepCounter++;
        
        steps.add(new TraceStep("VISIT", startX, startY, stepCounter, 1, currentPath));

        boolean solved = solve(startX, startY, 1);
        
        if (solved) {
            finalPath.addAll(currentPath);
            steps.add(new TraceStep("SUCCESS", startX, startY, stepCounter, targetCount, currentPath));
        } else {
            steps.add(new TraceStep("FAIL", startX, startY, stepCounter, currentPath.size(), currentPath));
        }

        return new BacktrackResult(solved, steps, finalPath, stepCounter);
    }

    private boolean solve(int x, int y, int count) {
        // Base case: visited all reachable tiles
        if (count == targetCount) {
            return true;
        }

        // Limit execution to prevent crashes
        if (stepCounter >= MAX_STEPS) {
            return false;
        }

        // Generate next possible moves
        List<CandidateMove> candidates = getCandidateMoves(x, y);

        // Try candidate moves
        for (CandidateMove candidate : candidates) {
            int nx = candidate.x;
            int ny = candidate.y;

            // Visit
            visited[nx][ny] = true;
            KnightMove nextMove = new KnightMove(nx, ny);
            currentPath.add(nextMove);
            stepCounter++;
            
            steps.add(new TraceStep("VISIT", nx, ny, stepCounter, count + 1, currentPath));

            if (solve(nx, ny, count + 1)) {
                return true;
            }

            // Limit execution to prevent crashes
            if (stepCounter >= MAX_STEPS) {
                return false;
            }

            // Backtrack
            visited[nx][ny] = false;
            currentPath.remove(currentPath.size() - 1);
            stepCounter++;
            
            steps.add(new TraceStep("BACKTRACK", nx, ny, stepCounter, count, currentPath));
        }

        return false;
    }

    private List<CandidateMove> getCandidateMoves(int x, int y) {
        List<CandidateMove> candidates = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            int nx = x + DX[i];
            int ny = y + DY[i];
            if (isValid(nx, ny)) {
                int deg = useHeuristic ? countDegree(nx, ny) : 0;
                candidates.add(new CandidateMove(nx, ny, deg));
            }
        }

        if (useHeuristic) {
            // Sort by degree in ascending order (Warnsdorff's heuristic)
            Collections.sort(candidates, Comparator.comparingInt(c -> c.degree));
        }
        return candidates;
    }

    private boolean isValid(int x, int y) {
        return x >= 0 && x < size && y >= 0 && y < size && !visited[x][y] && !obstacles[x][y];
    }

    private int countDegree(int x, int y) {
        int count = 0;
        for (int i = 0; i < 8; i++) {
            int nx = x + DX[i];
            int ny = y + DY[i];
            if (isValid(nx, ny)) {
                count++;
            }
        }
        return count;
    }

    private static class CandidateMove {
        int x;
        int y;
        int degree;

        CandidateMove(int x, int y, int degree) {
            this.x = x;
            this.y = y;
            this.degree = degree;
        }
    }
}
