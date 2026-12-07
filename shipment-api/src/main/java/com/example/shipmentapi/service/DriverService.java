package com.example.shipmentapi.service;

import com.example.shipmentapi.entity.Driver;
import com.example.shipmentapi.repository.DriverRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class DriverService {

    private final DriverRepository driverRepository;

    public DriverService(DriverRepository driverRepository) {
        this.driverRepository = driverRepository;
    }

    @Transactional(readOnly = true)
    public List<Driver> findAll() {
        return driverRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Driver findById(Long id) {
        return driverRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Driver not found"));
    }

    public Driver create(Driver driver) {
        return driverRepository.save(driver);
    }

    public Driver update(Long id, Driver changes) {
        Driver driver = findById(id);
        driver.setDriverCode(changes.getDriverCode());
        driver.setFullName(changes.getFullName());
        driver.setPhone(changes.getPhone());
        driver.setLicenceNumber(changes.getLicenceNumber());
        driver.setAvailabilityStatus(changes.getAvailabilityStatus());
        return driverRepository.save(driver);
    }

    public void delete(Long id) {
        Driver driver = findById(id);
        driverRepository.delete(driver);
    }
}