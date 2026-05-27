package com.civicconnect.servicerequest.feign;

import com.civicconnect.servicerequest.feign.dto.CitizenValidationResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(
    name = "citizen-service",
    fallbackFactory = CitizenFeignClientFallback.class
)
public interface CitizenFeignClient {

    @GetMapping("/internal/citizens/{citizenId}")
    CitizenValidationResponse validateCitizen(@PathVariable("citizenId") Long citizenId);

    @GetMapping("/internal/citizens/by-user/{userId}")
    CitizenValidationResponse getCitizenByUserId(@PathVariable("userId") Long userId);
}
