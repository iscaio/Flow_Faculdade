package br.com.contractflow.shared.exception;

import org.springframework.http.HttpStatus;

public class BusinessRuleException extends RuntimeException {
    private final String code;
    private final String rule;
    private final HttpStatus status;
    private final String field;

    public BusinessRuleException(String code, String rule, String message) {
        this(code, rule, message, HttpStatus.UNPROCESSABLE_ENTITY, null);
    }

    public BusinessRuleException(String code, String rule, String message, HttpStatus status) {
        this(code, rule, message, status, null);
    }

    public BusinessRuleException(String code, String rule, String message, HttpStatus status, String field) {
        super(message);
        this.code = code;
        this.rule = rule;
        this.status = status;
        this.field = field;
    }

    public String getCode() {
        return code;
    }

    public String getRule() {
        return rule;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getField() {
        return field;
    }
}
