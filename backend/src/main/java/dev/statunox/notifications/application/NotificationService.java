package dev.statunox.notifications.application;

import dev.statunox.incidents.domain.Incident;
import dev.statunox.notifications.application.port.EmailProvider;
import dev.statunox.notifications.domain.NotificationLog;
import dev.statunox.notifications.domain.NotificationStatus;
import dev.statunox.notifications.domain.NotificationType;
import dev.statunox.notifications.infrastructure.NotificationLogRepository;
import dev.statunox.users.domain.User;
import java.time.Instant;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {
  private final NotificationLogRepository logs;
  private final EmailProvider provider;
  private final EmailCopyCatalog copy;

  public NotificationService(
      NotificationLogRepository logs, EmailProvider provider, EmailCopyCatalog copy) {
    this.logs = logs;
    this.provider = provider;
    this.copy = copy;
  }

  @Transactional
  public void sendOnce(Incident incident, NotificationType type) {
    User user = incident.getMonitor().getUser();
    if (!user.isEmailNotificationsEnabled()
        || !incident.getMonitor().isEnabled()
        || logs.existsByIncidentIdAndType(incident.getId(), type)) return;
    NotificationLog log = new NotificationLog();
    log.setIncident(incident);
    log.setType(type);
    log.setRecipient(user.getEmail());
    log.setLanguage(user.getLanguage());
    logs.save(log);
    String template = type == NotificationType.INCIDENT ? "incident" : "recovery";
    String cause =
        copy.textOr(user.getLanguage(), "failure." + incident.getCause(), "failure.CHECK_FAILED");
    Map<String, String> values = Map.of("monitor", incident.getMonitor().getName(), "cause", cause);
    String subject = copy.format(user.getLanguage(), template + ".subject", values);
    String body = copy.format(user.getLanguage(), template + ".body", values);
    for (int attempt = 1; attempt <= 3; attempt++) {
      log.setAttempts(attempt);
      try {
        provider.send(user.getEmail(), subject, body);
        log.setStatus(NotificationStatus.SENT);
        log.setSentAt(Instant.now());
        log.setErrorMessage(null);
        return;
      } catch (RuntimeException ex) {
        log.setErrorMessage(ex.getClass().getSimpleName());
      }
    }
    log.setStatus(NotificationStatus.FAILED);
  }
}
