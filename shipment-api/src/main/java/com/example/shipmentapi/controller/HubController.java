package com.example.shipmentapi.controller;

import com.example.shipmentapi.entity.Hub;
import com.example.shipmentapi.service.HubService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/hubs")
public class HubController {

    private final HubService hubService;

    public HubController(HubService hubService) {
        this.hubService = hubService;
    }

    @GetMapping
    public List<Hub> findAll() {
        return hubService.findAll();
    }

    @GetMapping("/{id}")
    public Hub findById(@PathVariable Long id) {
        return hubService.findById(id);
    }

    @PostMapping
    public ResponseEntity<Hub> create(@Valid @RequestBody Hub hub) {
        Hub saved = hubService.create(hub);
        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(saved.getHubId())
                .toUri();

        return ResponseEntity.created(location).body(saved);
    }

    @PutMapping("/{id}")
    public Hub update(@PathVariable Long id, @Valid @RequestBody Hub hub) {
        return hubService.update(id, hub);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        hubService.delete(id);
        return ResponseEntity.noContent().build();
    }
}