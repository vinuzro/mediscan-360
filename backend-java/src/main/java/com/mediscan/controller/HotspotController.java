package com.mediscan.controller;

import com.mediscan.model.Hotspot;
import com.mediscan.model.Room;
import com.mediscan.repository.HotspotRepository;
import com.mediscan.repository.RoomRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hotspots")
@Tag(name = "Hotspots", description = "360° hotspot management")
@SecurityRequirement(name = "bearerAuth")
public class HotspotController {

    @Autowired private HotspotRepository hotspotRepository;
    @Autowired private RoomRepository roomRepository;

    @GetMapping("/room/{roomId}")
    @Operation(summary = "Get all hotspots for a room")
    public ResponseEntity<List<Hotspot>> getHotspotsByRoom(@PathVariable Long roomId) {
        List<Hotspot> hotspots = hotspotRepository.findByRoomId(roomId);
        hotspots.forEach(h -> { h.setRoom(null); h.setAnnotations(null); });
        return ResponseEntity.ok(hotspots);
    }

    @GetMapping("/critical")
    @Operation(summary = "Get all critical hotspots")
    public ResponseEntity<List<Hotspot>> getCriticalHotspots() {
        List<Hotspot> hotspots = hotspotRepository.findAllCritical();
        hotspots.forEach(h -> h.setAnnotations(null));
        return ResponseEntity.ok(hotspots);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get hotspot by ID")
    public ResponseEntity<Hotspot> getHotspot(@PathVariable Long id) {
        Hotspot h = hotspotRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Hotspot not found"));
        h.setRoom(null);
        return ResponseEntity.ok(h);
    }

    @PostMapping
    @Operation(summary = "Create a hotspot")
    public ResponseEntity<Hotspot> createHotspot(@Valid @RequestBody HotspotRequest req) {
        Room room = roomRepository.findById(req.getRoomId())
            .orElseThrow(() -> new RuntimeException("Room not found"));
        Hotspot hotspot = Hotspot.builder()
            .room(room)
            .title(req.getTitle())
            .description(req.getDescription())
            .equipmentType(req.getEquipmentType())
            .pitch(req.getPitch())
            .yaw(req.getYaw())
            .status(req.getStatus() != null ? req.getStatus() : Hotspot.Status.OK)
            .lastMaintained(req.getLastMaintained())
            .nextMaintenance(req.getNextMaintenance())
            .build();
        Hotspot saved = hotspotRepository.save(hotspot);
        saved.setRoom(null);
        saved.setAnnotations(null);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a hotspot")
    public ResponseEntity<Hotspot> updateHotspot(@PathVariable Long id,
                                                  @Valid @RequestBody HotspotRequest req) {
        Hotspot hotspot = hotspotRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Hotspot not found"));
        hotspot.setTitle(req.getTitle());
        hotspot.setDescription(req.getDescription());
        hotspot.setEquipmentType(req.getEquipmentType());
        hotspot.setPitch(req.getPitch());
        hotspot.setYaw(req.getYaw());
        if (req.getStatus() != null) hotspot.setStatus(req.getStatus());
        if (req.getLastMaintained() != null) hotspot.setLastMaintained(req.getLastMaintained());
        if (req.getNextMaintenance() != null) hotspot.setNextMaintenance(req.getNextMaintenance());
        Hotspot saved = hotspotRepository.save(hotspot);
        saved.setRoom(null);
        saved.setAnnotations(null);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    @Operation(summary = "Delete a hotspot")
    public ResponseEntity<?> deleteHotspot(@PathVariable Long id) {
        hotspotRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Hotspot deleted"));
    }

    @GetMapping("/stats")
    @Operation(summary = "Hotspot stats summary")
    public ResponseEntity<?> getStats() {
        return ResponseEntity.ok(Map.of(
            "total", hotspotRepository.count(),
            "critical", hotspotRepository.countByStatus(Hotspot.Status.CRITICAL),
            "needsAttention", hotspotRepository.countByStatus(Hotspot.Status.NEEDS_ATTENTION),
            "ok", hotspotRepository.countByStatus(Hotspot.Status.OK)
        ));
    }

    @Data
    static class HotspotRequest {
        @NotNull private Long roomId;
        @NotBlank private String title;
        private String description;
        private String equipmentType;
        private Double pitch;
        private Double yaw;
        private Hotspot.Status status;
        private LocalDateTime lastMaintained;
        private LocalDateTime nextMaintenance;
    }
}
