package com.example.courseplanner.security;

import com.example.courseplanner.model.Student;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class JwtService {
    private final byte[] secret;
    private final long expirationMs;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs
    ) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationMs = expirationMs;
    }

    public String issue(Student student) {
        long now = Instant.now().getEpochSecond();
        long exp = now + (expirationMs / 1000);
        String header = base64Url("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
        String payload = base64Url(jsonPayload(student, now, exp).getBytes(StandardCharsets.UTF_8));
        String unsigned = header + "." + payload;
        return unsigned + "." + sign(unsigned);
    }

    public Optional<JwtPrincipal> verify(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }

        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            return Optional.empty();
        }

        String unsigned = parts[0] + "." + parts[1];
        if (!MessageDigest.isEqual(sign(unsigned).getBytes(StandardCharsets.UTF_8), parts[2].getBytes(StandardCharsets.UTF_8))) {
            return Optional.empty();
        }

        try {
            String payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            Map<String, String> claims = parseFlatJson(payload);
            long exp = Long.parseLong(claims.getOrDefault("exp", "0"));
            if (exp < Instant.now().getEpochSecond()) {
                return Optional.empty();
            }
            return Optional.of(new JwtPrincipal(
                    Long.parseLong(claims.getOrDefault("sub", "0")),
                    claims.getOrDefault("email", ""),
                    claims.getOrDefault("role", "USER")
            ));
        } catch (RuntimeException ex) {
            return Optional.empty();
        }
    }

    private String jsonPayload(Student student, long now, long exp) {
        return "{"
                + "\"sub\":" + student.getId() + ","
                + "\"email\":\"" + escape(student.getEmail()) + "\","
                + "\"role\":\"" + escape(normalizeRole(student.getRole())) + "\","
                + "\"iat\":" + now + ","
                + "\"exp\":" + exp
                + "}";
    }

    private String sign(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return base64Url(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to sign JWT", ex);
        }
    }

    private String base64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private Map<String, String> parseFlatJson(String json) {
        Map<String, String> result = new LinkedHashMap<>();
        String body = json.trim().replaceAll("^\\{|\\}$", "");
        if (body.isBlank()) {
            return result;
        }
        for (String part : body.split(",")) {
            String[] keyValue = part.split(":", 2);
            if (keyValue.length == 2) {
                String key = keyValue[0].trim().replaceAll("^\"|\"$", "");
                String value = keyValue[1].trim().replaceAll("^\"|\"$", "");
                result.put(key, value);
            }
        }
        return result;
    }

    private String normalizeRole(String role) {
        return role == null || role.isBlank() ? "USER" : role.toUpperCase();
    }

    private String escape(String value) {
        return value == null ? "" : value.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    public record JwtPrincipal(Long id, String email, String role) {}
}
