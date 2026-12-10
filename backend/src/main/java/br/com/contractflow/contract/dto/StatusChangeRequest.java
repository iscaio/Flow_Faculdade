package br.com.contractflow.contract.dto;

import br.com.contractflow.contract.ContractStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StatusChangeRequest(
        @NotNull(message = "Novo status é obrigatório")
        ContractStatus status,

        @Size(max = 255)
        String reason
) {}
