package com.finalyear.detector.dto;

public record TrendPointResponse(
    String period,
    long total,
    long cyberbullyingCount,
    long highRiskCount
) {}
