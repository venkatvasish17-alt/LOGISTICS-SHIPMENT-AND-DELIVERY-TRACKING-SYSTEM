package com.example.shipmentapi.service;

import java.time.LocalDate;
import java.util.List;

import com.example.shipmentapi.entity.Hub;
import com.example.shipmentapi.entity.Shipment;
import com.example.shipmentapi.entity.TrackingEvent;
import com.example.shipmentapi.repository.HubRepository;
import com.example.shipmentapi.repository.ShipmentRepository;
import com.example.shipmentapi.repository.TrackingEventRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class TrackingEventService {

    private final TrackingEventRepository eventRepository;
    private final ShipmentRepository shipmentRepository;
    private final HubRepository hubRepository;

    public TrackingEventService(
            TrackingEventRepository eventRepository,
            ShipmentRepository shipmentRepository,
            HubRepository hubRepository) {
        this.eventRepository = eventRepository;
        this.shipmentRepository = shipmentRepository;
        this.hubRepository = hubRepository;
    }

    @Transactional(readOnly = true)
    public List<TrackingEvent> findAll() {
        return eventRepository.findAll();
    }

    @Transactional(readOnly = true)
    public TrackingEvent findById(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tracking event not found"));
    }

    @Transactional(readOnly = true)
    public List<TrackingEvent> findByShipmentId(Long shipmentId) {
        return eventRepository
                .findByShipment_ShipmentIdOrderByEventDateTimeAscEventIdAsc(shipmentId);
    }

    public TrackingEvent create(TrackingEvent event) {
        Shipment shipment = resolveShipment(event.getShipment());
        checkEventDate(event, shipment);

        event.setShipment(shipment);
        event.setHub(resolveHub(event.getHub()));

        TrackingEvent saved = eventRepository.save(event);
        syncShipmentStatus(shipment);
        return saved;
    }

    public TrackingEvent correct(Long id, TrackingEvent changes) {
        TrackingEvent event = findById(id);

        if (changes.getRemarks() == null || changes.getRemarks().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Correction remarks are required");
        }

        event.setEventDateTime(changes.getEventDateTime());
        event.setEventStatus(changes.getEventStatus());
        event.setHub(resolveHub(changes.getHub()));
        event.setRemarks(changes.getRemarks());
        event.setUpdatedBy(changes.getUpdatedBy());

        checkEventDate(event, event.getShipment());
        TrackingEvent saved = eventRepository.save(event);
        syncShipmentStatus(event.getShipment());
        return saved;
    }

    public void delete(Long id, String correctionRemark) {
        if (correctionRemark == null || correctionRemark.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "A correction remark is required to delete an event");
        }

        TrackingEvent event = findById(id);
        Shipment shipment = event.getShipment();
        eventRepository.delete(event);
        syncShipmentStatus(shipment);
    }

    private Shipment resolveShipment(Shipment reference) {
        if (reference == null || reference.getShipmentId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "shipment.shipmentId is required");
        }
        return shipmentRepository.findById(reference.getShipmentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Shipment not found"));
    }

    private Hub resolveHub(Hub reference) {
        if (reference == null || reference.getHubId() == null) {
            return null;
        }
        return hubRepository.findById(reference.getHubId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Hub not found"));
    }

    private void checkEventDate(TrackingEvent event, Shipment shipment) {
        LocalDate eventDate = event.getEventDateTime().toLocalDate();
        if (eventDate.isBefore(shipment.getCreatedDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Event date cannot be before shipment creation date");
        }
    }

    private void syncShipmentStatus(Shipment shipment) {
        List<TrackingEvent> events = eventRepository
                .findByShipment_ShipmentIdOrderByEventDateTimeAscEventIdAsc(
                        shipment.getShipmentId());

        String status = events.isEmpty()
                ? "REGISTERED"
                : events.get(events.size() - 1).getEventStatus();

        shipment.setShipmentStatus(status);
        shipmentRepository.save(shipment);
    }
}