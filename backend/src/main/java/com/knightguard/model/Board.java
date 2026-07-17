package com.knightguard.model;

import java.util.ArrayList;
import java.util.List;

public class Board {
    private int size;
    private int startX;
    private int startY;
    private List<KnightMove> enemies = new ArrayList<>();
    private List<KnightMove> coins = new ArrayList<>();

    public Board() {}

    public Board(int size, int startX, int startY) {
        this.size = size;
        this.startX = startX;
        this.startY = startY;
    }

    public int getSize() {
        return size;
    }

    public void setSize(int size) {
        this.size = size;
    }

    public int getStartX() {
        return startX;
    }

    public void setStartX(int startX) {
        this.startX = startX;
    }

    public int getStartY() {
        return startY;
    }

    public void setStartY(int startY) {
        this.startY = startY;
    }

    public List<KnightMove> getEnemies() {
        return enemies;
    }

    public void setEnemies(List<KnightMove> enemies) {
        this.enemies = enemies;
    }

    public List<KnightMove> getCoins() {
        return coins;
    }

    public void setCoins(List<KnightMove> coins) {
        this.coins = coins;
    }
}
