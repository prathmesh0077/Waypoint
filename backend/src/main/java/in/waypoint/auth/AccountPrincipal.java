package in.waypoint.auth;

import java.io.Serializable;
import java.util.UUID;

public record AccountPrincipal(UUID id) implements Serializable {}
