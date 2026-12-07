package com.example.shipmentapi.repository;

import com.example.shipmentapi.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DriverRepository extends JpaRepository<Driver, Long> {
}