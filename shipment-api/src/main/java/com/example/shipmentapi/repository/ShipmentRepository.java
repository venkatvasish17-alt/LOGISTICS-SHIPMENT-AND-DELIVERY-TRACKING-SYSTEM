package com.example.shipmentapi.repository;

import java.time.LocalDate;
import java.util.List;

import java.util.Optional;

import com.example.shipmentapi.entity.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {
    Optional<Shipment> findByTrackingNumber(String trackingNumber);
    List<Shipment> findByExpectedDeliveryDateBeforeAndShipmentStatusNotOrderByExpectedDeliveryDateAsc(
            LocalDate date, String shipmentStatus);

    long countByExpectedDeliveryDateBeforeAndShipmentStatusNot(
            LocalDate date, String shipmentStatus);
}