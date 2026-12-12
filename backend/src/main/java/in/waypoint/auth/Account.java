package in.waypoint.auth;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
class Account {
    enum Role { USER, ADMIN }

    @Id UUID id;
    @Column(nullable = false) String email;
    @Column(nullable = false) String displayName;
    @Column(length = 16) String contactNumber;
    @Column(nullable = false) String passwordHash;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false) Role role;
    @Column(nullable = false) Instant createdAt;

    protected Account() {}

    AccountView view() {
        return new AccountView(id, displayName, email, role, contactNumber);
    }
}
