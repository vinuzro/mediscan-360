package com.mediscan.config;

import com.mediscan.model.*;
import com.mediscan.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired private UserRepository userRepo;
    @Autowired private RoomRepository roomRepo;
    @Autowired private HotspotRepository hotspotRepo;
    @Autowired private AnnotationRepository annotationRepo;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepo.count() > 0) return; // already seeded

        // Seed users
        User admin = userRepo.save(User.builder()
            .username("admin").password(passwordEncoder.encode("admin123"))
            .fullName("Dr. Admin Shah").email("admin@mediscan.com")
            .role(User.Role.ADMIN).active(true).build());

        User doctor = userRepo.save(User.builder()
            .username("doctor").password(passwordEncoder.encode("doctor123"))
            .fullName("Dr. Priya Nair").email("doctor@mediscan.com")
            .role(User.Role.DOCTOR).active(true).build());

        User tech = userRepo.save(User.builder()
            .username("technician").password(passwordEncoder.encode("tech123"))
            .fullName("Rajan Kumar").email("tech@mediscan.com")
            .role(User.Role.TECHNICIAN).active(true).build());

        // Seed rooms
        Room icu = roomRepo.save(Room.builder()
            .name("ICU Ward A").description("Intensive Care Unit - Wing A")
            .panoramaUrl("https://pannellum.org/images/alma.jpg")
            .roomType("ICU").department("Critical Care").floor("2").building("Main").active(true).build());

        Room mri = roomRepo.save(Room.builder()
            .name("MRI Suite 1").description("MRI Scanning Room with 3T Machine")
            .panoramaUrl("https://pannellum.org/images/jfk.jpg")
            .roomType("Imaging").department("Radiology").floor("1").building("Annex").active(true).build());

        Room or = roomRepo.save(Room.builder()
            .name("Operating Room 3").description("General Surgery OR - Fully Equipped")
            .panoramaUrl("https://pannellum.org/images/cerro-toco-0.jpg")
            .roomType("OR").department("Surgery").floor("3").building("Main").active(true).build());

        Room lab = roomRepo.save(Room.builder()
            .name("Pathology Lab").description("Clinical Pathology & Sample Analysis")
            .panoramaUrl("https://pannellum.org/images/bma-1.jpg")
            .roomType("Laboratory").department("Pathology").floor("B1").building("Main").active(true).build());

        // Seed hotspots for ICU
        Hotspot h1 = hotspotRepo.save(Hotspot.builder()
            .room(icu).title("Ventilator Unit #3").description("Hamilton C6 Mechanical Ventilator")
            .equipmentType("Ventilator").pitch(5.0).yaw(-30.0)
            .status(Hotspot.Status.CRITICAL)
            .lastMaintained(LocalDateTime.now().minusDays(45))
            .nextMaintenance(LocalDateTime.now().minusDays(5)).build());

        Hotspot h2 = hotspotRepo.save(Hotspot.builder()
            .room(icu).title("Patient Monitor Bed 4").description("Philips IntelliVue MX500")
            .equipmentType("Monitor").pitch(-2.0).yaw(45.0)
            .status(Hotspot.Status.OK)
            .lastMaintained(LocalDateTime.now().minusDays(7))
            .nextMaintenance(LocalDateTime.now().plusDays(23)).build());

        Hotspot h3 = hotspotRepo.save(Hotspot.builder()
            .room(icu).title("IV Infusion Pump").description("Baxter Sigma Spectrum Pump")
            .equipmentType("IV Pump").pitch(10.0).yaw(120.0)
            .status(Hotspot.Status.NEEDS_ATTENTION)
            .lastMaintained(LocalDateTime.now().minusDays(20))
            .nextMaintenance(LocalDateTime.now().plusDays(10)).build());

        // Seed hotspots for MRI
        hotspotRepo.save(Hotspot.builder()
            .room(mri).title("3T MRI Machine").description("Siemens MAGNETOM Vida 3T")
            .equipmentType("MRI").pitch(0.0).yaw(0.0)
            .status(Hotspot.Status.OK)
            .lastMaintained(LocalDateTime.now().minusDays(14))
            .nextMaintenance(LocalDateTime.now().plusDays(16)).build());

        hotspotRepo.save(Hotspot.builder()
            .room(mri).title("Gradient Coil").description("High-performance gradient system")
            .equipmentType("MRI Component").pitch(-5.0).yaw(90.0)
            .status(Hotspot.Status.NEEDS_ATTENTION)
            .lastMaintained(LocalDateTime.now().minusDays(30))
            .nextMaintenance(LocalDateTime.now().plusDays(0)).build());

        // Seed hotspots for OR
        hotspotRepo.save(Hotspot.builder()
            .room(or).title("Anesthesia Machine").description("Dräger Perseus A500")
            .equipmentType("Anesthesia").pitch(3.0).yaw(-60.0)
            .status(Hotspot.Status.OK)
            .lastMaintained(LocalDateTime.now().minusDays(3))
            .nextMaintenance(LocalDateTime.now().plusDays(27)).build());

        hotspotRepo.save(Hotspot.builder()
            .room(or).title("Surgical Light Array").description("Stryker 1588 LED System")
            .equipmentType("Lighting").pitch(20.0).yaw(0.0)
            .status(Hotspot.Status.CRITICAL)
            .lastMaintained(LocalDateTime.now().minusDays(60))
            .nextMaintenance(LocalDateTime.now().minusDays(15)).build());

        // Seed annotations
        annotationRepo.save(Annotation.builder()
            .hotspot(h1).createdBy(doctor)
            .content("Ventilator showing intermittent pressure alarms. Requires immediate biomedical inspection before next shift.")
            .priority(Annotation.Priority.URGENT).resolved(false).build());

        annotationRepo.save(Annotation.builder()
            .hotspot(h1).createdBy(tech)
            .content("Checked pressure sensors — calibration drift detected. Ordered replacement parts. ETA 2 days.")
            .priority(Annotation.Priority.HIGH).resolved(false).build());

        annotationRepo.save(Annotation.builder()
            .hotspot(h3).createdBy(doctor)
            .content("Infusion rate display flickering intermittently. Monitor closely during night shift.")
            .priority(Annotation.Priority.MEDIUM).resolved(false).build());
    }
}
