package br.com.contractflow.client.dto;

import br.com.contractflow.client.Client;
import br.com.contractflow.client.DocumentType;
import java.time.LocalDateTime;

public record ClientResponse(
        Long id,
        String name,
        DocumentType documentType,
        String document,
        String email,
        String phone,
        String address,
        boolean active,
        LocalDateTime createdAt
) {
    public static ClientResponse from(Client client) {
        return new ClientResponse(
                client.getId(),
                client.getName(),
                client.getDocumentType(),
                client.getDocument(),
                client.getEmail(),
                client.getPhone(),
                client.getAddress(),
                client.isActive(),
                client.getCreatedAt()
        );
    }
}
