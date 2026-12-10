package br.com.contractflow.contract;

import br.com.contractflow.client.Client;
import br.com.contractflow.shared.exception.BusinessRuleException;
import br.com.contractflow.user.User;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "contracts")
public class Contract {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 20)
    private String code;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User owner;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "client_id", nullable = false)
    private Client client;

    @Column(name = "template_code", nullable = false, length = 40)
    private String templateCode;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(name = "service_description", nullable = false, columnDefinition = "TEXT")
    private String serviceDescription;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "payment_terms", length = 255)
    private String paymentTerms;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ContractStatus status = ContractStatus.RASCUNHO;

    @Column(name = "signed_at")
    private LocalDateTime signedAt;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "cancellation_reason", length = 255)
    private String cancellationReason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected Contract() {}

    public Contract(
            String code,
            User owner,
            Client client,
            String templateCode,
            String title,
            String serviceDescription,
            BigDecimal amount,
            LocalDate startDate,
            LocalDate endDate,
            String paymentTerms
    ) {
        this.code = code;
        this.owner = owner;
        this.client = client;
        this.templateCode = templateCode;
        this.title = title;
        this.serviceDescription = serviceDescription;
        this.amount = amount;
        this.startDate = startDate;
        this.endDate = endDate;
        this.paymentTerms = paymentTerms;
        this.status = ContractStatus.RASCUNHO;
        validateTerms();
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public void validateTerms() {
        if (this.amount == null || this.amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessRuleException(
                    "CONTRACT_INVALID_AMOUNT",
                    "RN04",
                    "O valor do contrato deve ser maior que zero.",
                    org.springframework.http.HttpStatus.UNPROCESSABLE_ENTITY,
                    "amount"
            );
        }
        if (this.startDate == null || this.endDate == null || this.endDate.isBefore(this.startDate)) {
            throw new BusinessRuleException(
                    "CONTRACT_INVALID_DATES",
                    "RN03",
                    "A data de término deve ser igual ou posterior à data de início.",
                    org.springframework.http.HttpStatus.UNPROCESSABLE_ENTITY,
                    "endDate"
            );
        }
    }

    public void updateDraft(
            Client client,
            String templateCode,
            String title,
            String serviceDescription,
            BigDecimal amount,
            LocalDate startDate,
            LocalDate endDate,
            String paymentTerms
    ) {
        if (!isEditable()) {
            throw new BusinessRuleException(
                    "CONTRACT_NOT_EDITABLE",
                    "RN05",
                    "Apenas contratos em RASCUNHO podem ser editados."
            );
        }
        this.client = client;
        this.templateCode = templateCode;
        this.title = title;
        this.serviceDescription = serviceDescription;
        this.amount = amount;
        this.startDate = startDate;
        this.endDate = endDate;
        this.paymentTerms = paymentTerms;
        validateTerms();
    }

    public void changeStatus(ContractStatus target, String reason) {
        if (!this.status.canTransitionTo(target)) {
            throw new BusinessRuleException(
                    "INVALID_STATUS_TRANSITION",
                    "RN05",
                    String.format("Transição de %s para %s não é permitida.", this.status, target)
            );
        }
        if (target == ContractStatus.CANCELADO) {
            if (reason == null || reason.trim().length() < 10) {
                throw new BusinessRuleException(
                        "CANCELLATION_REASON_REQUIRED",
                        "RN05",
                        "O motivo do cancelamento é obrigatório (mínimo de 10 caracteres).",
                        org.springframework.http.HttpStatus.UNPROCESSABLE_ENTITY,
                        "reason"
                );
            }
            this.cancelledAt = LocalDateTime.now();
            this.cancellationReason = reason.trim();
        } else if (target == ContractStatus.ASSINADO) {
            this.signedAt = LocalDateTime.now();
        }
        this.status = target;
    }

    public boolean isEditable() {
        return this.status == ContractStatus.RASCUNHO;
    }

    public boolean isDeletable() {
        return this.status == ContractStatus.RASCUNHO;
    }

    public long daysUntilEnd(LocalDate today) {
        return ChronoUnit.DAYS.between(today, this.endDate);
    }

    public Long getId() { return id; }
    public String getCode() { return code; }
    public User getOwner() { return owner; }
    public Client getClient() { return client; }
    public String getTemplateCode() { return templateCode; }
    public String getTitle() { return title; }
    public String getServiceDescription() { return serviceDescription; }
    public BigDecimal getAmount() { return amount; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public String getPaymentTerms() { return paymentTerms; }
    public ContractStatus getStatus() { return status; }
    public LocalDateTime getSignedAt() { return signedAt; }
    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public String getCancellationReason() { return cancellationReason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
