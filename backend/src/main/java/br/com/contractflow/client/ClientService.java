package br.com.contractflow.client;

import br.com.contractflow.client.dto.ClientRequest;
import br.com.contractflow.client.dto.ClientResponse;
import br.com.contractflow.shared.exception.BusinessRuleException;
import br.com.contractflow.shared.exception.ResourceNotFoundException;
import br.com.contractflow.user.CurrentUserProvider;
import br.com.contractflow.user.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ClientService {

    private final ClientRepository clientRepository;
    private final DocumentValidator documentValidator;
    private final CurrentUserProvider currentUserProvider;

    public ClientService(
            ClientRepository clientRepository,
            DocumentValidator documentValidator,
            CurrentUserProvider currentUserProvider
    ) {
        this.clientRepository = clientRepository;
        this.documentValidator = documentValidator;
        this.currentUserProvider = currentUserProvider;
    }

    @Transactional(readOnly = true)
    public Page<ClientResponse> list(String search, Boolean active, Pageable pageable) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        String sanitizedSearch = (search != null && !search.isBlank()) ? search.trim() : null;
        return clientRepository.searchByOwner(ownerId, sanitizedSearch, active, pageable)
                .map(ClientResponse::from);
    }

    @Transactional
    public ClientResponse create(ClientRequest req) {
        User owner = currentUserProvider.getCurrentUser();
        String sanitizedDoc = documentValidator.sanitize(req.document());

        if (!documentValidator.isValid(req.documentType(), sanitizedDoc)) {
            throw new BusinessRuleException(
                    "INVALID_DOCUMENT",
                    "RN01",
                    "CPF ou CNPJ inválido para o tipo selecionado.",
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "document"
            );
        }

        if (clientRepository.existsByOwnerIdAndDocument(owner.getId(), sanitizedDoc)) {
            throw new BusinessRuleException(
                    "CLIENT_DUPLICATE_DOCUMENT",
                    "RN01",
                    "Já existe um cliente cadastrado com este CPF/CNPJ na sua carteira.",
                    HttpStatus.CONFLICT,
                    "document"
            );
        }

        Client client = new Client(
                owner,
                req.name().trim(),
                req.documentType(),
                sanitizedDoc,
                normalizeOptional(req.email()),
                normalizeOptional(req.phone()),
                normalizeOptional(req.address())
        );

        return ClientResponse.from(clientRepository.save(client));
    }

    @Transactional
    public ClientResponse update(Long id, ClientRequest req) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        Client client = clientRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado."));

        String sanitizedDoc = documentValidator.sanitize(req.document());
        if (!documentValidator.isValid(req.documentType(), sanitizedDoc)) {
            throw new BusinessRuleException(
                    "INVALID_DOCUMENT",
                    "RN01",
                    "CPF ou CNPJ inválido para o tipo selecionado.",
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "document"
            );
        }

        if (clientRepository.existsByOwnerIdAndDocumentAndIdNot(ownerId, sanitizedDoc, id)) {
            throw new BusinessRuleException(
                    "CLIENT_DUPLICATE_DOCUMENT",
                    "RN01",
                    "Já existe outro cliente cadastrado com este CPF/CNPJ.",
                    HttpStatus.CONFLICT,
                    "document"
            );
        }

        client.update(
                req.name().trim(),
                req.documentType(),
                sanitizedDoc,
                normalizeOptional(req.email()),
                normalizeOptional(req.phone()),
                normalizeOptional(req.address())
        );

        return ClientResponse.from(clientRepository.save(client));
    }

    @Transactional
    public void deactivate(Long id) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        Client client = clientRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado."));
        client.deactivate();
        clientRepository.save(client);
    }

    @Transactional
    public ClientResponse reactivate(Long id) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        Client client = clientRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado."));
        client.reactivate();
        return ClientResponse.from(clientRepository.save(client));
    }

    private String normalizeOptional(String val) {
        return (val == null || val.isBlank()) ? null : val.trim();
    }
}
