package com.wellness.Dto;

import java.time.LocalDateTime;
import java.util.List;

public record HomeSummaryResponse(
        String nickname,
        String subscriptionPlan,
        LocalDateTime createdAt,
        int dailyAnsweredCount,
        int totalDailyQuestions,
        int weeklyAnsweredCount,
        int totalWeeklyQuestions,
        boolean dailyDiagnosisReady,
        boolean weeklyDiagnosisReady,
        List<QuestionAnswerResponse> dailyAnswers
) {
}