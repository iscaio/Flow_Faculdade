package br.com.contractflow.shared.exception;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiError(
        String code,
        String message,
        String rule,
        List<FieldValidationError> fields,
        OffsetDateTime timestamp
) {
    public record FieldValidationError(String field, String message) {}

    public static ApiError of(String code, String message, String rule, List<FieldValidationError> fields) {
        return new ApiError(code, message, rule, fields, OffsetDateTime.now(ZoneId.of("America/Sao_Paulo")));
    }
}
