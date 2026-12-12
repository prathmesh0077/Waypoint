package in.waypoint.auth;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface AccountRepository extends JpaRepository<Account, UUID> {
    Optional<Account> findByEmail(String email);

    @Modifying
    @Query(value = """
        INSERT INTO users(id, email, display_name, password_hash, role)
        VALUES (:id, :email, :name, :hash, :role)
        ON CONFLICT (email) DO NOTHING
        """, nativeQuery = true)
    int insert(@Param("id") UUID id, @Param("email") String email, @Param("name") String displayName,
               @Param("hash") String passwordHash, @Param("role") String role);
}
