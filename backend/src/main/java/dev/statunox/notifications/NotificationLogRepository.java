package dev.statunox.notifications;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, UUID> {
    boolean existsByIncidentIdAndType(UUID incidentId, NotificationType type);
}

