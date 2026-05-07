package com.finalyear.detector.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AnalyzeRequest(
    @NotBlank @Size(max = 5000) String text
) {}
