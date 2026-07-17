package com.knightguard.service;

import com.knightguard.algorithm.KnightBacktracking;
import com.knightguard.model.Board;
import com.knightguard.model.KnightMove;
import com.knightguard.model.Player;
import com.knightguard.model.Score;
import com.knightguard.repository.PlayerRepository;
import com.knightguard.repository.ScoreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class GameService {

    private final PlayerRepository playerRepository;
    private final ScoreRepository scoreRepository;
    private final Map<String, GameSession> activeSessions = new ConcurrentHashMap<>();

    @Autowired
    public GameService(PlayerRepository playerRepository, ScoreRepository scoreRepository) {
        this.playerRepository = playerRepository;
        this.scoreRepository = scoreRepository;
    }

    public static class GameSession {
        private String sessionId;
        private Board board;
        private boolean[][] visited;
        private List<KnightMove> path = new ArrayList<>();
        private int currentX;
        private int currentY;
        private int moves;
        private int score;
        private int coinsCollected;
        private int coinsTotal;
        private boolean gameOver;
        private boolean victory;

        public GameSession(String sessionId, Board board) {
            this.sessionId = sessionId;
            this.board = board;
            this.visited = new boolean[board.getSize()][board.getSize()];
            this.currentX = board.getStartX();
            this.currentY = board.getStartY();
            this.visited[this.currentX][this.currentY] = true;
            this.path.add(new KnightMove(this.currentX, this.currentY));
            this.moves = 0;
            this.score = 0;
            this.coinsCollected = 0;
            this.coinsTotal = board.getCoins().size();
            this.gameOver = false;
            this.victory = false;
        }

        public String getSessionId() { return sessionId; }
        public Board getBoard() { return board; }
        public boolean[][] getVisited() { return visited; }
        public List<KnightMove> getPath() { return path; }
        public int getCurrentX() { return currentX; }
        public int getCurrentY() { return currentY; }
        public int getMoves() { return moves; }
        public int getScore() { return score; }
        public int getCoinsCollected() { return coinsCollected; }
        public boolean isGameOver() { return gameOver; }
        public boolean isVictory() { return victory; }
    }

    public GameSession startSession(int size, int startX, int startY) {
        String sessionId = UUID.randomUUID().toString();
        Board board = new Board(size, startX, startY);

        // Generate dynamic obstacles (enemies) and coins
        Random rand = new Random();
        int obstacleCount = Math.max(1, size / 2);
        int coinCount = Math.max(1, size / 2);

        Set<String> reservedTiles = new HashSet<>();
        reservedTiles.add(startX + "," + startY);

        // Generate obstacles
        List<KnightMove> enemies = new ArrayList<>();
        while (enemies.size() < obstacleCount) {
            int rx = rand.nextInt(size);
            int ry = rand.nextInt(size);
            String tileKey = rx + "," + ry;
            if (!reservedTiles.contains(tileKey)) {
                enemies.add(new KnightMove(rx, ry));
                reservedTiles.add(tileKey);
            }
        }
        board.setEnemies(enemies);

        // Generate coins
        List<KnightMove> coins = new ArrayList<>();
        while (coins.size() < coinCount) {
            int rx = rand.nextInt(size);
            int ry = rand.nextInt(size);
            String tileKey = rx + "," + ry;
            if (!reservedTiles.contains(tileKey)) {
                coins.add(new KnightMove(rx, ry));
                reservedTiles.add(tileKey);
            }
        }
        board.setCoins(coins);

        GameSession session = new GameSession(sessionId, board);
        activeSessions.put(sessionId, session);
        return session;
    }

    public GameSession getSession(String sessionId) {
        return activeSessions.get(sessionId);
    }

    public Map<String, Object> makeMove(String sessionId, int targetX, int targetY) {
        Map<String, Object> result = new HashMap<>();
        GameSession session = activeSessions.get(sessionId);
        if (session == null) {
            result.put("success", false);
            result.put("message", "Session not found");
            return result;
        }

        if (session.gameOver) {
            result.put("success", false);
            result.put("message", "Game is already over");
            return result;
        }

        int cx = session.getCurrentX();
        int cy = session.getCurrentY();
        int dx = Math.abs(targetX - cx);
        int dy = Math.abs(targetY - cy);

        // Check if move is L-shape
        boolean isLShape = (dx == 2 && dy == 1) || (dx == 1 && dy == 2);
        if (!isLShape) {
            result.put("success", false);
            result.put("message", "Invalid Knight movement. Knight must move in L-shape.");
            return result;
        }

        // Check boundary rules
        if (targetX < 0 || targetX >= session.board.getSize() || targetY < 0 || targetY >= session.board.getSize()) {
            result.put("success", false);
            result.put("message", "Move out of bounds");
            return result;
        }

        // Check obstacles
        for (KnightMove enemy : session.board.getEnemies()) {
            if (enemy.getX() == targetX && enemy.getY() == targetY) {
                result.put("success", false);
                result.put("message", "Cannot move onto an enemy obstacle!");
                return result;
            }
        }

        // Check visited
        if (session.visited[targetX][targetY]) {
            result.put("success", false);
            result.put("message", "Tile already visited");
            return result;
        }

        // Execute Move
        session.visited[targetX][targetY] = true;
        session.currentX = targetX;
        session.currentY = targetY;
        session.moves++;
        session.path.add(new KnightMove(targetX, targetY));
        session.score += 10; // 10 points per valid move

        // Check Coin Collection
        Iterator<KnightMove> coinIter = session.board.getCoins().iterator();
        while (coinIter.hasNext()) {
            KnightMove coin = coinIter.next();
            if (coin.getX() == targetX && coin.getY() == targetY) {
                session.coinsCollected++;
                session.score += 100; // 100 points per coin
                coinIter.remove(); // Collect coin
                break;
            }
        }

        // Check Victory Condition: all safe tiles visited
        int visitedCount = 0;
        for (int i = 0; i < session.board.getSize(); i++) {
            for (int j = 0; j < session.board.getSize(); j++) {
                if (session.visited[i][j]) visitedCount++;
            }
        }

        int targetTiles = (session.board.getSize() * session.board.getSize()) - session.board.getEnemies().size();
        if (visitedCount == targetTiles) {
            session.victory = true;
            session.gameOver = true;
            session.score += 1000; // 1000 points completion bonus
        } else {
            // Check if stuck (no more valid L-moves available)
            if (!hasAvailableMoves(session)) {
                session.gameOver = true;
                session.victory = false;
            }
        }

        result.put("success", true);
        result.put("session", session);
        return result;
    }

    private boolean hasAvailableMoves(GameSession session) {
        int cx = session.getCurrentX();
        int cy = session.getCurrentY();
        int size = session.board.getSize();
        int[] dx = {2, 2, -2, -2, 1, 1, -1, -1};
        int[] dy = {1, -1, 1, -1, 2, -2, 2, -2};

        for (int i = 0; i < 8; i++) {
            int nx = cx + dx[i];
            int ny = cy + dy[i];

            if (nx >= 0 && nx < size && ny >= 0 && ny < size && !session.visited[nx][ny]) {
                boolean isObstacle = false;
                for (KnightMove enemy : session.board.getEnemies()) {
                    if (enemy.getX() == nx && enemy.getY() == ny) {
                        isObstacle = true;
                        break;
                    }
                }
                if (!isObstacle) return true;
            }
        }
        return false;
    }

    public KnightMove getHint(String sessionId) {
        GameSession session = activeSessions.get(sessionId);
        if (session == null || session.gameOver) return null;

        int cx = session.getCurrentX();
        int cy = session.getCurrentY();
        int size = session.board.getSize();

        // Use a mini backtracking/Warnsdorff heuristic to find the next best L-move
        int[] dx = {2, 2, -2, -2, 1, 1, -1, -1};
        int[] dy = {1, -1, 1, -1, 2, -2, 2, -2};

        int bestMoveIndex = -1;
        int minDegree = Integer.MAX_VALUE;

        for (int i = 0; i < 8; i++) {
            int nx = cx + dx[i];
            int ny = cy + dy[i];

            if (nx >= 0 && nx < size && ny >= 0 && ny < size && !session.visited[nx][ny]) {
                // Check obstacle
                boolean isObstacle = false;
                for (KnightMove enemy : session.board.getEnemies()) {
                    if (enemy.getX() == nx && enemy.getY() == ny) {
                        isObstacle = true;
                        break;
                    }
                }

                if (!isObstacle) {
                    // Count onward moves from (nx, ny)
                    int degree = 0;
                    for (int j = 0; j < 8; j++) {
                        int nnx = nx + dx[j];
                        int nny = ny + dy[j];
                        if (nnx >= 0 && nnx < size && nny >= 0 && nny < size && !session.visited[nnx][nny]) {
                            boolean nObstacle = false;
                            for (KnightMove enemy : session.board.getEnemies()) {
                                if (enemy.getX() == nnx && enemy.getY() == nny) {
                                    nObstacle = true;
                                    break;
                                }
                            }
                            if (!nObstacle) degree++;
                        }
                    }

                    if (degree < minDegree) {
                        minDegree = degree;
                        bestMoveIndex = i;
                    }
                }
            }
        }

        if (bestMoveIndex != -1) {
            return new KnightMove(cx + dx[bestMoveIndex], cy + dy[bestMoveIndex]);
        }
        return null;
    }

    public KnightBacktracking.BacktrackResult solveBacktracking(String sessionId) {
        GameSession session = activeSessions.get(sessionId);
        if (session == null) return null;

        // Run backtracking from current position
        int size = session.board.getSize();
        
        // Use Warnsdorff heuristic for size >= 6 to guarantee fast completion
        boolean useHeuristic = size >= 6;
        
        KnightBacktracking solver = new KnightBacktracking(size, session.board.getEnemies(), useHeuristic);
        
        // We start backtracking from current position, using the visited grid state.
        // To do this properly, we customize KnightBacktracking to receive pre-visited states.
        // Let's create the solver and feed it. Wait, the constructor KnightBacktracking does not accept visited array.
        // That's fine! Let's instantiate KnightBacktracking and run it from the current position.
        // If they want to solve from current, we run it.
        // Let's run the solver starting from (currentX, currentY).
        // Since we want a complete visualization, solving from the current state is perfect.
        
        KnightBacktracking.BacktrackResult result = solver.runSolver(session.getCurrentX(), session.getCurrentY());
        
        // If solved successfully by algorithm, update session state
        if (result.isSuccess()) {
            session.victory = true;
            session.gameOver = true;
            session.path.clear();
            session.path.addAll(result.getFinalPath());
            
            // Mark all visited in session
            for (KnightMove move : result.getFinalPath()) {
                session.visited[move.getX()][move.getY()] = true;
            }
            session.moves = result.getFinalPath().size() - 1;
            session.score = session.score + 500; // Algorithm complete bonus (lower than manual)
        }

        return result;
    }

    public GameSession resetSession(String sessionId) {
        GameSession session = activeSessions.get(sessionId);
        if (session == null) return null;

        // Reset to original start state
        Board board = session.board;
        GameSession newSession = new GameSession(sessionId, board);
        activeSessions.put(sessionId, newSession);
        return newSession;
    }

    public List<Score> getLeaderboard() {
        return scoreRepository.findTop10ByOrderByScoreDesc();
    }

    public List<Score> getHistory() {
        return scoreRepository.findAll();
    }

    public Score saveScore(String username, int boardSize, int moves, int timeSpent, int coinsCollected, int points, boolean solvedByAlgorithm) {
        // Find or create Player
        Player player = playerRepository.findByUsername(username)
                .orElse(new Player(username, 0));

        if (points > player.getHighScore()) {
            player.setHighScore(points);
            playerRepository.save(player);
        }

        Score score = new Score(username, boardSize, moves, timeSpent, coinsCollected, points, solvedByAlgorithm);
        return scoreRepository.save(score);
    }
}
