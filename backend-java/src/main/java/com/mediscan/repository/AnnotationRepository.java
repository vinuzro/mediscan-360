package com.mediscan.repository;

import com.mediscan.model.Annotation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnnotationRepository extends JpaRepository<Annotation, Long> {
    List<Annotation> findByHotspotId(Long hotspotId);
    List<Annotation> findByResolvedFalse();
    List<Annotation> findByCreatedByIdAndResolvedFalse(Long userId);
    long countByResolvedFalse();
}
