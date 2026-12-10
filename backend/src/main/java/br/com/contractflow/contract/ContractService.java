package br.com.contractflow.contract;

import br.com.contractflow.client.Client;
import br.com.contractflow.client.ClientRepository;
import br.com.contractflow.contract.dto.ContractDraftResponse;
import br.com.contractflow.contract.dto.ContractRequest;
import br.com.contractflow.contract.dto.ContractResponse;
import br.com.contractflow.contract.dto.StatusChangeRequest;
import br.com.contractflow.shared.exception.BusinessRuleException;
import br.com.contractflow.shared.exception.ResourceNotFoundException;
import br.com.contractflow.user.CurrentUserProvider;
import br.com.contractflow.user.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContractService {

    private final ContractRepository contractRepository;
    private final ClientRepository clientRepository;
    private final ContractCodeGenerator codeGenerator;
    private final CurrentUserProvider currentUserProvider;

    public ContractService(
            ContractRepository contractRepository,
            ClientRepository clientRepository,
            ContractCodeGenerator codeGenerator,
            CurrentUserProvider currentUserProvider
    ) {
        this.contractRepository = contractRepository;
        this.clientRepository = clientRepository;
        this.codeGenerator = codeGenerator;
        this.currentUserProvider = currentUserProvider;
    }

    @Transactional(readOnly = true)
    public Page<ContractResponse> list(ContractStatus status, String search, Pageable pageable) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        String sanitizedSearch = (search != null && !search.isBlank()) ? search.trim() : null;
        return contractRepository.searchByOwner(ownerId, status, sanitizedSearch, pageable)
                .map(ContractResponse::from);
    }

    @Transactional(readOnly = true)
    public ContractResponse getById(Long id) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        Contract contract = contractRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Contrato não encontrado."));
        return ContractResponse.from(contract);
    }

    @Transactional(readOnly = true)
    public ContractDraftResponse getDraft(Long id) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        Contract contract = contractRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Contrato não encontrado."));
        return ContractDraftResponse.from(contract);
    }

    @Transactional
    public ContractResponse create(ContractRequest req) {
        User owner = currentUserProvider.getCurrentUser();
        Client client = validateAndGetActiveClient(req.clientId(), owner.getId());

        String code = codeGenerator.nextCode(owner.getId());
        Contract contract = new Contract(
                code,
                owner,
                client,
                req.templateCode().trim(),
                req.title().trim(),
                req.serviceDescription().trim(),
                req.amount(),
                req.startDate(),
                req.endDate(),
                req.paymentTerms() != null ? req.paymentTerms().trim() : null
        );

        return ContractResponse.from(contractRepository.save(contract));
    }

    @Transactional
    public ContractResponse update(Long id, ContractRequest req) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        Contract contract = contractRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Contrato não encontrado."));

        Client client = validateAndGetActiveClient(req.clientId(), ownerId);

        contract.updateDraft(
                client,
                req.templateCode().trim(),
                req.title().trim(),
                req.serviceDescription().trim(),
                req.amount(),
                req.startDate(),
                req.endDate(),
                req.paymentTerms() != null ? req.paymentTerms().trim() : null
        );

        return ContractResponse.from(contractRepository.save(contract));
    }

    @Transactional
    public ContractResponse changeStatus(Long id, StatusChangeRequest req) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        Contract contract = contractRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Contrato não encontrado."));

        contract.changeStatus(req.status(), req.reason());
        return ContractResponse.from(contractRepository.save(contract));
    }

    @Transactional
    public void delete(Long id) {
        Long ownerId = currentUserProvider.getCurrentUserId();
        Contract contract = contractRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Contrato não encontrado."));

        if (!contract.isDeletable()) {
            throw new BusinessRuleException(
                    "CONTRACT_NOT_DELETABLE",
                    "RN05",
                    "Apenas contratos em RASCUNHO podem ser excluídos."
            );
        }
        contractRepository.delete(contract);
    }

    private Client validateAndGetActiveClient(Long clientId, Long ownerId) {
        Client client = clientRepository.findByIdAndOwnerId(clientId, ownerId)
                .orElseThrow(() -> new BusinessRuleException(
                        "CLIENT_NOT_FOUND",
                        "RN02",
                        "Cliente não encontrado na sua carteira.",
                        org.springframework.http.HttpStatus.UNPROCESSABLE_ENTITY,
                        "clientId"
                ));

        if (!client.canReceiveContracts()) {
            throw new BusinessRuleException(
                    "CLIENT_INACTIVE",
                    "RN02",
                    "Não é possível vincular um cliente desativado ao contrato.",
                    org.springframework.http.HttpStatus.UNPROCESSABLE_ENTITY,
                    "clientId"
            );
        }
        return client;
    }
}
