package br.com.contractflow.contract;

import br.com.contractflow.client.Client;
import br.com.contractflow.client.DocumentType;
import br.com.contractflow.shared.exception.BusinessRuleException;
import br.com.contractflow.user.User;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class ContractDomainTest {

    private User dummyUser() {
        return new User("Caio Victor", "caio@exemplo.com", "hash");
    }

    private Client dummyClient(User owner) {
        return new Client(owner, "Studio Lume", DocumentType.CNPJ, "12345678000190", null, null, null);
    }

    @Test
    void shouldRejectEndDateBeforeStartDate_RN03() {
        User owner = dummyUser();
        Client client = dummyClient(owner);
        LocalDate start = LocalDate.of(2026, 12, 1);
        LocalDate end = LocalDate.of(2026, 11, 30);

        BusinessRuleException ex = assertThrows(BusinessRuleException.class, () ->
                new Contract("CTR-2026-0001", owner, client, "PRESTACAO_SERVICO", "Site", "Desc",
                        new BigDecimal("1000.00"), start, end, null)
        );
        assertEquals("RN03", ex.getRule());
    }

    @Test
    void shouldRejectZeroOrNegativeAmount_RN04() {
        User owner = dummyUser();
        Client client = dummyClient(owner);
        LocalDate date = LocalDate.of(2026, 12, 1);

        BusinessRuleException ex = assertThrows(BusinessRuleException.class, () ->
                new Contract("CTR-2026-0001", owner, client, "PRESTACAO_SERVICO", "Site", "Desc",
                        BigDecimal.ZERO, date, date, null)
        );
        assertEquals("RN04", ex.getRule());
    }

    @Test
    void shouldRequireCancellationReasonWithMin10Chars_RN05() {
        User owner = dummyUser();
        Client client = dummyClient(owner);
        LocalDate date = LocalDate.of(2026, 12, 1);
        Contract contract = new Contract("CTR-2026-0001", owner, client, "PRESTACAO_SERVICO", "Site", "Desc",
                new BigDecimal("1500.00"), date, date.plusDays(10), null);

        assertThrows(BusinessRuleException.class, () ->
                contract.changeStatus(ContractStatus.CANCELADO, "Curto")
        );

        contract.changeStatus(ContractStatus.CANCELADO, "Cancelado a pedido formal do cliente.");
        assertEquals(ContractStatus.CANCELADO, contract.getStatus());
        assertNotNull(contract.getCancelledAt());
    }
}
