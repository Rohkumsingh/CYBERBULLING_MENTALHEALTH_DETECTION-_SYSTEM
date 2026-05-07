package com.finalyear.detector.service;

import com.finalyear.detector.dto.*;
import com.finalyear.detector.entity.AnalysisRecord;
import com.finalyear.detector.repository.AnalysisRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class AnalysisService {
    private final RestTemplate restTemplate;
    private final AnalysisRepository repository;
    
    public AnalysisService(RestTemplate restTemplate, AnalysisRepository repository) {
        this.restTemplate = restTemplate;
        this.repository = repository;
    }

    @Value("${ml.service.url}")
    private String mlServiceUrl;

    public AnalyzeResponse analyze(AnalyzeRequest request) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        MlPredictionResponse ml = restTemplate.postForObject(
            mlServiceUrl + "/predict",
            new HttpEntity<>(Map.of("text", request.text()), headers),
            MlPredictionResponse.class
        );

        if (ml == null) {
            throw new IllegalStateException("ML service returned empty response");
        }

        AnalysisRecord record = new AnalysisRecord();
        record.setText(request.text());
        record.setCyberbullying(ml.cyberbullying());
        record.setSentiment(ml.sentiment());
        record.setMentalHealthRisk(ml.mentalHealthRisk());
        record.setAlert(ml.alert());
        record.setConfidenceScore(ml.confidenceScore());
        AnalysisRecord saved = repository.save(record);

        return map(saved);
    }

    public DashboardResponse dashboard() {
        long total = repository.count();
        long cyberCount = repository.countByCyberbullying("Cyberbullying");
        long highRiskCount = repository.countByMentalHealthRisk("High");

        double cyberPct = total == 0 ? 0.0 : (cyberCount * 100.0) / total;
        double highRiskPct = total == 0 ? 0.0 : (highRiskCount * 100.0) / total;

        List<AnalyzeResponse> recent = repository.findTop20ByOrderByCreatedAtDesc().stream().map(this::map).toList();
        List<TrendPointResponse> daily = toTrend(repository.fetchDailyTrend(), false);
        List<TrendPointResponse> weekly = toTrend(repository.fetchWeeklyTrend(), true);

        return new DashboardResponse(total, cyberPct, highRiskPct, recent, daily, weekly);
    }

    public AdminFlaggedResponse flaggedContent() {
        List<AnalyzeResponse> flagged = repository.findTop20ByAlertContainingIgnoreCaseOrderByCreatedAtDesc("harmful")
            .stream()
            .map(this::map)
            .toList();
        return new AdminFlaggedResponse(flagged.size(), flagged);
    }

    private AnalyzeResponse map(AnalysisRecord record) {
        return new AnalyzeResponse(
            record.getId(),
            record.getText(),
            record.getCyberbullying(),
            record.getSentiment(),
            record.getMentalHealthRisk(),
            record.getAlert(),
            record.getConfidenceScore(),
            record.getCreatedAt()
        );
    }

    private List<TrendPointResponse> toTrend(List<Object[]> rows, boolean weekly) {
        return rows.stream().map(row -> new TrendPointResponse(
            String.valueOf(row[0]),
            ((Number) row[1]).longValue(),
            ((Number) row[2]).longValue(),
            ((Number) row[3]).longValue()
        )).toList();
    }
}
