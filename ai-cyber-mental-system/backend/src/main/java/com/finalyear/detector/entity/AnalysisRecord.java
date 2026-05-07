package com.finalyear.detector.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "analysis_results")
public class AnalysisRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(columnDefinition = "TEXT", nullable = false)
    private String text;
    @Column(nullable = false)
    private String cyberbullying;
    @Column(nullable = false)
    private String sentiment;
    @Column(name = "mental_health_risk", nullable = false)
    private String mentalHealthRisk;
    @Column(nullable = false)
    private String alert;
    @Column(name = "confidence_score", nullable = false)
    private Double confidenceScore;
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() { this.createdAt = LocalDateTime.now(); }

    public AnalysisRecord() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    public String getCyberbullying() { return cyberbullying; }
    public void setCyberbullying(String cyberbullying) { this.cyberbullying = cyberbullying; }
    public String getSentiment() { return sentiment; }
    public void setSentiment(String sentiment) { this.sentiment = sentiment; }
    public String getMentalHealthRisk() { return mentalHealthRisk; }
    public void setMentalHealthRisk(String mentalHealthRisk) { this.mentalHealthRisk = mentalHealthRisk; }
    public String getAlert() { return alert; }
    public void setAlert(String alert) { this.alert = alert; }
    public Double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Double confidenceScore) { this.confidenceScore = confidenceScore; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
