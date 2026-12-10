package br.com.contractflow.contract;

import org.springframework.stereotype.Component;

import java.time.Year;
import java.time.ZoneId;
import java.util.List;

@Component
public class ContractCodeGenerator {

    private final ContractRepository contractRepository;

    public ContractCodeGenerator(ContractRepository contractRepository) {
        this.contractRepository = contractRepository;
    }

    public String nextCode(Long ownerId) {
        int currentYear = Year.now(ZoneId.of("America/Sao_Paulo")).getValue();
        String prefix = "CTR-" + currentYear + "-";
        List<String> codes = contractRepository.findLastCodesForYearWithLock(ownerId, prefix + "%");

        int nextNumber = 1;
        if (!codes.isEmpty()) {
            String lastCode = codes.getFirst();
            String numericPart = lastCode.substring(prefix.length());
            nextNumber = Integer.parseInt(numericPart) + 1;
        }
        return String.format("%s%04d", prefix, nextNumber);
    }
}
