package br.com.contractflow.contract.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ContractRequest(
        @NotNull(message = "Cliente é obrigatório")
        Long clientId,

        @NotBlank(message = "Modelo do contrato é obrigatório")
        @Size(max = 40)
        String templateCode,

        @NotBlank(message = "Título é obrigatório")
        @Size(max = 150)
        String title,

        @NotBlank(message = "Descrição do objeto/serviço é obrigatória")
        String serviceDescription,

        @NotNull(message = "Valor é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero")
        BigDecimal amount,

        @NotNull(message = "Data de início é obrigatória")
        LocalDate startDate,

        @NotNull(message = "Data de término é obrigatória")
        LocalDate endDate,

        @Size(max = 255)
        String paymentTerms
) {}
