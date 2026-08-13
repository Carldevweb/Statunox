package dev.statunox.notifications.infrastructure;

import dev.statunox.notifications.domain.NotificationLog;
import dev.statunox.notifications.domain.NotificationType;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, UUID> {
  boolean existsByIncidentIdAndType(UUID incidentId, NotificationType type);
}
