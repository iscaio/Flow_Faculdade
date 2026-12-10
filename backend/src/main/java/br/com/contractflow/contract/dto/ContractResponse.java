package br.com.contractflow.contract.dto;

import br.com.contractflow.contract.Contract;
import br.com.contractflow.contract.ContractStatus;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ContractResponse(
        Long id,
        String code,
        Long clientId,
        String clientName,
        String clientDocument,
        String templateCode,
        String title,
        String serviceDescription,
        @JsonFormat(shape = JsonFormat.Shape.STRING)
        BigDecimal amount,
        LocalDate startDate,
        LocalDate endDate,
        String paymentTerms,
        ContractStatus status,
        LocalDateTime signedAt,
        LocalDateTime cancelledAt,
        String cancellationReason,
        LocalDateTime createdAt,
        boolean editable,
        boolean deletable
) {
    public static ContractResponse from(Contract c) {
        return new ContractResponse(
                c.getId(),
                c.getCode(),
                c.getClient().getId(),
                c.getClient().getName(),
                c.getClient().getDocument(),
                c.getTemplateCode(),
                c.getTitle(),
                c.getServiceDescription(),
                c.getAmount(),
                c.getStartDate(),
                c.getEndDate(),
                c.getPaymentTerms(),
                c.getStatus(),
                c.getSignedAt(),
                c.getCancelledAt(),
                c.getCancellationReason(),
                c.getCreatedAt(),
                c.isEditable(),
                c.isDeletable()
        );
    }
}
