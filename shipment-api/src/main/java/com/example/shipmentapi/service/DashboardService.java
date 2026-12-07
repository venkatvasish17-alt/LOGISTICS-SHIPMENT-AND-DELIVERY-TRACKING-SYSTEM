package com.example.shipmentapi.service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.example.shipmentapi.entity.Shipment;
import com.example.shipmentapi.repository.ShipmentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final ShipmentRepository shipmentRepository;

    public DashboardService(ShipmentRepository shipmentRepository) {
        this.shipmentRepository = shipmentRepository;
    }

    public Map<String, Object> getSummary() {
        List<Shipment> shipments = shipmentRepository.findAll();

        Map<String, Long> statusCounts = shipments.stream()
                .collect(Collectors.groupingBy(
                        Shipment::getShipmentStatus,
                        Collectors.counting()));

        long overdueCount = shipmentRepository
                .countByExpectedDeliveryDateBeforeAndShipmentStatusNot(
                        LocalDate.now(), "DELIVERED");

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalShipments", shipments.size());
        summary.put("statusCounts", statusCounts);
        summary.put("overdueCount", overdueCount);
        summary.put("deliveredCount", statusCounts.getOrDefault("DELIVERED", 0L));

        return summary;
    }

    public List<Shipment> getOverdueShipments() {
        return shipmentRepository
                .findByExpectedDeliveryDateBeforeAndShipmentStatusNotOrderByExpectedDeliveryDateAsc(
                        LocalDate.now(), "DELIVERED");
    }
}