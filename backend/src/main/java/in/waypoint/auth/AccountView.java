package in.waypoint.auth;

import java.util.UUID;

public record AccountView(UUID id, String displayName, String email, Account.Role role, String contactNumber) {}
