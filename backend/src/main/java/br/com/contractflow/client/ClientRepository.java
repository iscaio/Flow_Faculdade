package br.com.contractflow.client;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ClientRepository extends JpaRepository<Client, Long> {

    Optional<Client> findByIdAndOwnerId(Long id, Long ownerId);

    Optional<Client> findByOwnerIdAndDocument(Long ownerId, String document);

    boolean existsByOwnerIdAndDocument(Long ownerId, String document);

    boolean existsByOwnerIdAndDocumentAndIdNot(Long ownerId, String document, Long id);

    @Query("""
            SELECT c FROM Client c
            WHERE c.owner.id = :ownerId
              AND (:active IS NULL OR c.active = :active)
              AND (:search IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR c.document LIKE CONCAT('%', :search, '%'))
            ORDER BY c.active DESC, c.name ASC
            """)
    Page<Client> searchByOwner(
            @Param("ownerId") Long ownerId,
            @Param("search") String search,
            @Param("active") Boolean active,
            Pageable pageable
    );
}
