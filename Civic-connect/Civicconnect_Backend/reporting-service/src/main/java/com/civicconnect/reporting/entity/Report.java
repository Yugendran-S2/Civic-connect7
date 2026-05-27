package com.civicconnect.reporting.entity;

import com.civicconnect.reporting.enums.ReportScope;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "reports")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long reportId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReportScope scope;

    @Column(nullable = false, length = 5000)
    private String metrics;

    @Column(nullable = false)
    private Long generatedByUserId;

    @Column(nullable = false)
    private String generatedByName;

    @Column(nullable = false, updatable = false)
    private LocalDateTime generatedDate;

    @PrePersist
    protected void onCreate() {
        generatedDate = LocalDateTime.now();
    }
}
