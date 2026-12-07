package com.example.shipmentapi.controller;

import java.net.URI;
import java.util.List;

import com.example.shipmentapi.entity.TrackingEvent;
import com.example.shipmentapi.service.TrackingEventService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/tracking-events")
public class TrackingEventController {

    private final TrackingEventService eventService;

    public TrackingEventController(TrackingEventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public List<TrackingEvent> findAll() {
        return eventService.findAll();
    }

    @GetMapping("/{id}")
    public TrackingEvent findById(@PathVariable Long id) {
        return eventService.findById(id);
    }

    @PostMapping
    public ResponseEntity<TrackingEvent> create(
            @Valid @RequestBody TrackingEvent event) {
        TrackingEvent saved = eventService.create(event);
        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(saved.getEventId())
                .toUri();

        return ResponseEntity.created(location).body(saved);
    }

    @PutMapping("/{id}")
    public TrackingEvent correct(
            @PathVariable Long id,
            @Valid @RequestBody TrackingEvent event) {
        return eventService.correct(id, event);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @RequestParam String correctionRemark) {
        eventService.delete(id, correctionRemark);
        return ResponseEntity.noContent().build();
    }
}