package dev.statunox.dashboard;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Component
public class DashboardEventHub {
    private final Map<UUID, Set<SseEmitter>> clients = new ConcurrentHashMap<>();

    public SseEmitter subscribe(UUID userId) {
        SseEmitter emitter = new SseEmitter(0L);
        clients.computeIfAbsent(userId, ignored -> ConcurrentHashMap.newKeySet()).add(emitter);
        Runnable remove = () -> clients.getOrDefault(userId, Set.of()).remove(emitter);
        emitter.onCompletion(remove);
        emitter.onTimeout(remove);
        emitter.onError(error -> remove.run());
        try { emitter.send(SseEmitter.event().name("connected").data(Map.of("connected", true))); }
        catch (IOException ex) { emitter.completeWithError(ex); }
        return emitter;
    }

    public void publish(UUID userId, Object event) {
        for (SseEmitter emitter : clients.getOrDefault(userId, Set.of())) {
            try { emitter.send(SseEmitter.event().name("monitor-updated").data(event)); }
            catch (IOException ex) { emitter.complete(); }
        }
    }
}

