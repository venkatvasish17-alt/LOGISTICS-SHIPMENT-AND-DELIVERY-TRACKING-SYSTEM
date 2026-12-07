package com.example.shipmentapi.repository;

import com.example.shipmentapi.entity.Hub;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HubRepository extends JpaRepository<Hub, Long> {
}