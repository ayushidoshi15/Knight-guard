package com.knightguard.controller;

import com.knightguard.algorithm.KnightBacktracking;
import com.knightguard.model.KnightMove;
import com.knightguard.model.Score;
import com.knightguard.service.GameService;
import com.knightguard.service.GameService.GameSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/game")
public class GameController {

    private final GameService gameService;

    @Autowired
    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    public static class StartRequest {
        private int size;
        private int startX;
        private int startY;

        public int getSize() { return size; }
        public void setSize(int size) { this.size = size; }
        public int getStartX() { return startX; }
        public void setStartX(int startX) { this.startX = startX; }
        public int getStartY() { return startY; }
        public void setStartY(int startY) { this.startY = startY; }
    }

    public static class MoveRequest {
        private String sessionId;
        private int x;
        private int y;

        public String getSessionId() { return sessionId; }
        public void setSessionId(String sessionId) { this.sessionId = sessionId; }
        public int getX() { return x; }
        public void setX(int x) { this.x = x; }
        public int getY() { return y; }
        public void setY(int y) { this.y = y; }
    }

    public static class SessionRequest {
        private String sessionId;

        public String getSessionId() { return sessionId; }
        public void setSessionId(String sessionId) { this.sessionId = sessionId; }
    }

    public static class ScoreRequest {
        private String username;
        private int boardSize;
        private int moves;
        private int timeSpent;
        private int coinsCollected;
        private int points;
        private boolean solvedByAlgorithm;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public int getBoardSize() { return boardSize; }
        public void setBoardSize(int boardSize) { this.boardSize = boardSize; }
        public int getMoves() { return moves; }
        public void setMoves(int moves) { this.moves = moves; }
        public int getTimeSpent() { return timeSpent; }
        public void setTimeSpent(int timeSpent) { this.timeSpent = timeSpent; }
        public int getCoinsCollected() { return coinsCollected; }
        public void setCoinsCollected(int coinsCollected) { this.coinsCollected = coinsCollected; }
        public int getPoints() { return points; }
        public void setPoints(int points) { this.points = points; }
        public boolean isSolvedByAlgorithm() { return solvedByAlgorithm; }
        public void setSolvedByAlgorithm(boolean solvedByAlgorithm) { this.solvedByAlgorithm = solvedByAlgorithm; }
    }

    @PostMapping("/start")
    public ResponseEntity<GameSession> startGame(@RequestBody StartRequest request) {
        GameSession session = gameService.startSession(
                request.getSize(), 
                request.getStartX(), 
                request.getStartY()
        );
        return ResponseEntity.ok(session);
    }

    @PostMapping("/reset")
    public ResponseEntity<GameSession> resetGame(@RequestBody SessionRequest request) {
        GameSession session = gameService.resetSession(request.getSessionId());
        if (session == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(session);
    }

    @PostMapping("/move")
    public ResponseEntity<Map<String, Object>> makeMove(@RequestBody MoveRequest request) {
        Map<String, Object> result = gameService.makeMove(
                request.getSessionId(), 
                request.getX(), 
                request.getY()
        );
        return ResponseEntity.ok(result);
    }

    @PostMapping("/hint")
    public ResponseEntity<Map<String, Object>> getHint(@RequestBody SessionRequest request) {
        KnightMove hint = gameService.getHint(request.getSessionId());
        Map<String, Object> response = new HashMap<>();
        if (hint != null) {
            response.put("success", true);
            response.put("x", hint.getX());
            response.put("y", hint.getY());
        } else {
            response.put("success", false);
            response.put("message", "No moves available!");
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/backtrack")
    public ResponseEntity<KnightBacktracking.BacktrackResult> backtrack(@RequestBody SessionRequest request) {
        KnightBacktracking.BacktrackResult result = gameService.solveBacktracking(request.getSessionId());
        if (result == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<Score>> getLeaderboard() {
        List<Score> scores = gameService.getLeaderboard();
        return ResponseEntity.ok(scores);
    }

    @GetMapping("/history")
    public ResponseEntity<List<Score>> getHistory() {
        List<Score> history = gameService.getHistory();
        return ResponseEntity.ok(history);
    }

    @PostMapping("/score")
    public ResponseEntity<Score> submitScore(@RequestBody ScoreRequest request) {
        Score savedScore = gameService.saveScore(
                request.getUsername(),
                request.getBoardSize(),
                request.getMoves(),
                request.getTimeSpent(),
                request.getCoinsCollected(),
                request.getPoints(),
                request.isSolvedByAlgorithm()
        );
        return ResponseEntity.ok(savedScore);
    }
}
