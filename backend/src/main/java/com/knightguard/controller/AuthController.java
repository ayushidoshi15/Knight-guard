package com.knightguard.controller;

import com.knightguard.model.Player;
import com.knightguard.repository.PlayerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final PlayerRepository playerRepository;

    @Autowired
    public AuthController(PlayerRepository playerRepository) {
        this.playerRepository = playerRepository;
    }

    public static class AuthRequest {
        private String username;
        private String password;

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody AuthRequest request) {
        Map<String, Object> response = new HashMap<>();
        String username = request.getUsername();
        String password = request.getPassword();

        if (username == null || username.trim().isEmpty() || password == null || password.trim().isEmpty()) {
            response.put("success", false);
            response.put("message", "Username and password cannot be empty!");
            return ResponseEntity.badRequest().body(response);
        }

        username = username.trim();
        Optional<Player> existingPlayer = playerRepository.findByUsername(username);
        if (existingPlayer.isPresent()) {
            response.put("success", false);
            response.put("message", "Username is already taken!");
            return ResponseEntity.badRequest().body(response);
        }

        Player player = new Player(username, password, 0);
        playerRepository.save(player);

        response.put("success", true);
        response.put("message", "Registration successful!");
        response.put("username", player.getUsername());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody AuthRequest request) {
        Map<String, Object> response = new HashMap<>();
        String username = request.getUsername();
        String password = request.getPassword();

        if (username == null || username.trim().isEmpty() || password == null || password.trim().isEmpty()) {
            response.put("success", false);
            response.put("message", "Username and password cannot be empty!");
            return ResponseEntity.badRequest().body(response);
        }

        username = username.trim();
        Optional<Player> optionalPlayer = playerRepository.findByUsername(username);

        if (optionalPlayer.isEmpty()) {
            response.put("success", false);
            response.put("message", "Player does not exist!");
            return ResponseEntity.status(401).body(response);
        }

        Player player = optionalPlayer.get();
        // Check password matching
        if (player.getPassword() == null || !player.getPassword().equals(password)) {
            response.put("success", false);
            response.put("message", "Invalid credentials!");
            return ResponseEntity.status(401).body(response);
        }

        response.put("success", true);
        response.put("message", "Login successful!");
        response.put("username", player.getUsername());
        response.put("highScore", player.getHighScore());
        return ResponseEntity.ok(response);
    }
}
