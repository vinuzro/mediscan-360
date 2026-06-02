package com.mediscan.repository;

import com.mediscan.model.Hotspot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HotspotRepository extends JpaRepository<Hotspot, Long> {
    List<Hotspot> findByRoomId(Long roomId);
    List<Hotspot> findByStatus(Hotspot.Status status);

    @Query("SELECT h FROM Hotspot h WHERE h.status = 'CRITICAL'")
    List<Hotspot> findAllCritical();

    long countByStatus(Hotspot.Status status);
}
