package br.com.contractflow.contract;

public enum ContractStatus {
    RASCUNHO,
    ENVIADO,
    ASSINADO,
    CANCELADO;

    public boolean canTransitionTo(ContractStatus next) {
        if (next == null || this == next) {
            return false;
        }
        return switch (this) {
            case RASCUNHO -> next == ENVIADO || next == CANCELADO;
            case ENVIADO -> next == ASSINADO || next == CANCELADO;
            case ASSINADO -> next == CANCELADO;
            case CANCELADO -> false;
        };
    }

    public boolean isTerminal() {
        return this == CANCELADO;
    }
}
