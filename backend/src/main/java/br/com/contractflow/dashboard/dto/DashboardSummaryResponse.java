package br.com.contractflow.dashboard.dto;

import br.com.contractflow.contract.dto.ContractResponse;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record DashboardSummaryResponse(
        long draftCount,
        long sentCount,
        long signedCount,
        @JsonFormat(shape = JsonFormat.Shape.STRING)
        BigDecimal signedTotalAmount,
        List<ExpiringContractItem> expiringIn30Days,
        List<ContractResponse> recentContracts
) {
    public record ExpiringContractItem(
            Long id,
            String code,
            String title,
            String clientName,
            LocalDate endDate,
            long daysLeft
    ) {}
}
