package com.civicconnect.gateway.filter;

import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.ratelimiter.RateLimiterRegistry;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class RateLimiterGatewayFilterFactory
        extends AbstractGatewayFilterFactory<RateLimiterGatewayFilterFactory.Config> {

    private final RateLimiterRegistry rateLimiterRegistry;

    public RateLimiterGatewayFilterFactory(RateLimiterRegistry rateLimiterRegistry) {
        super(Config.class);
        this.rateLimiterRegistry = rateLimiterRegistry;
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            try {

                String clientId = getClientId(exchange);

                String rateLimiterKey = config.getRateLimiterName() + "-" + clientId;

                RateLimiter rateLimiter;
                try {
                    rateLimiter = rateLimiterRegistry.rateLimiter(
                            rateLimiterKey,
                            config.getRateLimiterName()
                    );
                } catch (Exception e) {

                    log.warn("Rate limiter config '{}' not found, using 'defaultRateLimiter'. Error: {}",
                            config.getRateLimiterName(), e.getMessage());
                    rateLimiter = rateLimiterRegistry.rateLimiter(
                            rateLimiterKey,
                            "defaultRateLimiter"
                    );
                }

                boolean permitted = rateLimiter.acquirePermission();

                if (permitted) {
                    log.debug("Rate limit permitted for client: {} on limiter: {}",
                            clientId, config.getRateLimiterName());
                    return chain.filter(exchange);
                } else {
                    log.warn("Rate limit exceeded for client: {} on limiter: {}",
                            clientId, config.getRateLimiterName());

                    exchange.getResponse().setStatusCode(HttpStatus.TOO_MANY_REQUESTS);
                    exchange.getResponse().getHeaders().add("X-RateLimit-Retry-After",
                            String.valueOf(rateLimiter.getRateLimiterConfig().getLimitRefreshPeriod().getSeconds()));

                    return exchange.getResponse().setComplete();
                }
            } catch (Exception e) {

                log.error("Error in rate limiter filter: {}. Allowing request through.", e.getMessage(), e);
                return chain.filter(exchange);
            }
        };
    }

    private String getClientId(org.springframework.web.server.ServerWebExchange exchange) {

        String forwardedFor = exchange.getRequest().getHeaders().getFirst("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {

            return forwardedFor.split(",")[0].trim();
        }

        if (exchange.getRequest().getRemoteAddress() != null) {
            return exchange.getRequest().getRemoteAddress().getAddress().getHostAddress();
        }

        return "unknown";
    }

    @Override
    public String name() {
        return "RateLimiter";
    }

    public static class Config {
        private String rateLimiterName = "default";

        public String getRateLimiterName() {
            return rateLimiterName;
        }

        public void setRateLimiterName(String rateLimiterName) {
            this.rateLimiterName = rateLimiterName;
        }
    }
}

