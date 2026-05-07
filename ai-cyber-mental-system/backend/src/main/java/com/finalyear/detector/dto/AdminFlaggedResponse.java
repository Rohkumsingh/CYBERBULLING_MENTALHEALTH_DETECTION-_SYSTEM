package com.finalyear.detector.dto;

import java.util.List;

public record AdminFlaggedResponse(
    long totalFlagged,
    List<AnalyzeResponse> flaggedItems
) {}
