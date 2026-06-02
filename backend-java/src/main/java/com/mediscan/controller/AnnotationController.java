package com.mediscan.controller;

import com.mediscan.model.Annotation;
import com.mediscan.model.Hotspot;
import com.mediscan.model.User;
import com.mediscan.repository.AnnotationRepository;
import com.mediscan.repository.HotspotRepository;
import com.mediscan.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/annotations")
@Tag(name = "Annotations", description = "Hotspot annotation management")
@SecurityRequirement(name = "bearerAuth")
public class AnnotationController {

    @Autowired private AnnotationRepository annotationRepository;
    @Autowired private HotspotRepository hotspotRepository;
    @Autowired private UserRepository userRepository;

    @GetMapping("/hotspot/{hotspotId}")
    @Operation(summary = "Get annotations for a hotspot")
    public ResponseEntity<List<Annotation>> getByHotspot(@PathVariable Long hotspotId) {
        List<Annotation> annotations = annotationRepository.findByHotspotId(hotspotId);
        annotations.forEach(a -> { a.setHotspot(null); });
        return ResponseEntity.ok(annotations);
    }

    @GetMapping("/unresolved")
    @Operation(summary = "Get all unresolved annotations")
    public ResponseEntity<List<Annotation>> getUnresolved() {
        List<Annotation> annotations = annotationRepository.findByResolvedFalse();
        annotations.forEach(a -> a.setHotspot(null));
        return ResponseEntity.ok(annotations);
    }

    @PostMapping
    @Operation(summary = "Add annotation to a hotspot")
    public ResponseEntity<Annotation> createAnnotation(@Valid @RequestBody AnnotationRequest req,
                                                        Authentication auth) {
        Hotspot hotspot = hotspotRepository.findById(req.getHotspotId())
            .orElseThrow(() -> new RuntimeException("Hotspot not found"));
        User user = userRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));

        Annotation annotation = Annotation.builder()
            .hotspot(hotspot)
            .createdBy(user)
            .content(req.getContent())
            .priority(req.getPriority() != null ? req.getPriority() : Annotation.Priority.MEDIUM)
            .resolved(false)
            .build();

        Annotation saved = annotationRepository.save(annotation);
        saved.setHotspot(null);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}/resolve")
    @Operation(summary = "Resolve an annotation")
    public ResponseEntity<Annotation> resolveAnnotation(@PathVariable Long id) {
        Annotation annotation = annotationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Annotation not found"));
        annotation.setResolved(true);
        annotation.setResolvedAt(LocalDateTime.now());
        Annotation saved = annotationRepository.save(annotation);
        saved.setHotspot(null);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/stats")
    @Operation(summary = "Annotation stats")
    public ResponseEntity<?> getStats() {
        return ResponseEntity.ok(Map.of(
            "total", annotationRepository.count(),
            "unresolved", annotationRepository.countByResolvedFalse()
        ));
    }

    @Data
    static class AnnotationRequest {
        @NotNull private Long hotspotId;
        @NotBlank private String content;
        private Annotation.Priority priority;
    }
}
