package dev.statunox.notifications.application.port;

public interface EmailProvider {
  default void send(String recipient, String subject, String textBody) {
    send(recipient, subject, textBody, null);
  }

  void send(String recipient, String subject, String textBody, String htmlBody);
}
