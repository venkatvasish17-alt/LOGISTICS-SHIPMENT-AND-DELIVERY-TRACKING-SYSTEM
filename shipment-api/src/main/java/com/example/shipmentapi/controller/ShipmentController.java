package com.example.shipmentapi.controller;

import java.net.URI;
import java.util.List;

import com.example.shipmentapi.entity.Shipment;
import com.example.shipmentapi.entity.TrackingEvent;
import com.example.shipmentapi.service.ShipmentService;
import com.example.shipmentapi.service.TrackingEventService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/shipments")
public class ShipmentController {

    private final ShipmentService shipmentService;
    private final TrackingEventService trackingEventService;

    public ShipmentController(
            ShipmentService shipmentService,
            TrackingEventService trackingEventService) {
        this.shipmentService = shipmentService;
        this.trackingEventService = trackingEventService;
    }

    @GetMapping
    public List<Shipment> findAll() {
        return shipmentService.findAll();
    }

    @GetMapping("/{id}")
    public Shipment findById(@PathVariable Long id) {
        return shipmentService.findById(id);
    }

    @GetMapping("/{trackingNumber}/timeline")
    public List<TrackingEvent> timeline(@PathVariable String trackingNumber) {
        Shipment shipment = shipmentService.findByTrackingNumber(trackingNumber);
        return trackingEventService.findByShipmentId(shipment.getShipmentId());
    }

    @PostMapping
    public ResponseEntity<Shipment> create(@Valid @RequestBody Shipment shipment) {
        Shipment saved = shipmentService.create(shipment);
        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(saved.getShipmentId())
                .toUri();

        return ResponseEntity.created(location).body(saved);
    }

    @PutMapping("/{id}")
    public Shipment update(
            @PathVariable Long id,
            @Valid @RequestBody Shipment shipment) {
        return shipmentService.update(id, shipment);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        shipmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}