package com.finalyear.detector.controller;

import com.finalyear.detector.dto.*;
import com.finalyear.detector.service.AnalysisService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class AnalysisController {
    private final AnalysisService service;
    
    public AnalysisController(AnalysisService service) {
        this.service = service;
    }

    @PostMapping("/analyze")
    public AnalyzeResponse analyze(@Valid @RequestBody AnalyzeRequest request) {
        return service.analyze(request);
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard() {
        return service.dashboard();
    }

    @GetMapping("/admin/flagged")
    public AdminFlaggedResponse flagged() {
        return service.flaggedContent();
    }
}
