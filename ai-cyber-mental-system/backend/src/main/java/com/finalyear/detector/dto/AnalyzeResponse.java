package com.finalyear.detector.dto;

import java.time.LocalDateTime;

public record AnalyzeResponse(
    Long id,
    String text,
    String cyberbullying,
    String sentiment,
    String mentalHealthRisk,
    String alert,
    Double confidenceScore,
    LocalDateTime createdAt
) {}
