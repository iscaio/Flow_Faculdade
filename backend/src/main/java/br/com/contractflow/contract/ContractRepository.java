package br.com.contractflow.contract;

import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ContractRepository extends JpaRepository<Contract, Long> {

    @Query("SELECT c FROM Contract c JOIN FETCH c.client WHERE c.id = :id AND c.owner.id = :ownerId")
    Optional<Contract> findByIdAndOwnerId(@Param("id") Long id, @Param("ownerId") Long ownerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c.code FROM Contract c WHERE c.owner.id = :ownerId AND c.code LIKE :prefix ORDER BY c.code DESC")
    List<String> findLastCodesForYearWithLock(@Param("ownerId") Long ownerId, @Param("prefix") String prefix);

    @Query(value = """
            SELECT c FROM Contract c JOIN FETCH c.client cl
            WHERE c.owner.id = :ownerId
              AND (:status IS NULL OR c.status = :status)
              AND (:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.code) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(cl.name) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY c.createdAt DESC
            """,
            countQuery = """
            SELECT COUNT(c) FROM Contract c JOIN c.client cl
            WHERE c.owner.id = :ownerId
              AND (:status IS NULL OR c.status = :status)
              AND (:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.code) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(cl.name) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<Contract> searchByOwner(
            @Param("ownerId") Long ownerId,
            @Param("status") ContractStatus status,
            @Param("search") String search,
            Pageable pageable
    );

    long countByOwnerIdAndStatus(Long ownerId, ContractStatus status);

    @Query("SELECT COALESCE(SUM(c.amount), 0) FROM Contract c WHERE c.owner.id = :ownerId AND c.status = 'ASSINADO'")
    BigDecimal sumSignedAmountByOwnerId(@Param("ownerId") Long ownerId);

    @Query("""
            SELECT c FROM Contract c JOIN FETCH c.client
            WHERE c.owner.id = :ownerId
              AND c.status = 'ASSINADO'
              AND c.endDate BETWEEN :start AND :end
            ORDER BY c.endDate ASC
            """)
    List<Contract> findExpiringSignedContracts(
            @Param("ownerId") Long ownerId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end
    );

    @Query("SELECT c FROM Contract c JOIN FETCH c.client WHERE c.owner.id = :ownerId ORDER BY c.createdAt DESC")
    List<Contract> findTop5RecentByOwnerId(@Param("ownerId") Long ownerId, Pageable pageable);
}
