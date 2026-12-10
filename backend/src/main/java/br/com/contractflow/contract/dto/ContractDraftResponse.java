package br.com.contractflow.contract.dto;

import br.com.contractflow.contract.Contract;
import br.com.contractflow.contract.ContractStatus;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ContractDraftResponse(
        Long id,
        String code,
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
        PartyInfo contractor,
        PartyInfo client
) {
    public record PartyInfo(
            String name,
            String documentType,
            String document,
            String email,
            String phone,
            String address
    ) {}

    public static ContractDraftResponse from(Contract c) {
        PartyInfo contractor = new PartyInfo(
                c.getOwner().getName(),
                null,
                null,
                c.getOwner().getEmail(),
                null,
                null
        );
        PartyInfo clientInfo = new PartyInfo(
                c.getClient().getName(),
                c.getClient().getDocumentType().name(),
                c.getClient().getDocument(),
                c.getClient().getEmail(),
                c.getClient().getPhone(),
                c.getClient().getAddress()
        );
        return new ContractDraftResponse(
                c.getId(),
                c.getCode(),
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
                contractor,
                clientInfo
        );
    }
}
