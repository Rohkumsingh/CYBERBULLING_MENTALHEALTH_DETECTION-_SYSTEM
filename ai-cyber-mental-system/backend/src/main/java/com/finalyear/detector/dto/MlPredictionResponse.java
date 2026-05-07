package com.finalyear.detector.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record MlPredictionResponse(
    String cyberbullying,
    String sentiment,
    @JsonProperty("mental_health_risk") String mentalHealthRisk,
    String alert,
    @JsonProperty("confidence_score") Double confidenceScore
) {}
