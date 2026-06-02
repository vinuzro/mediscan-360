package com.mediscan.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

@Entity
@Table(name = "zone_visits")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ZoneVisit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "visited_at")
    private LocalDateTime visitedAt;

    private String notes;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @PrePersist
    protected void onCreate() {
        visitedAt = LocalDateTime.now();
    }
}
