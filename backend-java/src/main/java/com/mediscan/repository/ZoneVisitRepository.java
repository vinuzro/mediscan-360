package com.mediscan.repository;

import com.mediscan.model.ZoneVisit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ZoneVisitRepository extends JpaRepository<ZoneVisit, Long> {
    List<ZoneVisit> findByUserId(Long userId);
    List<ZoneVisit> findByRoomId(Long roomId);
    List<ZoneVisit> findByUserIdOrderByVisitedAtDesc(Long userId);
    long countByUserId(Long userId);
}
