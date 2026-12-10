package br.com.contractflow.client.dto;

import br.com.contractflow.client.DocumentType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ClientRequest(
        @NotBlank(message = "Nome ou razão social é obrigatório")
        @Size(max = 150)
        String name,

        @NotNull(message = "Tipo de documento é obrigatório")
        DocumentType documentType,

        @NotBlank(message = "CPF ou CNPJ é obrigatório")
        @Size(max = 18)
        String document,

        @Email(message = "E-mail inválido")
        @Size(max = 150)
        String email,

        @Size(max = 20)
        String phone,

        @Size(max = 255)
        String address
) {}
