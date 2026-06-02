package com.mediscan.controller;

import com.mediscan.model.Room;
import com.mediscan.model.User;
import com.mediscan.model.ZoneVisit;
import com.mediscan.repository.RoomRepository;
import com.mediscan.repository.UserRepository;
import com.mediscan.repository.ZoneVisitRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/visits")
@Tag(name = "Zone Visits", description = "Zone inspection visit tracking")
@SecurityRequirement(name = "bearerAuth")
public class ZoneVisitController {

    @Autowired private ZoneVisitRepository visitRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private UserRepository userRepository;

    @PostMapping("/log")
    @Operation(summary = "Log a zone visit")
    public ResponseEntity<ZoneVisit> logVisit(@Valid @RequestBody VisitRequest req,
                                               Authentication auth) {
        Room room = roomRepository.findById(req.getRoomId())
            .orElseThrow(() -> new RuntimeException("Room not found"));
        User user = userRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));

        ZoneVisit visit = ZoneVisit.builder()
            .room(room)
            .user(user)
            .notes(req.getNotes())
            .durationMinutes(req.getDurationMinutes())
            .build();

        ZoneVisit saved = visitRepository.save(visit);
        saved.setUser(null);
        saved.setRoom(null);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/stats/me")
    @Operation(summary = "Get my visit stats")
    public ResponseEntity<?> myStats(Authentication auth) {
        User user = userRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));
        List<ZoneVisit> visits = visitRepository.findByUserIdOrderByVisitedAtDesc(user.getId());
        visits.forEach(v -> { v.setUser(null); v.setRoom(null); });
        return ResponseEntity.ok(Map.of(
            "totalVisits", visitRepository.countByUserId(user.getId()),
            "recentVisits", visits.stream().limit(10).toList()
        ));
    }

    @GetMapping("/room/{roomId}")
    @Operation(summary = "Get visits for a room")
    public ResponseEntity<List<ZoneVisit>> getRoomVisits(@PathVariable Long roomId) {
        List<ZoneVisit> visits = visitRepository.findByRoomId(roomId);
        visits.forEach(v -> v.setRoom(null));
        return ResponseEntity.ok(visits);
    }

    @Data
    static class VisitRequest {
        @NotNull private Long roomId;
        private String notes;
        private Integer durationMinutes;
    }
}
