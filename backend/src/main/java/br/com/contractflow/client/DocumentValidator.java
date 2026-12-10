package br.com.contractflow.client;

import org.springframework.stereotype.Component;

@Component
public class DocumentValidator {

    public String sanitize(String document) {
        if (document == null) return "";
        return document.replaceAll("\\D", "");
    }

    public boolean isValid(DocumentType type, String rawDocument) {
        String digits = sanitize(rawDocument);
        if (type == null || digits.length() != type.length()) {
            return false;
        }
        if (digits.chars().distinct().count() == 1) {
            return false;
        }
        return switch (type) {
            case CPF -> isValidCpf(digits);
            case CNPJ -> isValidCnpj(digits);
        };
    }

    private boolean isValidCpf(String cpf) {
        int sum1 = 0;
        for (int i = 0; i < 9; i++) {
            sum1 += (cpf.charAt(i) - '0') * (10 - i);
        }
        int d1 = 11 - (sum1 % 11);
        if (d1 >= 10) d1 = 0;
        if (d1 != (cpf.charAt(9) - '0')) return false;

        int sum2 = 0;
        for (int i = 0; i < 10; i++) {
            sum2 += (cpf.charAt(i) - '0') * (11 - i);
        }
        int d2 = 11 - (sum2 % 11);
        if (d2 >= 10) d2 = 0;
        return d2 == (cpf.charAt(10) - '0');
    }

    private boolean isValidCnpj(String cnpj) {
        int[] w1 = {5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        int sum1 = 0;
        for (int i = 0; i < 12; i++) {
            sum1 += (cnpj.charAt(i) - '0') * w1[i];
        }
        int r1 = sum1 % 11;
        int d1 = r1 < 2 ? 0 : 11 - r1;
        if (d1 != (cnpj.charAt(12) - '0')) return false;

        int[] w2 = {6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        int sum2 = 0;
        for (int i = 0; i < 13; i++) {
            sum2 += (cnpj.charAt(i) - '0') * w2[i];
        }
        int r2 = sum2 % 11;
        int d2 = r2 < 2 ? 0 : 11 - r2;
        return d2 == (cnpj.charAt(13) - '0');
    }
}
