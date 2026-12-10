package br.com.contractflow.dashboard;

import br.com.contractflow.contract.Contract;
import br.com.contractflow.contract.ContractRepository;
import br.com.contractflow.contract.ContractStatus;
import br.com.contractflow.contract.dto.ContractResponse;
import br.com.contractflow.dashboard.dto.DashboardSummaryResponse;
import br.com.contractflow.user.CurrentUserProvider;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
public class DashboardService {

    private final ContractRepository contractRepository;
    private final CurrentUserProvider currentUserProvider;

    public DashboardService(ContractRepository contractRepository, CurrentUserProvider currentUserProvider) {
        this.contractRepository = contractRepository;
        this.currentUserProvider = currentUserProvider;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        Long ownerId = currentUserProvider.getCurrentUserId();
        LocalDate today = LocalDate.now(ZoneId.of("America/Sao_Paulo"));
        LocalDate limit = today.plusDays(30);

        long draftCount = contractRepository.countByOwnerIdAndStatus(ownerId, ContractStatus.RASCUNHO);
        long sentCount = contractRepository.countByOwnerIdAndStatus(ownerId, ContractStatus.ENVIADO);
        long signedCount = contractRepository.countByOwnerIdAndStatus(ownerId, ContractStatus.ASSINADO);
        BigDecimal signedTotal = contractRepository.sumSignedAmountByOwnerId(ownerId);

        List<Contract> expiring = contractRepository.findExpiringSignedContracts(ownerId, today, limit);
        List<DashboardSummaryResponse.ExpiringContractItem> expiringItems = expiring.stream()
                .map(c -> new DashboardSummaryResponse.ExpiringContractItem(
                        c.getId(),
                        c.getCode(),
                        c.getTitle(),
                        c.getClient().getName(),
                        c.getEndDate(),
                        c.daysUntilEnd(today)
                ))
                .toList();

        List<ContractResponse> recent = contractRepository
                .findTop5RecentByOwnerId(ownerId, PageRequest.of(0, 5))
                .stream()
                .map(ContractResponse::from)
                .toList();

        return new DashboardSummaryResponse(
                draftCount,
                sentCount,
                signedCount,
                signedTotal,
                expiringItems,
                recent
        );
    }
}
