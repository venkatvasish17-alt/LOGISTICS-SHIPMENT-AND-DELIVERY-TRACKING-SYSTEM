package com.example.shipmentapi.controller;

import java.util.List;
import java.util.Map;

import com.example.shipmentapi.entity.Shipment;
import com.example.shipmentapi.service.DashboardService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        return dashboardService.getSummary();
    }

    @GetMapping("/overdue")
    public List<Shipment> overdueShipments() {
        return dashboardService.getOverdueShipments();
    }
}