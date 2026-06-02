package com.mediscan.controller;

import com.mediscan.model.Room;
import com.mediscan.repository.RoomRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@Tag(name = "Rooms", description = "Room/facility management")
@SecurityRequirement(name = "bearerAuth")
public class RoomController {

    @Autowired
    private RoomRepository roomRepository;

    @GetMapping
    @Operation(summary = "Get all active rooms")
    @Cacheable("rooms")
    public ResponseEntity<List<Room>> getAllRooms() {
        List<Room> rooms = roomRepository.findByActiveTrue();
        // Remove circular references
        rooms.forEach(r -> { r.setHotspots(null); r.setVisits(null); });
        return ResponseEntity.ok(rooms);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get room by ID")
    public ResponseEntity<Room> getRoomById(@PathVariable Long id) {
        Room room = roomRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Room not found"));
        room.setVisits(null);
        return ResponseEntity.ok(room);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create room (Admin only)")
    @CacheEvict(value = "rooms", allEntries = true)
    public ResponseEntity<Room> createRoom(@Valid @RequestBody RoomRequest req) {
        Room room = Room.builder()
            .name(req.getName())
            .description(req.getDescription())
            .panoramaUrl(req.getPanoramaUrl())
            .roomType(req.getRoomType())
            .department(req.getDepartment())
            .floor(req.getFloor())
            .building(req.getBuilding())
            .active(true)
            .build();
        return ResponseEntity.ok(roomRepository.save(room));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update room (Admin only)")
    @CacheEvict(value = "rooms", allEntries = true)
    public ResponseEntity<Room> updateRoom(@PathVariable Long id, @Valid @RequestBody RoomRequest req) {
        Room room = roomRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Room not found"));
        room.setName(req.getName());
        room.setDescription(req.getDescription());
        room.setPanoramaUrl(req.getPanoramaUrl());
        room.setRoomType(req.getRoomType());
        room.setDepartment(req.getDepartment());
        room.setFloor(req.getFloor());
        room.setBuilding(req.getBuilding());
        room.setHotspots(null);
        room.setVisits(null);
        return ResponseEntity.ok(roomRepository.save(room));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Soft-delete room (Admin only)")
    @CacheEvict(value = "rooms", allEntries = true)
    public ResponseEntity<?> deleteRoom(@PathVariable Long id) {
        Room room = roomRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Room not found"));
        room.setActive(false);
        roomRepository.save(room);
        return ResponseEntity.ok(Map.of("message", "Room deactivated"));
    }

    @Data
    static class RoomRequest {
        @NotBlank private String name;
        private String description;
        private String panoramaUrl;
        private String roomType;
        private String department;
        private String floor;
        private String building;
    }
}
