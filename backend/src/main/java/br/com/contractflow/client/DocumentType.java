package br.com.contractflow.client;

public enum DocumentType {
    CPF(11),
    CNPJ(14);

    private final int length;

    DocumentType(int length) {
        this.length = length;
    }

    public int length() {
        return length;
    }
}
