package com.example.shipmentapi.service;

import java.time.LocalDate;
import java.util.List;

import com.example.shipmentapi.entity.Customer;
import com.example.shipmentapi.entity.Driver;
import com.example.shipmentapi.entity.Hub;
import com.example.shipmentapi.entity.Shipment;
import com.example.shipmentapi.repository.CustomerRepository;
import com.example.shipmentapi.repository.DriverRepository;
import com.example.shipmentapi.repository.HubRepository;
import com.example.shipmentapi.repository.ShipmentRepository;
import com.example.shipmentapi.repository.TrackingEventRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final DriverRepository driverRepository;
    private final HubRepository hubRepository;
    private final TrackingEventRepository trackingEventRepository;

    public ShipmentService(
            ShipmentRepository shipmentRepository,
            CustomerRepository customerRepository,
            DriverRepository driverRepository,
            HubRepository hubRepository,
            TrackingEventRepository trackingEventRepository) {
        this.shipmentRepository = shipmentRepository;
        this.customerRepository = customerRepository;
        this.driverRepository = driverRepository;
        this.hubRepository = hubRepository;
        this.trackingEventRepository = trackingEventRepository;
    }

    @Transactional(readOnly = true)
    public List<Shipment> findAll() {
        return shipmentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Shipment findById(Long id) {
        return shipmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Shipment not found"));
    }

    @Transactional(readOnly = true)
    public Shipment findByTrackingNumber(String trackingNumber) {
        return shipmentRepository.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Shipment not found"));
    }

    public Shipment create(Shipment shipment) {
        if (shipment.getCreatedDate() == null) {
            shipment.setCreatedDate(LocalDate.now());
        }

        checkExpectedDate(
                shipment.getCreatedDate(),
                shipment.getExpectedDeliveryDate());

        shipment.setCustomer(resolveCustomer(shipment.getCustomer()));
        shipment.setDriver(resolveDriver(shipment.getDriver()));
        shipment.setOriginHub(resolveHub(shipment.getOriginHub()));
        shipment.setShipmentStatus("REGISTERED");

        return shipmentRepository.save(shipment);
    }

    public Shipment update(Long id, Shipment changes) {
        Shipment shipment = findById(id);

        shipment.setTrackingNumber(changes.getTrackingNumber());
        shipment.setCustomer(resolveCustomer(changes.getCustomer()));
        shipment.setDriver(resolveDriver(changes.getDriver()));
        shipment.setOriginHub(resolveHub(changes.getOriginHub()));
        shipment.setDestinationAddress(changes.getDestinationAddress());
        shipment.setDestinationCity(changes.getDestinationCity());
        shipment.setExpectedDeliveryDate(changes.getExpectedDeliveryDate());
        shipment.setWeight(changes.getWeight());

        checkExpectedDate(
                shipment.getCreatedDate(),
                shipment.getExpectedDeliveryDate());

        // Keep createdDate and shipmentStatus controlled by the application.
        return shipmentRepository.save(shipment);
    }

    public void delete(Long id) {
        Shipment shipment = findById(id);

        if (trackingEventRepository.existsByShipment_ShipmentId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete a shipment that has tracking history");
        }

        shipmentRepository.delete(shipment);
    }

    private Customer resolveCustomer(Customer reference) {
        if (reference == null || reference.getCustomerId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "customer.customerId is required");
        }

        return customerRepository.findById(reference.getCustomerId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));
    }

    private Driver resolveDriver(Driver reference) {
        if (reference == null || reference.getDriverId() == null) {
            return null;
        }

        return driverRepository.findById(reference.getDriverId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Driver not found"));
    }

    private Hub resolveHub(Hub reference) {
        if (reference == null || reference.getHubId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "originHub.hubId is required");
        }

        return hubRepository.findById(reference.getHubId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Origin hub not found"));
    }

    private void checkExpectedDate(LocalDate createdDate, LocalDate expectedDate) {
        if (createdDate != null
                && expectedDate != null
                && expectedDate.isBefore(createdDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "expectedDeliveryDate cannot be before createdDate");
        }
    }
}