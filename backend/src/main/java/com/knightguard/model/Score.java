package com.knightguard.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "scores")
public class Score {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String playerName;
    private int boardSize;
    private int moves;
    private int timeSpent; // in seconds
    private int coinsCollected;
    private int score;
    private boolean solvedByAlgorithm;
    private LocalDateTime timestamp;

    public Score() {
        this.timestamp = LocalDateTime.now();
    }

    public Score(String playerName, int boardSize, int moves, int timeSpent, int coinsCollected, int score, boolean solvedByAlgorithm) {
        this.playerName = playerName;
        this.boardSize = boardSize;
        this.moves = moves;
        this.timeSpent = timeSpent;
        this.coinsCollected = coinsCollected;
        this.score = score;
        this.solvedByAlgorithm = solvedByAlgorithm;
        this.timestamp = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPlayerName() {
        return playerName;
    }

    public void setPlayerName(String playerName) {
        this.playerName = playerName;
    }

    public int getBoardSize() {
        return boardSize;
    }

    public void setBoardSize(int boardSize) {
        this.boardSize = boardSize;
    }

    public int getMoves() {
        return moves;
    }

    public void setMoves(int moves) {
        this.moves = moves;
    }

    public int getTimeSpent() {
        return timeSpent;
    }

    public void setTimeSpent(int timeSpent) {
        this.timeSpent = timeSpent;
    }

    public int getCoinsCollected() {
        return coinsCollected;
    }

    public void setCoinsCollected(int coinsCollected) {
        this.coinsCollected = coinsCollected;
    }

    public int getScore() {
        return score;
    }

    public void setScore(int score) {
        this.score = score;
    }

    public boolean isSolvedByAlgorithm() {
        return solvedByAlgorithm;
    }

    public void setSolvedByAlgorithm(boolean solvedByAlgorithm) {
        this.solvedByAlgorithm = solvedByAlgorithm;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}
