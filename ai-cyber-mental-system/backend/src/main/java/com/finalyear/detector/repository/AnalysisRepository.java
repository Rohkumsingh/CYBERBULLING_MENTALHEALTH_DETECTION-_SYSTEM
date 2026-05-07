package com.finalyear.detector.repository;

import com.finalyear.detector.entity.AnalysisRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface AnalysisRepository extends JpaRepository<AnalysisRecord, Long> {
    List<AnalysisRecord> findTop20ByOrderByCreatedAtDesc();
    List<AnalysisRecord> findTop20ByAlertContainingIgnoreCaseOrderByCreatedAtDesc(String keyword);
    long countByCyberbullying(String cyberbullying);
    long countByMentalHealthRisk(String mentalHealthRisk);

    @Query(value = """
        SELECT DATE(created_at) AS period,
               COUNT(*) AS total,
               SUM(CASE WHEN cyberbullying = 'Cyberbullying' THEN 1 ELSE 0 END) AS cyber_count,
               SUM(CASE WHEN mental_health_risk = 'High' THEN 1 ELSE 0 END) AS high_risk
        FROM analysis_results
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        GROUP BY DATE(created_at)
        ORDER BY DATE(created_at)
        """, nativeQuery = true)
    List<Object[]> fetchDailyTrend();

    @Query(value = """
        SELECT YEARWEEK(created_at, 1) AS period,
               COUNT(*) AS total,
               SUM(CASE WHEN cyberbullying = 'Cyberbullying' THEN 1 ELSE 0 END) AS cyber_count,
               SUM(CASE WHEN mental_health_risk = 'High' THEN 1 ELSE 0 END) AS high_risk
        FROM analysis_results
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 8 WEEK)
        GROUP BY YEARWEEK(created_at, 1)
        ORDER BY YEARWEEK(created_at, 1)
        """, nativeQuery = true)
    List<Object[]> fetchWeeklyTrend();
}
