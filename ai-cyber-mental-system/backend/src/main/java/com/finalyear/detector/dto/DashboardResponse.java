package com.finalyear.detector.dto;

import java.util.List;

public record DashboardResponse(
    long totalAnalyzed,
    double cyberbullyingPercentage,
    double highMentalRiskPercentage,
    List<AnalyzeResponse> recent,
    List<TrendPointResponse> dailyTrend,
    List<TrendPointResponse> weeklyTrend
) {}
