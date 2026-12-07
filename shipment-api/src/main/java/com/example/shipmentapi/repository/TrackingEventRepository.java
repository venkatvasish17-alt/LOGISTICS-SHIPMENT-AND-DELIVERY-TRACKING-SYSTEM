package com.example.shipmentapi.repository;

import java.util.List;

import com.example.shipmentapi.entity.TrackingEvent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrackingEventRepository extends JpaRepository<TrackingEvent, Long> {

    List<TrackingEvent> findByShipment_ShipmentIdOrderByEventDateTimeAscEventIdAsc(
            Long shipmentId);

    boolean existsByShipment_ShipmentId(Long shipmentId);
}